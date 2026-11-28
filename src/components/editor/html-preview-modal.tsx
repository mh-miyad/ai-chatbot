"use client";

import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Monitor,
  Smartphone,
  X,
} from "lucide-react";
import { useState } from "react";

interface HtmlPreviewModalProps {
  isOpen: boolean;
  html: string;
  subdomain: string;
  onClose: () => void;
  onDownload: () => void;
}

export function HtmlPreviewModal({
  isOpen,
  html,
  subdomain,
  onClose,
  onDownload,
}: HtmlPreviewModalProps) {
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const [frameWidth, setFrameWidth] = useState<"desktop" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const byteSize = new TextEncoder().encode(html).length;
  const kbSize = (byteSize / 1024).toFixed(1);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Standalone HTML Preview"
    >
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-[8px] border border-white/[0.16] bg-[#12151B] text-[#F3F4F6]">
        {/* Compact Modal Header */}
        <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] px-3">
          <div className="flex items-center gap-2.5">
            <span className="text-[13px] font-semibold text-[#F3F4F6]">
              Single-HTML Build
            </span>
            <span className="rounded-[4px] border border-[#22C55E]/25 bg-[#22C55E]/10 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[#22C55E]">
              {kbSize} KB
            </span>
            <span className="hidden font-mono text-[11px] text-[#6B7280] sm:inline">
              {subdomain}-landing.html
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Preview / Source Tabs */}
            <div className="flex h-7 items-center rounded-[6px] border border-white/[0.08] bg-[#0B0D10] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setMode("preview")}
                className={`inline-flex h-6 items-center gap-1.5 rounded-[4px] px-2 font-medium ${
                  mode === "preview"
                    ? "bg-[#181C24] text-[#F3F4F6]"
                    : "text-[#6B7280] hover:text-[#9CA3AF]"
                }`}
              >
                <Eye strokeWidth={1.5} className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => setMode("code")}
                className={`inline-flex h-6 items-center gap-1.5 rounded-[4px] px-2 font-medium ${
                  mode === "code"
                    ? "bg-[#181C24] text-[#F3F4F6]"
                    : "text-[#6B7280] hover:text-[#9CA3AF]"
                }`}
              >
                <Code2 strokeWidth={1.5} className="h-3.5 w-3.5" />
                Source
              </button>
            </div>

            {mode === "preview" && (
              <div className="flex h-7 items-center rounded-[6px] border border-white/[0.08] bg-[#0B0D10] p-0.5">
                <button
                  type="button"
                  onClick={() => setFrameWidth("desktop")}
                  className={`flex h-6 w-6 items-center justify-center rounded-[4px] ${
                    frameWidth === "desktop"
                      ? "bg-[#181C24] text-[#F3F4F6]"
                      : "text-[#6B7280] hover:text-[#9CA3AF]"
                  }`}
                  aria-label="Desktop preview"
                >
                  <Monitor strokeWidth={1.5} className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFrameWidth("mobile")}
                  className={`flex h-6 w-6 items-center justify-center rounded-[4px] ${
                    frameWidth === "mobile"
                      ? "bg-[#181C24] text-[#F3F4F6]"
                      : "text-[#6B7280] hover:text-[#9CA3AF]"
                  }`}
                  aria-label="Mobile preview"
                >
                  <Smartphone strokeWidth={1.5} className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2.5 text-[12px] font-medium text-[#F3F4F6] hover:border-white/[0.16]"
            >
              {copied ? (
                <>
                  <Check
                    strokeWidth={1.5}
                    className="h-3.5 w-3.5 text-[#22C55E]"
                  />
                  Copied
                </>
              ) : (
                <>
                  <Copy strokeWidth={1.5} className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onDownload}
              className="inline-flex h-7 items-center gap-1.5 rounded-[6px] bg-[#3B82F6] px-2.5 text-[12px] font-medium text-white hover:bg-[#2563EB]"
            >
              <Download strokeWidth={1.5} className="h-3.5 w-3.5" />
              Download
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#9CA3AF] hover:bg-[#181C24] hover:text-[#F3F4F6]"
              aria-label="Close preview modal"
            >
              <X strokeWidth={1.5} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="studio-dot-grid studio-scroll flex-1 overflow-auto p-4">
          {mode === "preview" ? (
            <div
              className={`mx-auto h-full overflow-hidden rounded-[6px] border border-white/[0.16] bg-white transition-all duration-150 ${
                frameWidth === "mobile" ? "w-[390px]" : "w-full"
              }`}
            >
              <iframe
                title={`Standalone preview of ${subdomain}`}
                srcDoc={html}
                sandbox="allow-scripts"
                className="h-full w-full border-0 bg-white"
              />
            </div>
          ) : (
            <pre className="studio-scroll h-full overflow-auto rounded-[6px] border border-white/[0.08] bg-[#12151B] p-4 font-mono text-[11px] leading-relaxed text-[#9CA3AF]">
              {html}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
