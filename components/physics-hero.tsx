"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

const modelUrl = "/Head.glb";

type ColliderSphere = {
  center: THREE.Vector3;
  radius: number;
};

type Body = {
  group: THREE.Group;
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
  radius: number;
  targetZ: number;
  isForeground: boolean;
  anchorX: number;
  anchorY: number;
  homeSpeed: number;
  localColliders: ColliderSphere[];
  colliders: ColliderSphere[];
  contact: number;
  kick: number;
};

const dofVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Cinema f/1.4 Alpha-Preserving Bokeh Depth-of-Field (32-tap Vogel Disk + highlight bloom)
const dofFragmentShader = /* glsl */ `
  precision highp float;

  #include <packing>

  varying vec2 vUv;

  uniform sampler2D tColor;
  uniform sampler2D tDepth;
  uniform vec2 uResolution;
  uniform float uNear;
  uniform float uFar;
  uniform float uFocus;
  uniform float uAperture;
  uniform float uMaxBlur;

  float getViewZ(vec2 uv) {
    float fragCoordZ = texture2D(tDepth, clamp(uv, 0.001, 0.999)).x;
    return perspectiveDepthToViewZ(fragCoordZ, uNear, uFar);
  }

  float computeCoC(float viewZ, float resScale) {
    if (viewZ <= -uFar + 0.5) return 0.0;
    float signedDist = viewZ + uFocus; // > 0 in front of focus, < 0 behind focus
    float dist = abs(signedDist);
    // Keep foreground creamy bokeh while keeping small distant dolls readable
    float deadzone = max(0.0, dist - 1.25);
    float sideBoost = signedDist > 0.0 ? 1.12 : 0.48;
    float sideCap = signedDist > 0.0 ? uMaxBlur : uMaxBlur * 0.5;
    return clamp(deadzone * uAperture * sideBoost * resScale, 0.0, sideCap * resScale);
  }

  void main() {
    float resScale = uResolution.y / 1080.0;
    vec4 centerSample = texture2D(tColor, vUv);
    float centerViewZ = getViewZ(vUv);
    float centerCoC = computeCoC(centerViewZ, resScale);

    // 8-direction neighborhood probe so creamy foreground bokeh feathers cleanly
    // across transparent edges into the light backdrop
    float maxNearbyCoC = centerCoC;
    vec2 probePx = vec2(uMaxBlur * resScale * 0.72) / uResolution;
    maxNearbyCoC = max(maxNearbyCoC, computeCoC(getViewZ(vUv + vec2(probePx.x, 0.0)), resScale));
    maxNearbyCoC = max(maxNearbyCoC, computeCoC(getViewZ(vUv - vec2(probePx.x, 0.0)), resScale));
    maxNearbyCoC = max(maxNearbyCoC, computeCoC(getViewZ(vUv + vec2(0.0, probePx.y)), resScale));
    maxNearbyCoC = max(maxNearbyCoC, computeCoC(getViewZ(vUv - vec2(0.0, probePx.y)), resScale));
    vec2 diagPx = probePx * 0.7071;
    maxNearbyCoC = max(maxNearbyCoC, computeCoC(getViewZ(vUv + diagPx), resScale));
    maxNearbyCoC = max(maxNearbyCoC, computeCoC(getViewZ(vUv - diagPx), resScale));
    maxNearbyCoC = max(maxNearbyCoC, computeCoC(getViewZ(vUv + vec2(diagPx.x, -diagPx.y)), resScale));
    maxNearbyCoC = max(maxNearbyCoC, computeCoC(getViewZ(vUv + vec2(-diagPx.x, diagPx.y)), resScale));

    float blurRadiusPx = max(centerCoC, maxNearbyCoC * 0.9);

    // Neutral light-gray aerial tint matching #f3f3f5 backdrop
    vec3 mistColor = vec3(0.953, 0.953, 0.961);

    if (blurRadiusPx < 0.4) {
      if (centerSample.a <= 0.001) {
        gl_FragColor = vec4(0.0);
        return;
      }
      float farFactor = smoothstep(-uFocus - 2.0, -uFocus - 10.0, centerViewZ);
      vec3 lifted = mix(centerSample.rgb, mistColor, farFactor * 0.18);
      gl_FragColor = vec4(lifted, centerSample.a);
      #include <colorspace_fragment>
      return;
    }

    vec3 accumPremul = vec3(0.0);
    float accumAlpha = 0.0;
    float weightSum = 0.0;

    float centerWeight = 1.0;
    if (centerSample.a > 0.001) {
      float farC = smoothstep(-uFocus - 2.0, -uFocus - 10.0, centerViewZ);
      vec3 cRgb = mix(centerSample.rgb, mistColor, farC * 0.18);
      accumPremul += cRgb * centerSample.a * centerWeight;
      accumAlpha += centerSample.a * centerWeight;
    }
    weightSum += centerWeight;

    // 32-tap Golden-Angle Vogel Disk with subtle optical highlight weighting
    const int TAPS = 32;
    const float GOLDEN_ANGLE = 2.39996323;
    for (int i = 0; i < TAPS; i++) {
      float r = sqrt((float(i) + 0.5) / float(TAPS));
      float theta = float(i) * GOLDEN_ANGLE;
      vec2 offset = vec2(cos(theta), sin(theta)) * r * blurRadiusPx / uResolution;
      vec2 sampleUv = clamp(vUv + offset, 0.001, 0.999);

      vec4 s = texture2D(tColor, sampleUv);
      float sViewZ = getViewZ(sampleUv);
      float sCoC = computeCoC(sViewZ, resScale);

      // Foreground out-of-focus bleeds smoothly; sharp mid-ground doesn't smear onto background
      float isInFront = step(centerViewZ - 0.4, sViewZ);
      float sampleWeight = mix(
        smoothstep(0.0, max(blurRadiusPx, 0.001), sCoC + 0.5),
        1.0,
        isInFront
      );
      // Soft disk falloff for creamy, non-ringy bokeh
      sampleWeight *= (1.0 - r * 0.28);

      if (s.a > 0.001) {
        float farS = smoothstep(-uFocus - 2.0, -uFocus - 10.0, sViewZ);
        vec3 sRgb = mix(s.rgb, mistColor, farS * 0.18);
        // Subtle optical specular boost in bokeh discs
        float luma = dot(sRgb, vec3(0.299, 0.587, 0.114));
        float bokehBoost = 1.0 + smoothstep(0.65, 1.0, luma) * 0.35;
        float colorWeight = sampleWeight * bokehBoost;
        accumPremul += sRgb * s.a * colorWeight;
        accumAlpha += s.a * colorWeight;
        weightSum += colorWeight;
      } else {
        weightSum += sampleWeight;
      }
    }

    float outAlpha = clamp(accumAlpha / max(weightSum, 0.0001), 0.0, 1.0);
    if (outAlpha <= 0.002) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec3 outRgb = accumPremul / max(accumAlpha, 0.0001);
    gl_FragColor = vec4(clamp(outRgb, 0.0, 1.0), outAlpha);
    #include <colorspace_fragment>
  }
`;

function buildCompoundCollider(
  root: THREE.Object3D,
  center: THREE.Vector3,
  scale: number
) {
  root.updateMatrixWorld(true);
  const points: THREE.Vector3[] = [];
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const position = child.geometry.getAttribute("position");
    const step = Math.max(1, Math.floor(position.count / 900));
    for (let index = 0; index < position.count; index += step) {
      points.push(
        new THREE.Vector3(
          position.getX(index),
          position.getY(index),
          position.getZ(index)
        )
          .applyMatrix4(child.matrixWorld)
          .sub(center)
          .multiplyScalar(scale)
      );
    }
  });

  const firstPoint = points[0];
  if (!firstPoint) return [{ center: new THREE.Vector3(), radius: 1 }];

  const clusterCount = Math.min(12, points.length);
  const centers = [firstPoint.clone()];
  while (centers.length < clusterCount) {
    let bestPoint = firstPoint;
    let bestDistance = -1;
    for (const point of points) {
      const nearest = Math.min(
        ...centers.map((candidate) => point.distanceToSquared(candidate))
      );
      if (nearest > bestDistance) {
        bestDistance = nearest;
        bestPoint = point;
      }
    }
    centers.push(bestPoint.clone());
  }

  const assignments = new Array<number>(points.length).fill(0);
  for (let pass = 0; pass < 7; pass++) {
    const sums = centers.map(() => new THREE.Vector3());
    const counts = centers.map(() => 0);
    points.forEach((point, pointIndex) => {
      let nearestIndex = 0;
      let nearestDistance = Infinity;
      centers.forEach((candidate, candidateIndex) => {
        const distance = point.distanceToSquared(candidate);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = candidateIndex;
        }
      });
      assignments[pointIndex] = nearestIndex;
      sums[nearestIndex]?.add(point);
      counts[nearestIndex] = (counts[nearestIndex] ?? 0) + 1;
    });
    centers.forEach((candidate, index) => {
      const count = counts[index] ?? 0;
      const sum = sums[index];
      if (count && sum) {
        candidate.copy(sum).multiplyScalar(1 / count);
      }
    });
  }

  return centers.map((clusterCenter, clusterIndex) => {
    const distances = points
      .filter((_, pointIndex) => assignments[pointIndex] === clusterIndex)
      .map((point) => point.distanceTo(clusterCenter))
      .sort((a, b) => a - b);
    const radius =
      distances[
        Math.min(distances.length - 1, Math.floor(distances.length * 0.88))
      ] ?? 0.1;
    return { center: clusterCenter, radius: Math.max(0.06, radius * 0.9) };
  });
}

interface PhysicsHeroProps {
  className?: string;
}

export function PhysicsHero({ className = "" }: PhysicsHeroProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    scene.background = null;

    const baseCameraZ = 19.5;
    const camera = new THREE.PerspectiveCamera(36, 1, 1.5, 58);
    camera.position.set(0, 0, baseCameraZ);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.93;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    // Offscreen target with DepthTexture for f/1.4 Cinema Bokeh DoF
    let renderTarget: THREE.WebGLRenderTarget | null = null;
    const postScene = new THREE.Scene();
    const postCamera = new THREE.Camera();
    const postGeometry = new THREE.PlaneGeometry(2, 2);
    const dofUniforms = {
      tColor: { value: null as THREE.Texture | null },
      tDepth: { value: null as THREE.DepthTexture | null },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uNear: { value: camera.near },
      uFar: { value: camera.far },
      uFocus: { value: baseCameraZ },
      uAperture: { value: 1.75 },
      uMaxBlur: { value: 14.5 },
    };
    const dofMaterial = new THREE.ShaderMaterial({
      vertexShader: dofVertexShader,
      fragmentShader: dofFragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: dofUniforms,
    });
    postScene.add(new THREE.Mesh(postGeometry, dofMaterial));

    // Neutral studio lighting
    scene.add(new THREE.HemisphereLight(0xf5f5f7, 0x1a1a1f, 0.72));
    const key = new THREE.DirectionalLight(0xffffff, 3.6);
    key.position.set(-5, 7, 11);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 45;
    key.shadow.camera.left = -16;
    key.shadow.camera.right = 16;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.bias = -0.00025;
    key.shadow.normalBias = 0.035;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xe8e8ed, 1.05);
    fill.position.set(7, -3, 6);
    scene.add(fill);
    const rim = new THREE.PointLight(0xffffff, 12, 32);
    rim.position.set(7, 2, 7);
    scene.add(rim);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    let environmentMap: THREE.Texture | null = null;
    new RGBELoader().load(
      "/monochrome_studio_04_1k.hdr",
      (hdr) => {
        if (disposed) {
          hdr.dispose();
          return;
        }
        environmentMap = pmremGenerator.fromEquirectangular(hdr).texture;
        scene.environment = environmentMap;
        scene.environmentIntensity = 0.45;
        hdr.dispose();
        pmremGenerator.dispose();
      },
      undefined,
      (error) => {
        console.error("Failed to load studio HDR", error);
      }
    );

    const bodies: Body[] = [];
    let disposed = false;
    let headInstances: THREE.InstancedMesh | null = null;
    const instanceBaseMatrix = new THREE.Matrix4();
    const instanceWorldMatrix = new THREE.Matrix4();

    new GLTFLoader().load(
      modelUrl,
      (gltf) => {
        if (disposed) return;

        const bounds = new THREE.Box3().setFromObject(gltf.scene);
        const sphere = bounds.getBoundingSphere(new THREE.Sphere());
        const center = sphere.center.clone();
        const normalizedRadius = 1.45;
        const visualRadius = normalizedRadius * 1.14;
        const normalization = visualRadius / Math.max(sphere.radius, 0.001);
        const compoundCollider = buildCompoundCollider(
          gltf.scene,
          center,
          normalization
        );

        let foundMesh: THREE.Mesh | null = null;
        gltf.scene.updateMatrixWorld(true);
        gltf.scene.traverse((child) => {
          if (!foundMesh && child instanceof THREE.Mesh) {
            foundMesh = child;
          }
        });
        const sourceMesh = foundMesh as THREE.Mesh | null;
        if (!sourceMesh) {
          console.error("Head.glb does not contain a renderable mesh");
          return;
        }

        const sourceMaterials = Array.isArray(sourceMesh.material)
          ? sourceMesh.material
          : [sourceMesh.material];
        sourceMaterials.forEach((material) => {
          if (material instanceof THREE.MeshStandardMaterial) {
            material.roughness = 0.32;
            material.metalness = 0.1;
            material.envMapIntensity = 0.9;
            material.needsUpdate = true;
          }
        });

        const isCompactScreen = window.innerWidth < 768;
        const instanceCount = isCompactScreen ? 84 : 144;
        const foregroundCount = isCompactScreen ? 8 : 13;
        const midCount = isCompactScreen ? 34 : 62;

        headInstances = new THREE.InstancedMesh(
          sourceMesh.geometry,
          sourceMesh.material,
          instanceCount
        );
        headInstances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        headInstances.frustumCulled = false;
        headInstances.castShadow = true;
        headInstances.receiveShadow = true;
        scene.add(headInstances);

        const centeredModelMatrix = new THREE.Matrix4().compose(
          center.clone().multiplyScalar(-normalization),
          new THREE.Quaternion(),
          new THREE.Vector3(normalization, normalization, normalization)
        );
        instanceBaseMatrix.multiplyMatrices(
          centeredModelMatrix,
          sourceMesh.matrixWorld
        );

        // Foreground large bokeh anchors along bottom edge & lower corners
        const fgAnchors: Array<[number, number]> = [
          [-8.8, -3.4],
          [8.8, -3.2],
          [-5.6, -4.5],
          [5.6, -4.4],
          [-2.2, -4.9],
          [2.2, -4.8],
          [-9.6, -0.8],
          [9.6, -1.0],
          [-7.4, -4.6],
          [7.4, -4.5],
          [0.0, -5.1],
          [-3.8, -3.9],
          [3.8, -3.8],
        ];

        for (let i = 0; i < instanceCount; i++) {
          const group = new THREE.Group();
          let targetZ: number;
          let instanceScale: number;
          let isForeground = false;
          let anchorX = 0;
          let anchorY = 0;

          if (i < foregroundCount) {
            // Tier 1: Large creamy foreground bokeh anchors along the lower frame
            isForeground = true;
            const fg = fgAnchors[i % fgAnchors.length] ?? [-7.5, -4.0];
            anchorX = fg[0] + (Math.random() - 0.5) * 0.9;
            anchorY = fg[1] + (Math.random() - 0.5) * 0.7;
            // Closer to camera (z: +4.2 ~ +6.4) for lush f/1.4 foreground bokeh
            targetZ = 4.2 + Math.random() * 2.2;
            instanceScale = 1.38 + Math.random() * 0.44;
          } else if (i < foregroundCount + midCount) {
            // Tier 2: Sharp mid-ground focal layer — lush bottom sea rising gently on left/right flanks
            // leaving an open, breathable upper-center valley for typography!
            const idx = i - foregroundCount;
            const u = (idx + Math.random() * 0.7) / midCount; // stratified X across full width
            anchorX = (u * 2 - 1) * 11.4;
            const edgeLift = Math.pow(Math.abs(anchorX) / 11.4, 1.8) * 2.2;

            // 70% packed in bottom sea, 22% mid crest, 8% sparse flank floaters
            const roll = Math.random();
            if (roll < 0.7) {
              anchorY = -5.6 + Math.pow(Math.random(), 1.6) * 2.7 + edgeLift * 0.45;
            } else if (roll < 0.92) {
              anchorY = -3.0 + Math.random() * 2.2 + edgeLift * 0.85;
            } else {
              // Sparse floaters prefer left/right flanks so upper-center stays calm for copy
              const flankSign = Math.random() < 0.5 ? -1 : 1;
              anchorX = flankSign * (5.2 + Math.random() * 5.8);
              anchorY = -0.2 + Math.random() * 2.4;
            }
            targetZ = (Math.random() - 0.5) * 1.6;
            instanceScale = 0.68 + Math.random() * 0.34;
          } else {
            // Tier 3: Distant background bokeh dolls — dense bottom base + airy sparse floaters
            const idx = i - foregroundCount - midCount;
            const farCount = Math.max(1, instanceCount - foregroundCount - midCount);
            const u = (idx + Math.random() * 0.8) / farCount;
            anchorX = (u * 2 - 1) * 13.0;
            const edgeLift = Math.pow(Math.abs(anchorX) / 13.0, 1.6) * 2.6;

            const roll = Math.random();
            if (roll < 0.62) {
              anchorY = -6.0 + Math.pow(Math.random(), 1.7) * 3.4 + edgeLift * 0.4;
            } else if (roll < 0.88) {
              anchorY = -2.8 + Math.random() * 2.8 + edgeLift * 0.7;
            } else {
              // Just a few tiny soft bokeh dots drifting higher up for atmospheric airiness
              anchorY = 0.4 + Math.random() * 3.0;
            }
            // Deep Z (-3.4 ~ -8.6) for genuinely soft distant optical bokeh + aerial lift
            targetZ = -3.4 - Math.random() * 5.2;
            instanceScale = 0.40 + Math.random() * 0.28;
          }

          // Spawn off left/right edges with varied vertical angles & staggered distances for organic arrival
          const homeSpeed = 0.65 + Math.random() * 1.1;
          if (prefersReducedMotion) {
            group.position.set(anchorX, anchorY, targetZ);
          } else {
            const side = anchorX < 0 ? -1 : 1;
            const stagger = 1.0 + Math.random() * 0.85;
            const spawnHalfW = Math.max(12.2, 8.4 * camera.aspect);
            group.position.set(
              side * spawnHalfW * stagger,
              anchorY + (Math.random() - 0.45) * 6.8,
              targetZ + (Math.random() - 0.5) * 3.2
            );
          }
          group.scale.setScalar(instanceScale);
          group.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
          );
          scene.add(group);

          const initialVel = new THREE.Vector3();
          if (!prefersReducedMotion) {
            const toAnchor = new THREE.Vector3(
              anchorX - group.position.x,
              anchorY - group.position.y,
              targetZ - group.position.z
            );
            // Varied per-doll speed + curved vertical arc so they don't slide in a rigid line
            const burst = (0.045 + Math.random() * 0.095) * homeSpeed;
            toAnchor.normalize().multiplyScalar(burst);
            const arcY = (Math.random() - 0.5) * 0.055;
            initialVel.copy(toAnchor);
            initialVel.y += arcY;
          }

          bodies.push({
            group,
            velocity: initialVel,
            spin: new THREE.Vector3(
              (Math.random() - 0.5) * 0.011,
              (Math.random() - 0.5) * 0.011,
              (Math.random() - 0.5) * 0.009
            ),
            radius: visualRadius * instanceScale,
            targetZ,
            isForeground,
            anchorX,
            anchorY,
            homeSpeed,
            localColliders: compoundCollider,
            colliders: compoundCollider.map(() => ({
              center: new THREE.Vector3(),
              radius: 0,
            })),
            contact: 0,
            kick: 0,
          });
        }
      },
      undefined,
      (error) => {
        console.error("Failed to load Head.glb", error);
      }
    );

    const pointer = new THREE.Vector2(9, 9);
    const pointerNdc = new THREE.Vector2(0, 0);
    const pointerWorld = new THREE.Vector3(99, 99, 0);
    const nextPointerWorld = new THREE.Vector3();
    const pointerVelocity = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    let pointerSpeed = 0;
    let pointerInside = false;
    let hasPointerSample = false;
    let visible = true;

    const projectPointer = (event: PointerEvent): boolean => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (
        rect.width <= 0 ||
        rect.height <= 0 ||
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        return false;
      }
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.copy(pointer);
      raycaster.setFromCamera(pointer, camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      if (!raycaster.ray.intersectPlane(plane, nextPointerWorld)) return false;
      if (hasPointerSample) {
        pointerVelocity.copy(nextPointerWorld).sub(pointerWorld);
        pointerSpeed = Math.min(2, pointerVelocity.length());
      } else {
        pointerVelocity.set(0, 0, 0);
        pointerSpeed = 0;
        hasPointerSample = true;
      }
      pointerWorld.copy(nextPointerWorld);
      return true;
    };

    const resetPointer = () => {
      pointerInside = false;
      hasPointerSample = false;
      pointerSpeed = 0;
      pointerVelocity.set(0, 0, 0);
      pointerWorld.set(99, 99, 0);
    };

    const onMove = (event: PointerEvent) => {
      if (!visible || prefersReducedMotion) return;
      if (projectPointer(event)) {
        pointerInside = true;
      } else if (pointerInside) {
        resetPointer();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!visible || prefersReducedMotion) return;
      if (
        event.target instanceof Element &&
        event.target.closest("button, a, input, select, textarea")
      ) {
        return;
      }
      if (!projectPointer(event)) return;
      const shuffled = [...bodies];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const itemI = shuffled[i];
        const itemJ = shuffled[j];
        if (itemI && itemJ) {
          shuffled[i] = itemJ;
          shuffled[j] = itemI;
        }
      }
      shuffled.slice(0, 36).forEach((body) => {
        // Random directional scatter impulse so dolls fly into neighbors and trigger chain collisions
        const randomDir = new THREE.Vector3(
          (Math.random() - 0.5) * 2.0,
          (Math.random() - 0.42) * 1.8,
          (Math.random() - 0.5) * 0.7
        ).normalize();
        const linearStrength = 0.14 + Math.random() * 0.16;
        body.velocity.addScaledVector(randomDir, linearStrength);
        if (body.velocity.length() > 0.36) body.velocity.setLength(0.36);

        // Random spin impulse
        const angularImpulse = new THREE.Vector3(
          Math.random() - 0.5,
          Math.random() - 0.5,
          Math.random() - 0.5
        )
          .normalize()
          .multiplyScalar(0.028 + Math.random() * 0.024);
        body.spin.add(angularImpulse);
        if (body.spin.length() > 0.058) body.spin.setLength(0.058);
        body.kick = 1.6;
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("blur", resetPointer);

    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      const dpr = Math.min(devicePixelRatio, 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      const rtW = Math.max(1, Math.floor(width * dpr));
      const rtH = Math.max(1, Math.floor(height * dpr));
      renderTarget?.depthTexture?.dispose();
      renderTarget?.dispose();
      const depthTexture = new THREE.DepthTexture(rtW, rtH);
      depthTexture.type = THREE.UnsignedIntType;
      renderTarget = new THREE.WebGLRenderTarget(rtW, rtH, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthTexture,
      });
      dofUniforms.tColor.value = renderTarget.texture;
      dofUniforms.tDepth.value = depthTexture;
      dofUniforms.uResolution.value.set(rtW, rtH);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      if (entry) visible = entry.isIntersecting;
    });
    visibilityObserver.observe(mount);

    const updateColliders = (body: Body) => {
      body.group.updateMatrixWorld(true);
      const worldScale = body.group.scale.x;
      body.localColliders.forEach((local, index) => {
        const collider = body.colliders[index];
        if (!collider) return;
        collider.center
          .copy(local.center)
          .applyMatrix4(body.group.matrixWorld);
        collider.radius = local.radius * worldScale;
      });
    };

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!visible) return;
      const pointerMoving =
        !prefersReducedMotion && pointerInside && pointerSpeed > 0.012;

      // Subtle camera parallax across foreground / mid / far planes
      const targetCamX =
        !prefersReducedMotion && pointerInside ? pointerNdc.x * 0.65 : 0;
      const targetCamY =
        !prefersReducedMotion && pointerInside ? pointerNdc.y * 0.35 : 0;
      camera.position.x += (targetCamX - camera.position.x) * 0.04;
      camera.position.y += (targetCamY - camera.position.y) * 0.04;
      camera.lookAt(0, -0.35, -1.0);

      if (!prefersReducedMotion) {
        bodies.forEach((body) => {
          const p = body.group.position;
          body.contact *= 0.9;
          body.kick *= 0.94;

          // Stronger, more responsive pointer push interaction
          const pointerDelta = new THREE.Vector3(
            p.x - pointerWorld.x,
            p.y - pointerWorld.y,
            p.z * 0.05
          );
          const pointerDistance = Math.hypot(pointerDelta.x, pointerDelta.y);
          const interactionRadius = body.radius * 1.05 + 1.75;
          if (pointerMoving && pointerDistance < interactionRadius) {
            const falloff = 1 - pointerDistance / interactionRadius;
            const cappedPointerVelocity = pointerVelocity.clone();
            if (cappedPointerVelocity.length() > 1.25) {
              cappedPointerVelocity.setLength(1.25);
            }
            const sweepImpulse = cappedPointerVelocity.multiplyScalar(
              0.20 * falloff
            );
            const radialImpulse = pointerDelta
              .clone()
              .normalize()
              .multiplyScalar(0.032 * Math.min(pointerSpeed, 1.25) * falloff);
            const kickImpulse = sweepImpulse.clone().add(radialImpulse);
            body.velocity.add(kickImpulse);
            if (body.velocity.length() > 0.28) body.velocity.setLength(0.28);

            const hitLever = pointerWorld.clone().sub(p);
            hitLever.z = 0;
            const pointerTorque = hitLever.cross(kickImpulse);
            body.spin.addScaledVector(pointerTorque, 0.042);
            body.spin.z -= sweepImpulse.x * 0.05;
            body.spin.y -= sweepImpulse.x * 0.026;
            body.spin.x += sweepImpulse.y * 0.026;
            body.kick = Math.max(body.kick, falloff);
          }

          // Per-doll randomized homing speed creates an organic, staggered arrival from left & right
          const dxHome = body.anchorX - p.x;
          const dyHome = body.anchorY - p.y;
          const distHome = Math.hypot(dxHome, dyHome);
          const homeX = (body.isForeground ? 0.0008 : 0.00068) * body.homeSpeed;
          const homeY = (body.isForeground ? 0.00095 : 0.00082) * body.homeSpeed;
          body.velocity.x += dxHome * homeX;
          body.velocity.y += dyHome * homeY;

          // Faster organic entrance speed (varied per doll) while allowing snappy mouse swipes & click scatters
          const maxSpeed = body.kick > 0.05 ? 0.36 : 0.14 + body.homeSpeed * 0.065;
          if (body.velocity.length() > maxSpeed) {
            body.velocity.setLength(maxSpeed);
          }

          // Keep upper-center copy zone gently clear of stray mid/foreground bounces
          if (body.targetZ > -2.5 && Math.abs(p.x) < 5.6 && p.y > 0.35 && distHome < 5.0) {
            body.velocity.y -= (p.y - 0.35) * 0.0022;
          }

          // Soft bottom floor keeps the lush pile anchored along the bottom edge once settled
          const floorY = -6.1;
          if (p.y < floorY && distHome < 4.5) {
            body.velocity.y += (floorY - p.y) * 0.016;
          }

          // Anchor each body to its optical depth plane
          body.velocity.z += (body.targetZ - p.z) * 0.0008;

          body.velocity.multiplyScalar(0.968);
          body.spin.multiplyScalar(0.99);
          const maxSpin = body.kick > 0.05 ? 0.058 : 0.036;
          if (body.spin.length() > maxSpin) body.spin.setLength(maxSpin);
          p.add(body.velocity);
          body.group.rotation.x += body.spin.x;
          body.group.rotation.y += body.spin.y;
          body.group.rotation.z += body.spin.z;

          updateColliders(body);
        });

        for (let solverPass = 0; solverPass < 2; solverPass++) {
          for (let i = 0; i < bodies.length; i++) {
            for (let j = i + 1; j < bodies.length; j++) {
              const a = bodies[i];
              const b = bodies[j];
              if (!a || !b) continue;
              // Quick broad-phase rejection
              const dx = b.group.position.x - a.group.position.x;
              const dy = b.group.position.y - a.group.position.y;
              const dz = b.group.position.z - a.group.position.z;
              const maxR = a.radius + b.radius;
              if (dx * dx + dy * dy + dz * dz > maxR * maxR) continue;

              let overlap = 0;
              let contactWeight = 0;
              const normal = new THREE.Vector3();
              const contactPoint = new THREE.Vector3();
              for (const colliderA of a.colliders) {
                for (const colliderB of b.colliders) {
                  const delta = colliderB.center.clone().sub(colliderA.center);
                  const distance = delta.length();
                  const penetration =
                    colliderA.radius + colliderB.radius - distance;
                  if (penetration > 0.008 && distance > 1e-5) {
                    overlap = Math.max(overlap, penetration);
                    const weight = penetration * penetration;
                    normal.addScaledVector(delta, weight / distance);
                    contactPoint.addScaledVector(
                      colliderA.center
                        .clone()
                        .add(colliderB.center)
                        .multiplyScalar(0.5),
                      weight
                    );
                    contactWeight += weight;
                  }
                }
              }
              if (overlap <= 0.008 || contactWeight <= 0) continue;
              if (normal.lengthSq() < 1e-8) {
                normal.copy(b.group.position).sub(a.group.position);
              }
              normal.normalize();
              contactPoint.multiplyScalar(1 / contactWeight);
              a.contact = 1;
              b.contact = 1;
              const collisionActivity = Math.min(1, Math.max(a.kick, b.kick));
              a.kick = Math.max(a.kick, b.kick * 0.78);
              b.kick = Math.max(b.kick, a.kick * 0.78);
              const correction = Math.min(
                0.035,
                Math.max(0, overlap - 0.012) * 0.18
              );
              a.group.position.addScaledVector(normal, -correction);
              b.group.position.addScaledVector(normal, correction);
              a.colliders.forEach((collider) =>
                collider.center.addScaledVector(normal, -correction)
              );
              b.colliders.forEach((collider) =>
                collider.center.addScaledVector(normal, correction)
              );
              const leverA = contactPoint.clone().sub(a.group.position);
              const leverB = contactPoint.clone().sub(b.group.position);
              const velocityAtA = a.velocity
                .clone()
                .add(a.spin.clone().cross(leverA));
              const velocityAtB = b.velocity
                .clone()
                .add(b.spin.clone().cross(leverB));
              const relative = velocityAtB.sub(velocityAtA).dot(normal);
              if (relative < 0) {
                const restitution = THREE.MathUtils.lerp(
                  0.14,
                  0.42,
                  collisionActivity
                );
                const impulseStrength = Math.min(
                  0.28,
                  -(1 + restitution) * relative * 0.55
                );
                a.velocity.addScaledVector(normal, -impulseStrength);
                b.velocity.addScaledVector(normal, impulseStrength);

                const impulseVector = normal
                  .clone()
                  .multiplyScalar(impulseStrength);
                a.spin.add(
                  leverA
                    .cross(impulseVector.clone().negate())
                    .multiplyScalar(0.008)
                );
                b.spin.add(leverB.cross(impulseVector).multiplyScalar(0.008));
                if (a.spin.length() > 0.024) a.spin.setLength(0.024);
                if (b.spin.length() > 0.024) b.spin.setLength(0.024);

                const relativeVelocity = b.velocity.clone().sub(a.velocity);
                const tangent = relativeVelocity.addScaledVector(
                  normal,
                  -relativeVelocity.dot(normal)
                );
                if (tangent.lengthSq() > 1e-8) {
                  tangent.normalize();
                  const friction = Math.min(
                    impulseStrength * 0.1,
                    relativeVelocity.length() * 0.08
                  );
                  a.velocity.addScaledVector(tangent, friction);
                  b.velocity.addScaledVector(tangent, -friction);
                }
              }
            }
          }
        }
      }

      bodies.forEach((body) => {
        if (body.velocity.lengthSq() < 1e-8) body.velocity.set(0, 0, 0);
      });
      if (headInstances) {
        bodies.forEach((body, index) => {
          body.group.updateMatrixWorld(true);
          instanceWorldMatrix.multiplyMatrices(
            body.group.matrixWorld,
            instanceBaseMatrix
          );
          headInstances!.setMatrixAt(index, instanceWorldMatrix);
        });
        headInstances.instanceMatrix.needsUpdate = true;
      }
      pointerVelocity.multiplyScalar(0.58);
      pointerSpeed *= 0.58;

      if (renderTarget) {
        renderer.setRenderTarget(renderTarget);
        renderer.clear();
        renderer.render(scene, camera);

        renderer.setRenderTarget(null);
        renderer.clear();
        renderer.render(postScene, postCamera);
      } else {
        renderer.render(scene, camera);
      }
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("blur", resetPointer);
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry);
          const objectMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          objectMaterials.forEach((material) => materials.add(material));
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderTarget?.depthTexture?.dispose();
      renderTarget?.dispose();
      postGeometry.dispose();
      dofMaterial.dispose();
      environmentMap?.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`pointer-events-none absolute inset-0 ${className}`}
      aria-label="Interactive 3D scene with depth-of-field cartoon doll models."
    />
  );
}
