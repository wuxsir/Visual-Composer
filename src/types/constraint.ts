/**
 * Constraint Rule 类型定义
 * 对应 ARCHITECTURE.md 第 35-38 节
 *
 * Constraint Engine 负责：
 * - 参数冲突
 * - 参数依赖
 * - 不合理组合
 * - 设计建议
 * - 自动平衡
 * - 严格限制
 *
 * 优先级（从低到高）：
 *   Suggestion → Warning → Auto Balance → Hard Restriction
 */

export type ConstraintType =
  | "suggestion"
  | "warning"
  | "auto-balance"
  | "hard-restriction";

export interface ConstraintCondition {
  /** 参数 ID */
  parameterId: string;
  operator: "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "in" | "not-in" | "between";
  value: unknown;
  /** between 操作的第二个边界 */
  valueMax?: unknown;
}

export interface ConstraintSuggestion {
  /** 建议修改的参数 ID */
  parameterId: string;
  /** 建议修改为的值 */
  value: unknown;
  /** 建议说明 */
  reason: string;
}

export interface ConstraintRule {
  id: string;
  /** 所有条件同时满足时触发 */
  conditions: ConstraintCondition[];
  type: ConstraintType;
  /** 提示信息 */
  message: string;
  /** 修复建议 */
  suggestions?: ConstraintSuggestion[];
  /** auto-balance 类型规则要执行的实际平衡动作 */
  autoFix?: ConstraintSuggestion[];
  priority?: number;
}

/** 运行时校验结果 */
export interface ConstraintResult {
  ruleId: string;
  type: ConstraintType;
  message: string;
  /** 触发该结果的参数 ID 列表（用于 UI 高亮与可追溯） */
  triggeredBy: string[];
  suggestions?: ConstraintSuggestion[];
}

export const CONSTRAINT_PRIORITY: Record<ConstraintType, number> = {
  suggestion: 1,
  warning: 2,
  "auto-balance": 3,
  "hard-restriction": 4,
};
