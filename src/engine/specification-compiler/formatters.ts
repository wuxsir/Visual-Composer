/**
 * Specification Fragment Formatters
 * 对应 ARCHITECTURE.md 第 45 节
 *
 * 每个参数通过 formatter 转换为一句 Specification 文本。
 * formatter 注册中心支持扩展：新增 formatter 只需 register。
 */

import type { ParameterDefinition } from "@/types/parameter";

export type FragmentFormatter = (
  value: unknown,
  def: ParameterDefinition
) => string;

const formatterRegistry = new Map<string, FragmentFormatter>();

export function registerFormatter(id: string, fn: FragmentFormatter): void {
  formatterRegistry.set(id, fn);
}

export function getFormatter(id: string): FragmentFormatter | undefined {
  return formatterRegistry.get(id);
}

/** 将 0~1 的 range 值映射为定性描述 */
function qualitativeRange(value: number): string {
  if (value <= 0.1) return "very low";
  if (value <= 0.3) return "low";
  if (value <= 0.5) return "medium-low";
  if (value <= 0.7) return "medium-high";
  if (value <= 0.9) return "high";
  return "very high";
}

function findOptionLabel(def: ParameterDefinition, value: unknown): string | undefined {
  if (!def.options) return undefined;
  const opt = def.options.find((o) => o.value === value);
  return opt?.label;
}

// ========== 内置 formatters ==========
registerFormatter("range-qualitative", (value) => {
  if (typeof value !== "number") return String(value ?? "");
  return qualitativeRange(value);
});

registerFormatter("range-numeric", (value, def) => {
  if (typeof value !== "number") return String(value ?? "");
  return `${value}${def.unit ?? ""}`;
});

registerFormatter("boolean-yes-no", (value) => (value ? "yes" : "no"));

registerFormatter("boolean-enabled", (value) =>
  value ? "enabled" : "disabled"
);

registerFormatter("enum-label", (value, def) => {
  return findOptionLabel(def, value) ?? String(value ?? "");
});

registerFormatter("multi-select-labels", (value, def) => {
  if (!Array.isArray(value) || value.length === 0) return "none";
  const labels = value
    .map((v) => findOptionLabel(def, v) ?? String(v))
    .filter(Boolean);
  return labels.length > 0 ? labels.join(", ") : "none";
});

registerFormatter("color-hex", (value) => {
  if (typeof value !== "string") return String(value ?? "");
  return value;
});

registerFormatter("position-label", (value, def) => {
  return findOptionLabel(def, value) ?? String(value ?? "");
});

/**
 * 根据参数定义自动选择默认 formatter。
 * 若 promptMapping.formatter 已指定，则优先使用。
 */
export function formatValue(value: unknown, def: ParameterDefinition): string {
  const formatterId = def.promptMapping?.formatter;
  const fn = formatterId ? getFormatter(formatterId) : undefined;

  if (fn) return fn(value, def);

  // 根据 type 推断默认 formatter
  switch (def.type) {
    case "range":
      // 带单位的 range（如焦距 mm）使用数值格式；其余使用定性描述
      if (def.unit) {
        return getFormatter("range-numeric")!(value, def);
      }
      return getFormatter("range-qualitative")!(value, def);
    case "boolean":
      return getFormatter("boolean-yes-no")!(value, def);
    case "enum":
      return getFormatter("enum-label")!(value, def);
    case "multi-select":
      return getFormatter("multi-select-labels")!(value, def);
    case "color":
      return getFormatter("color-hex")!(value, def);
    case "position":
      return getFormatter("position-label")!(value, def);
    default:
      return String(value ?? "");
  }
}
