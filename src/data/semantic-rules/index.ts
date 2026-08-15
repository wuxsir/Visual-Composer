import type { SemanticRule } from "@/types";

/**
 * 内置语义规则
 *
 * 规则约定：
 * - 源参数（sourceParameter）是 beginner layer 的高层概念
 * - effects 描述该概念对底层参数的影响
 * - 仅对 range 类型数值参数使用 add/mul/clamp，对 enum/boolean 使用 set
 *
 * 注意：这些是"倾向性"调整，不是硬约束。
 * 用户后续仍可在 UI 中覆盖任何被推导出的值。
 *
 * 原 style/mood 模块已移除，当前无内置语义规则。
 * 新增 model/text-layout 等模块的语义规则可在此追加。
 */
export const builtinSemanticRules: SemanticRule[] = [];
