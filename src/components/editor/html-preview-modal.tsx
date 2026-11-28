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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Standalone HTML Preview"
    >
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl">
        {/* Top Modal Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-white">
              Standalone Single-HTML Export
            </span>
            <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
              {kbSize} KB &bull; Zero Frameworks
            </span>
            <span className="hidden text-xs text-zinc-500 sm:inline">
              {subdomain}-landing.html
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Preview / Code Tabs */}
            <div className="flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMode("preview")}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-semibold ${
                  mode === "preview"
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => setMode("code")}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-semibold ${
                  mode === "code"
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                HTML Source
              </button>
            </div>

            {mode === "preview" && (
              <div className="flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5">
                <button
                  type="button"
                  onClick={() => setFrameWidth("desktop")}
                  className={`rounded p-1.5 ${
                    frameWidth === "desktop"
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400"
                  }`}
                  aria-label="Desktop preview"
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFrameWidth("mobile")}
                  className={`rounded p-1.5 ${
                    frameWidth === "mobile"
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400"
                  }`}
                  aria-label="Mobile preview"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-md bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-500"
            >
              <Download className="h-3.5 w-3.5" />
              Download .html
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              aria-label="Close preview modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto bg-zinc-900 p-4">
          {mode === "preview" ? (
            <div
              className={`mx-auto h-full overflow-hidden rounded-lg border border-zinc-700 bg-white transition-all duration-200 ${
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
            <pre className="h-full overflow-auto rounded-lg border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-300">
              {html}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
