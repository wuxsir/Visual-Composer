/**
 * Constraint Engine
 * 对应 ARCHITECTURE.md 第 35-38 节
 *
 * 职责：
 * - 参数冲突检测
 * - 参数依赖检查
 * - 不合理组合识别
 * - 设计建议
 * - 自动平衡（auto-balance）
 * - 严格限制（hard-restriction）
 *
 * 优先级（从低到高）：
 *   Suggestion → Warning → Auto Balance → Hard Restriction
 *
 * 设计原则：
 * - 纯 TS，可独立测试
 * - 规则数据驱动，支持 register / unregister 扩展
 * - 不过度限制用户：视觉设计允许非典型组合
 * - 仅 auto-balance 类型规则会修改参数；其余仅产出提示
 */

import type {
  ConstraintRule,
  ConstraintResult,
  ConstraintCondition,
  ConstraintType,
  ParameterValues,
} from "@/types";
import { CONSTRAINT_PRIORITY } from "@/types/constraint";
import { matchCondition } from "@/engine/parameter-engine";

class ConstraintRuleRegistry {
  private rules = new Map<string, ConstraintRule>();

  register(rule: ConstraintRule): void {
    this.rules.set(rule.id, rule);
  }

  registerMany(rules: ConstraintRule[]): void {
    for (const r of rules) this.register(r);
  }

  unregister(id: string): void {
    this.rules.delete(id);
  }

  clear(): void {
    this.rules.clear();
  }

  get(id: string): ConstraintRule | undefined {
    return this.rules.get(id);
  }

  getAll(): ConstraintRule[] {
    return Array.from(this.rules.values()).sort(
      (a, b) => (b.priority ?? 0) - (a.priority ?? 0)
    );
  }
}

export const constraintRuleRegistry = new ConstraintRuleRegistry();

/**
 * between 操作特殊处理：value <= x <= valueMax
 * 其余操作复用 Parameter Engine 的 matchCondition。
 */
function matchConditionExtended(
  value: unknown,
  cond: ConstraintCondition
): boolean {
  if (cond.operator === "between") {
    if (typeof value !== "number") return false;
    const min = cond.value;
    const max = cond.valueMax;
    return (
      typeof min === "number" &&
      typeof max === "number" &&
      value >= min &&
      value <= max
    );
  }
  // between 已处理，此处 operator 与 ParameterCondition 兼容
  return matchCondition(value, cond as import("@/types/parameter").ParameterCondition);
}

/**
 * 判断某条规则在当前 parameters 下是否被触发。
 * 所有 conditions 必须同时满足。
 */
function isRuleTriggered(
  rule: ConstraintRule,
  values: ParameterValues
): boolean {
  return rule.conditions.every((c) => {
    const v = values[c.parameterId];
    return matchConditionExtended(v, c);
  });
}

/**
 * 校验：检查所有规则，返回触发的 ConstraintResult 列表（按优先级排序）。
 * 不修改输入 values。
 */
export function checkConstraints(values: ParameterValues): ConstraintResult[] {
  const results: ConstraintResult[] = [];

  for (const rule of constraintRuleRegistry.getAll()) {
    if (!isRuleTriggered(rule, values)) continue;

    results.push({
      ruleId: rule.id,
      type: rule.type,
      message: rule.message,
      triggeredBy: rule.conditions.map((c) => c.parameterId),
      suggestions: rule.suggestions,
    });
  }

  return results.sort(
    (a, b) => CONSTRAINT_PRIORITY[b.type] - CONSTRAINT_PRIORITY[a.type]
  );
}

/**
 * 自动平衡：应用所有 auto-balance 规则的 autoFix 动作。
 * 返回新的 parameters 副本与被修改的键列表。
 * 仅处理 type === "auto-balance" 的规则。
 */
export function applyAutoBalance(values: ParameterValues): {
  values: ParameterValues;
  changedKeys: string[];
  appliedRules: string[];
} {
  const result: ParameterValues = { ...values };
  const changedKeys = new Set<string>();
  const appliedRules: string[] = [];

  for (const rule of constraintRuleRegistry.getAll()) {
    if (rule.type !== "auto-balance") continue;
    if (!isRuleTriggered(rule, values)) continue;
    if (!rule.autoFix || rule.autoFix.length === 0) continue;

    for (const fix of rule.autoFix) {
      result[fix.parameterId] = fix.value;
      changedKeys.add(fix.parameterId);
    }
    appliedRules.push(rule.id);
  }

  return {
    values: result,
    changedKeys: Array.from(changedKeys),
    appliedRules,
  };
}

/**
 * 硬限制检测：返回所有触发 hard-restriction 的结果。
 * UI 应阻止用户保存 / 导出，直到解决这些限制。
 */
export function getHardRestrictions(values: ParameterValues): ConstraintResult[] {
  return checkConstraints(values).filter((r) => r.type === "hard-restriction");
}

/** 按类型分组的便捷查询 */
export function groupResultsByType(results: ConstraintResult[]): Record<
  ConstraintType,
  ConstraintResult[]
> {
  const grouped: Record<ConstraintType, ConstraintResult[]> = {
    suggestion: [],
    warning: [],
    "auto-balance": [],
    "hard-restriction": [],
  };
  for (const r of results) grouped[r.type].push(r);
  return grouped;
}
