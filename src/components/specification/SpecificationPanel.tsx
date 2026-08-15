/**
 * SpecificationPanel（浅色主题）
 */

import { useState } from "react";
import { useDesignStore } from "@/store";
import { copyToClipboard, exportAsTxt, exportAsMarkdown, exportAsJson } from "@/services";

export function SpecificationPanel() {
  const spec = useDesignStore((s) => s.specification);
  const projectName = useDesignStore((s) => s.projectName);
  const exportProject = useDesignStore((s) => s.exportProject);
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<"text" | "markdown" | "prompt">("prompt");

  const handleCopy = async () => {
    if (!spec) return;
    const content = view === "text" ? spec.text : view === "markdown" ? spec.markdown : spec.prompt;
    const ok = await copyToClipboard(content);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleExportTxt = () => {
    if (spec) exportAsTxt(spec, projectName);
  };

  const handleExportMd = () => {
    if (spec) exportAsMarkdown(spec, projectName);
  };

  const handleExportJson = () => {
    exportAsJson(exportProject());
  };

  if (!spec) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-gray-400">
        正在编译 Visual Specification...
      </div>
    );
  }

  const content = view === "text" ? spec.text : view === "markdown" ? spec.markdown : spec.prompt;

  return (
    <div className="flex h-full flex-col">
      {/* 工具栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 py-2">
        <div className="flex items-center gap-0.5 rounded-md bg-gray-100 p-0.5">
          <button
            type="button"
            onClick={() => setView("prompt")}
            className={`rounded px-2.5 py-1 text-xs font-medium ${
              view === "prompt" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
            }`}
          >
            AI Prompt
          </button>
          <button
            type="button"
            onClick={() => setView("text")}
            className={`rounded px-2.5 py-1 text-xs font-medium ${
              view === "text" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
            }`}
          >
            TXT
          </button>
          <button
            type="button"
            onClick={() => setView("markdown")}
            className={`rounded px-2.5 py-1 text-xs font-medium ${
              view === "markdown" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
            }`}
          >
            Markdown
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={handleCopy} className="vc-btn-primary !text-xs">
            {copied ? "已复制 ✓" : "复制"}
          </button>
          <button type="button" onClick={handleExportTxt} className="vc-btn-ghost !text-xs">
            TXT
          </button>
          <button type="button" onClick={handleExportMd} className="vc-btn-ghost !text-xs">
            MD
          </button>
          <button type="button" onClick={handleExportJson} className="vc-btn-ghost !text-xs">
            JSON
          </button>
        </div>
      </div>

      {/* Specification 内容 */}
      <div className="flex-1 overflow-auto bg-gray-50">
        <pre className="whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-gray-700">
          {content}
        </pre>
      </div>

      {/* Fragment 统计 */}
      <div className="border-t border-gray-200 bg-white px-3 py-1.5 text-[11px] text-gray-500">
        {spec.fragments.length} 条 Specification Fragment · 编译于{" "}
        {new Date(spec.compiledAt).toLocaleTimeString("zh-CN")}
      </div>
    </div>
  );
}
