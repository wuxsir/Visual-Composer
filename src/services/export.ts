/**
 * 导出服务
 * 对应 ARCHITECTURE.md 第 59-60 节
 *
 * 支持：Copy / TXT / Markdown / JSON
 */

import type { Project, VisualSpecification } from "@/types";

/** 复制文本到剪贴板 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // 降级方案
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/** 导出为 TXT（纯文本 Specification） */
export function exportAsTxt(spec: VisualSpecification, projectName: string): void {
  downloadFile(`${projectName}.txt`, spec.text, "text/plain");
}

/** 导出为 Markdown */
export function exportAsMarkdown(spec: VisualSpecification, projectName: string): void {
  downloadFile(`${projectName}.md`, spec.markdown, "text/markdown");
}

/** 导出为 JSON（完整 DesignState + Specification） */
export function exportAsJson(project: Project): void {
  const payload = {
    version: "1.0",
    project: {
      id: project.id,
      name: project.name,
    },
    designState: project.designState,
    designMeta: project.designMeta,
    specification: project.lastSpecification,
    metadata: project.metadata,
  };
  downloadFile(
    `${project.name}.json`,
    JSON.stringify(payload, null, 2),
    "application/json"
  );
}

/** 触发浏览器下载 */
function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
