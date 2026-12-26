"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";
import { scrollToY } from "@/lib/scroll";

const WECHAT_ID = "Kun4550";
const EMAIL = "892039651@qq.com";

export function Footer(): ReactNode {
  const [copiedField, setCopiedField] = useState<"wechat" | "email" | null>(
    null
  );

  const handleCopy = async (value: string, field: "wechat" | "email") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return (
    <footer
      id="contact"
      className="relative scroll-mt-24 overflow-hidden border-t border-border/30 bg-background px-4 text-foreground sm:px-6 lg:px-8"
    >
      <div className="relative mx-auto max-w-[min(1340px,82vw)] py-24 md:py-32 xl:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          {/* Left: Heading + Email & WeChat text info */}
          <div className="space-y-10 lg:col-span-7">
            <div className="space-y-4">
              <div className="font-mono text-xs tracking-widest text-muted-foreground">
                CONTACT · IKUNLAB
              </div>
              <h2 className="text-3xl font-medium tracking-tight sm:text-5xl">
                保持联系，
                <br />
                一起把想法做出来。
              </h2>
            </div>

            <div className="space-y-6 border-t border-border/40 pt-8">
              {/* Email */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/30 pb-6">
                <div className="space-y-1">
                  <div className="font-mono text-[11px] tracking-widest text-muted-foreground">
                    EMAIL
                  </div>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="group inline-flex items-center gap-2 text-xl font-medium tracking-tight text-foreground transition-opacity hover:opacity-80 sm:text-2xl"
                  >
                    <span>{EMAIL}</span>
                    <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(EMAIL, "email")}
                  className="focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/60 bg-white/[0.04] px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                >
                  {copiedField === "email" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-foreground" />
                      <span className="text-foreground">已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>复制邮箱</span>
                    </>
                  )}
                </button>
              </div>

              {/* WeChat ID */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="font-mono text-[11px] tracking-widest text-muted-foreground">
                    WECHAT
                  </div>
                  <div className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">
                    {WECHAT_ID}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(WECHAT_ID, "wechat")}
                  className="focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/60 bg-white/[0.04] px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                >
                  {copiedField === "wechat" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-foreground" />
                      <span className="text-foreground">已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>复制微信号</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Clean WeChat QR Card */}
          <div className="flex lg:col-span-5 lg:justify-end">
            <div className="flex w-full max-w-[260px] flex-col items-center rounded-3xl border border-border/40 bg-white/[0.03] p-5 backdrop-blur-sm">
              <div className="w-full overflow-hidden rounded-2xl bg-white p-2.5">
                <img
                  src="/img/wechat-qr.webp"
                  alt="Ikun 微信二维码"
                  className="block aspect-square w-full object-contain"
                />
              </div>
              <div className="mt-4 text-center">
                <div className="text-sm font-medium text-foreground">
                  微信扫码联系
                </div>
                <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                  ID: {WECHAT_ID}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-border/30 pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-muted-foreground">
            © {new Date().getFullYear()} IKUN LAB. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => scrollToY(0, 0.95)}
            className="focus-ring cursor-pointer text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            返回顶部 ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
