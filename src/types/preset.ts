/**
 * Preset 类型定义
 * 对应 ARCHITECTURE.md 第 33-34 节
 *
 * Preset 保存参数状态，而不是保存最终 Prompt。
 */

import type { ParameterValues } from "./parameter";

export interface Preset {
  id: string;
  name: string;
  description?: string;
  /** 扁平参数覆盖：parameterId -> value */
  parameters: ParameterValues;
  tags?: string[];
  /** 来源（内置 / 用户） */
  source?: "builtin" | "user";
}
