/**
 * Export Feature
 * 对应 ARCHITECTURE.md 第 59-60 节
 *
 * 导出当前 Specification / Project。
 * 结合 store 状态与导出服务。
 */

import { useDesignStore } from "@/store";
import {
  copyToClipboard,
  exportAsTxt,
  exportAsMarkdown,
  exportAsJson,
} from "@/services/export";

export const exportFeature = {
  /** 复制 Specification 到剪贴板 */
  async copySpec(): Promise<boolean> {
    const spec = useDesignStore.getState().specification;
    if (!spec) return false;
    return copyToClipboard(spec.text);
  },

  /** 复制 Markdown 格式 Specification */
  async copySpecMarkdown(): Promise<boolean> {
    const spec = useDesignStore.getState().specification;
    if (!spec) return false;
    return copyToClipboard(spec.markdown);
  },

  /** 导出 TXT */
  exportTxt(): void {
    const state = useDesignStore.getState();
    if (state.specification) {
      exportAsTxt(state.specification, state.projectName);
    }
  },

  /** 导出 Markdown */
  exportMarkdown(): void {
    const state = useDesignStore.getState();
    if (state.specification) {
      exportAsMarkdown(state.specification, state.projectName);
    }
  },

  /** 导出 JSON（完整 DesignState + Specification） */
  exportJson(): void {
    const project = useDesignStore.getState().exportProject();
    exportAsJson(project);
  },
};
