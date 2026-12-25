"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const vertexShader = `
  uniform float uStrength;
  uniform vec2 uAnchorUv;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 clipPosition = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec2 screenUv = clipPosition.xy * 0.5 + 0.5;
    float verticalArc = 1.0 - sin(clamp(screenUv.y, 0.0, 1.0) * 3.14159265);
    float anchorArc = 1.0 - sin(clamp(uAnchorUv.y, 0.0, 1.0) * 3.14159265);

    float surfaceCurve = (screenUv.x - 0.5) * verticalArc;
    float anchorCurve = (uAnchorUv.x - 0.5) * anchorArc;
    clipPosition.x += (surfaceCurve - anchorCurve) * uStrength * 1.55;

    // Subtle vertical wave bend proportional to scroll velocity for full-width showcase slides
    float horizontalArc = 1.0 - sin(clamp(screenUv.x, 0.0, 1.0) * 3.14159265);
    clipPosition.y += horizontalArc * uStrength * 0.42;

    gl_Position = clipPosition;
  }
`;

const fragmentShader = `
  precision highp float;
  uniform sampler2D uTexture;
  uniform vec2 uTextureSize;
  uniform vec2 uRectSize;
  uniform vec2 uResolution;
  uniform vec2 uAnchorUv;
  uniform float uStrength;
  uniform float uRadius;
  uniform float uImageScale;
  uniform float uOpacity;
  varying vec2 vUv;

  float roundedBox(vec2 point, vec2 halfSize, float radius) {
    vec2 q = abs(point) - halfSize + radius;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - radius;
  }

  vec2 coverUv(vec2 localUv) {
    vec2 sampleUv = 0.5 + (localUv - 0.5) / max(uImageScale, 1.0);
    float rectAspect = uRectSize.x / max(uRectSize.y, 1.0);
    float textureAspect = uTextureSize.x / max(uTextureSize.y, 1.0);
    if (textureAspect > rectAspect) {
      float visibleWidth = rectAspect / textureAspect;
      sampleUv.x = (1.0 - visibleWidth) * 0.5 + sampleUv.x * visibleWidth;
    } else {
      float visibleHeight = textureAspect / rectAspect;
      sampleUv.y = (1.0 - visibleHeight) * 0.5 + sampleUv.y * visibleHeight;
    }
    return sampleUv;
  }

  void main() {
    vec2 screenUv = gl_FragCoord.xy / uResolution;
    float verticalArc = 1.0 - sin(clamp(screenUv.y, 0.0, 1.0) * 3.14159265);
    float anchorArc = 1.0 - sin(clamp(uAnchorUv.y, 0.0, 1.0) * 3.14159265);
    vec2 warpedUv = vUv;
    float surfaceCurve = (screenUv.x - 0.5) * verticalArc;
    float anchorCurve = (uAnchorUv.x - 0.5) * anchorArc;
    warpedUv.x -= (surfaceCurve - anchorCurve) * uStrength * 0.32;

    vec2 baseTextureUv = coverUv(warpedUv);
    vec4 color = texture2D(uTexture, clamp(baseTextureUv, 0.001, 0.999));

    vec2 localPoint = (warpedUv - 0.5) * uRectSize;
    float distanceToEdge = roundedBox(localPoint, uRectSize * 0.5, uRadius);
    float alpha = 1.0 - smoothstep(-1.25, 1.25, distanceToEdge);
    gl_FragColor = vec4(color.rgb, color.a * alpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

type EntryUniforms = {
  uTexture: { value: THREE.Texture };
  uTextureSize: { value: THREE.Vector2 };
  uRectSize: { value: THREE.Vector2 };
  uResolution: { value: THREE.Vector2 };
  uAnchorUv: { value: THREE.Vector2 };
  uStrength: { value: number };
  uRadius: { value: number };
  uImageScale: { value: number };
  uOpacity: { value: number };
};

type CurveEntry = {
  element: HTMLElement;
  card: HTMLElement;
  image: HTMLImageElement;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  uniforms: EntryUniforms;
  hover: number;
  hoverVelocity: number;
  targetHover: number;
  entranceProgress: number;
  entranceActive: boolean;
};

export function ProjectCurveField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const supportsHover = matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.documentElement.classList.add("has-curve-field");

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      0,
      innerWidth,
      innerHeight,
      0,
      -10,
      10
    );
    camera.position.z = 1;

    const textureCache = new Map<string, THREE.Texture>();
    let entries: CurveEntry[] = [];
    let width = innerWidth;
    let height = innerHeight;
    let lastScrollY = scrollY;
    let lastScrollTime = performance.now();
    let motion = 0;
    let targetMotion = 0;
    let frame = 0;
    let needsSync = true;
    let lastFrameTime = performance.now();
    let pointerClientX = Number.NEGATIVE_INFINITY;
    let pointerClientY = Number.NEGATIVE_INFINITY;
    const renderResolution = new THREE.Vector2();

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const resize = () => {
      width = innerWidth;
      height = innerHeight;
      const desiredPixelRatio = Math.min(devicePixelRatio, 2);
      const pixelBudgetRatio = Math.sqrt(
        (3840 * 2160) / Math.max(1, width * height)
      );
      const pixelRatio = Math.max(
        1,
        Math.min(desiredPixelRatio, pixelBudgetRatio)
      );
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      renderResolution.set(
        renderer.domElement.width,
        renderer.domElement.height
      );
      camera.left = 0;
      camera.right = width;
      camera.top = height;
      camera.bottom = 0;
      camera.updateProjectionMatrix();
      needsSync = true;
      wake();
    };

    const clearEntries = () => {
      entries.forEach(({ mesh }) => {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
      entries = [];
    };

    const syncEntries = () => {
      clearEntries();
      document
        .querySelectorAll<HTMLElement>(".portfolio-curve-image")
        .forEach((element) => {
          const image = element.querySelector<HTMLImageElement>("img");
          const card = element.closest<HTMLElement>(".portfolio-curve-card");
          if (!image || !card) return;

          const key = image.currentSrc || image.src;
          let texture = textureCache.get(key);
          if (!texture) {
            texture = new THREE.Texture(image);
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            texture.magFilter = THREE.LinearFilter;
            texture.generateMipmaps = true;
            if (image.complete && image.naturalWidth > 0) {
              texture.needsUpdate = true;
            } else {
              image.addEventListener(
                "load",
                () => {
                  if (texture) {
                    texture.needsUpdate = true;
                    wake();
                  }
                },
                { once: true }
              );
            }
            textureCache.set(key, texture);
          }

          const uniforms: EntryUniforms = {
            uTexture: { value: texture },
            uTextureSize: {
              value: new THREE.Vector2(
                image.naturalWidth || 16,
                image.naturalHeight || 9
              ),
            },
            uRectSize: { value: new THREE.Vector2(1, 1) },
            uResolution: {
              value: new THREE.Vector2(
                renderer.domElement.width,
                renderer.domElement.height
              ),
            },
            uAnchorUv: { value: new THREE.Vector2(0.5, 0.5) },
            uStrength: { value: 0 },
            uRadius: { value: 16 },
            uImageScale: { value: 1.0 },
            uOpacity: { value: 1 },
          };

          const material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            transparent: true,
            depthTest: false,
            depthWrite: false,
            uniforms,
          });
          const mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1, 72, 40),
            material
          );
          scene.add(mesh);

          entries.push({
            element,
            card,
            image,
            mesh,
            uniforms,
            hover: 0,
            hoverVelocity: 0,
            targetHover: 0,
            entranceProgress: card.classList.contains("visual-in-view") ? 1 : 0,
            entranceActive: card.classList.contains("visual-in-view"),
          });
        });
      needsSync = false;
    };

    const render = (now = performance.now()) => {
      frame = 0;
      if (needsSync) syncEntries();
      const deltaTime = Math.min(
        0.033,
        Math.max(0.001, (now - lastFrameTime) / 1000)
      );
      lastFrameTime = now;

      motion += (targetMotion - motion) * 0.24;
      targetMotion *= 0.76;
      const strength = Math.max(-0.085, Math.min(0.085, motion * 0.0048));

      let animating = false;
      entries.forEach((entry) => {
        const { element, card, image, mesh, uniforms } = entry;
        const rect = element.getBoundingClientRect();
        const visualInView = card.classList.contains("visual-in-view");
        if (!visualInView) {
          entry.entranceActive = false;
          entry.entranceProgress = 0;
        }

        const visible =
          rect.bottom > -60 &&
          rect.top < height + 60 &&
          rect.width > 0 &&
          rect.height > 0 &&
          image.complete &&
          image.naturalWidth > 0;
        mesh.visible = visible;
        if (!visible) return;

        if (visualInView && !entry.entranceActive) {
          entry.entranceActive = true;
          entry.entranceProgress = 0;
        }
        if (entry.entranceActive && entry.entranceProgress < 1) {
          entry.entranceProgress = Math.min(
            1,
            entry.entranceProgress + deltaTime / 1.15
          );
        }

        // Exact 3001 entrance curve: 70% -> 100% scale + exponential ease-out + slight inner zoom settle
        const entranceEase = entry.entranceActive
          ? 1 - Math.pow(2, -10 * entry.entranceProgress)
          : 1;
        const entranceScaleEase = entry.entranceActive
          ? 1 - Math.pow(1 - entry.entranceProgress, 3)
          : 1;
        const entranceScale = 0.72 + entranceScaleEase * 0.28;

        const pointerIsInside =
          supportsHover &&
          pointerClientX >= rect.left &&
          pointerClientX <= rect.right &&
          pointerClientY >= rect.top &&
          pointerClientY <= rect.bottom;
        entry.targetHover = pointerIsInside ? 1 : 0;

        const hoverOmega = Math.PI * 2 * 1.65;
        entry.hoverVelocity +=
          ((entry.targetHover - entry.hover) * hoverOmega * hoverOmega -
            2 * 0.78 * hoverOmega * entry.hoverVelocity) *
          deltaTime;
        entry.hover += entry.hoverVelocity * deltaTime;
        const hoverRatio = Math.max(0, Math.min(1, entry.hover));

        mesh.position.set(
          rect.left + rect.width * 0.5,
          height - rect.top - rect.height * 0.5,
          0
        );
        mesh.scale.set(
          rect.width * entranceScale,
          rect.height * entranceScale,
          1
        );

        uniforms.uRectSize.value.set(rect.width, rect.height);
        uniforms.uResolution.value.copy(renderResolution);
        uniforms.uAnchorUv.value.set(
          (rect.left + rect.width * 0.5) / width,
          1 - rect.bottom / height
        );
        uniforms.uStrength.value = strength;
        uniforms.uImageScale.value =
          1.0 + hoverRatio * 0.018 + (1 - entranceEase) * 0.03;
        uniforms.uOpacity.value = entry.entranceActive
          ? Math.min(1, entranceEase * 1.15)
          : Number.parseFloat(getComputedStyle(card).opacity) || 0;
        uniforms.uTextureSize.value.set(
          image.naturalWidth,
          image.naturalHeight
        );

        if (
          Math.abs(entry.targetHover - entry.hover) > 0.001 ||
          Math.abs(entry.hoverVelocity) > 0.001 ||
          (entry.entranceActive && entry.entranceProgress < 1)
        ) {
          animating = true;
        }
      });

      renderer.clear();
      renderer.render(scene, camera);

      if (
        Math.abs(motion) > 0.001 ||
        Math.abs(targetMotion) > 0.001 ||
        animating
      ) {
        frame = requestAnimationFrame(render);
      } else if (motion !== 0 || targetMotion !== 0) {
        motion = 0;
        targetMotion = 0;
        frame = requestAnimationFrame(render);
      }
    };

    const onScroll = () => {
      const nextScrollY = scrollY;
      const delta = nextScrollY - lastScrollY;
      const now = performance.now();
      const elapsedSeconds = Math.max(0.016, (now - lastScrollTime) / 1000);
      lastScrollY = nextScrollY;
      lastScrollTime = now;

      const scrollSpeed = Math.abs(delta) / elapsedSeconds;
      const speedRatio = Math.min(1, scrollSpeed / 4500);
      const direction = delta >= 0 ? 1 : -1;
      const velocityDrivenMotion =
        direction * 38 * Math.pow(speedRatio, 0.82);
      targetMotion = targetMotion * 0.35 + velocityDrivenMotion;
      wake();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!supportsHover) return;
      pointerClientX = event.clientX;
      pointerClientY = event.clientY;
      wake();
    };

    const onPointerLeave = () => {
      pointerClientX = Number.NEGATIVE_INFINITY;
      pointerClientY = Number.NEGATIVE_INFINITY;
      entries.forEach((entry) => {
        entry.targetHover = 0;
      });
      wake();
    };

    const onCardReveal = () => wake();

    resize();
    syncEntries();
    render();

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("portfolio-card-reveal", onCardReveal);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.documentElement.classList.remove("has-curve-field");
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("portfolio-card-reveal", onCardReveal);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      );
      clearEntries();
      textureCache.forEach((texture) => texture.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="project-curve-field"
      aria-hidden="true"
    />
  );
}
