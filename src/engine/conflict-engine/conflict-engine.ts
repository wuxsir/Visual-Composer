/**
 * Conflict Engine — 冲突检测与解决
 *
 * 工作流程：
 * 1. detectConflicts: 扫描已启用参数，匹配冲突规则
 * 2. resolveConflicts: 按模块优先级解决冲突，高优先级模块覆盖低优先级模块
 *
 * 纯 JavaScript 规则逻辑，不依赖 LLM。
 */

import type {
  ConflictRule,
  ConflictCondition,
  ConflictResult,
  ConflictResolution,
} from "./types";
import { conflictRules } from "./conflict-rules";
import { categoryMetadata } from "@/data/categories";
import type { ParameterValues } from "@/types";

/** 条件匹配 */
function matchCondition(
  condition: ConflictCondition,
  values: ParameterValues
): boolean {
  const val = values[condition.parameterId];
  if (val === undefined || val === null) return false;

  switch (condition.operator) {
    case "eq":
      return val === condition.value;
    case "ne":
      return val !== condition.value;
    case "in":
      return Array.isArray(condition.value) && condition.value.includes(val);
    case "not_in":
      return Array.isArray(condition.value) && !condition.value.includes(val);
    case "gt":
      return typeof val === "number" && typeof condition.value === "number" && val > condition.value;
    case "lt":
      return typeof val === "number" && typeof condition.value === "number" && val < condition.value;
    case "gte":
      return typeof val === "number" && typeof condition.value === "number" && val >= condition.value;
    case "lte":
      return typeof val === "number" && typeof condition.value === "number" && val <= condition.value;
    default:
      return false;
  }
}

/** 检查一组条件是否全部满足 */
function matchAllConditions(
  conditions: ConflictCondition[],
  values: ParameterValues
): boolean {
  if (conditions.length === 0) return false;
  return conditions.every((c) => matchCondition(c, values));
}

/** 获取分类名称 */
function getModuleName(catId: string): string {
  return categoryMetadata.find((c) => c.id === catId)?.name ?? catId;
}

/**
 * 冲突检测：扫描已启用参数，返回所有触发的冲突。
 *
 * @param params 已启用的参数值
 * @param enabled 已启用参数集合
 * @param rules 冲突规则（默认使用内置规则）
 */
export function detectConflicts(
  params: ParameterValues,
  enabled: Record<string, boolean>,
  rules: ConflictRule[] = conflictRules
): ConflictResult[] {
  const results: ConflictResult[] = [];

  for (const rule of rules) {
    // 只有当冲突涉及的参数都被启用时才检测
    const aParamEnabled = rule.conditionsA.some((c) => enabled[c.parameterId]);
    const bParamEnabled = rule.conditionsB.some((c) => enabled[c.parameterId]);
    if (!aParamEnabled || !bParamEnabled) continue;

    // 检查双侧条件是否同时满足
    const aMatched = matchAllConditions(rule.conditionsA, params);
    const bMatched = matchAllConditions(rule.conditionsB, params);

    if (aMatched && bMatched) {
      results.push({
        ruleId: rule.id,
        ruleName: rule.name,
        description: rule.description,
        modules: [getModuleName(rule.modules[0]), getModuleName(rule.modules[1])],
        severity: rule.severity,
        resolved: false,
      });
    }
  }

  return results;
}

/**
 * 冲突解决：按模块优先级解决冲突。
 *
 * 策略：
 * - higher_priority_wins: 高优先级模块的参数值保留，低优先级模块的参数被覆盖
 * - warn_only: 仅标记冲突，不自动解决
 *
 * @param params 当前参数值
 * @param conflicts 检测到的冲突
 * @param priorities 模块权重映射 (categoryId → 0-100)
 * @param rules 冲突规则
 */
export function resolveConflicts(
  params: ParameterValues,
  conflicts: ConflictResult[],
  priorities: Record<string, number>,
  rules: ConflictRule[] = conflictRules
): { values: ParameterValues; results: ConflictResult[] } {
  const resolvedValues = { ...params };
  const resolvedResults: ConflictResult[] = [];

  for (const conflict of conflicts) {
    const rule = rules.find((r) => r.id === conflict.ruleId);
    if (!rule) {
      resolvedResults.push(conflict);
      continue;
    }

    if (rule.strategy === "warn_only") {
      // 仅警告，不解决
      resolvedResults.push(conflict);
      continue;
    }

    // 确定哪个模块优先级更高
    const [moduleA, moduleB] = rule.modules;
    const priorityA = priorities[moduleA] ?? 50;
    const priorityB = priorities[moduleB] ?? 50;

    // 确定胜出和被覆盖的模块
    let winningModule: string;
    let losingModule: string;
    let overrideParam: string;
    let overrideValue: unknown;

    if (rule.override) {
      // 规则指定了覆盖目标
      const overrideSideIsA = rule.override.side === "A";
      // 如果 A 侧优先级更高，但 override 要覆盖 A 侧 → 不合理，此时 B 侧胜出
      // 如果 B 侧优先级更高，但 override 要覆盖 B 侧 → 不合理，此时 A 侧胜出
      // 实际逻辑：override.side 是被覆盖的一侧，另一侧胜出
      if (overrideSideIsA) {
        // A 侧被覆盖 → B 侧胜出
        winningModule = moduleB;
        losingModule = moduleA;
      } else {
        // B 侧被覆盖 → A 侧胜出
        winningModule = moduleA;
        losingModule = moduleB;
      }
      overrideParam = rule.override.parameterId;
      overrideValue = rule.override.value;
    } else {
      // 没有指定 override，高优先级模块胜出
      if (priorityA >= priorityB) {
        winningModule = moduleA;
        losingModule = moduleB;
      } else {
        winningModule = moduleB;
        losingModule = moduleA;
      }
      // 没有 override 配置，仅标记
      resolvedResults.push({
        ...conflict,
        resolved: true,
        resolution: {
          winningModule: getModuleName(winningModule),
          losingModule: getModuleName(losingModule),
          overriddenParameter: "(none)",
          originalValue: null,
          newValue: null,
        },
      });
      continue;
    }

    // 应用覆盖
    const originalValue = resolvedValues[overrideParam];
    resolvedValues[overrideParam] = overrideValue;

    const resolution: ConflictResolution = {
      winningModule: getModuleName(winningModule),
      losingModule: getModuleName(losingModule),
      overriddenParameter: overrideParam,
      originalValue,
      newValue: overrideValue,
    };

    resolvedResults.push({
      ...conflict,
      resolved: true,
      resolution,
    });
  }

  return { values: resolvedValues, results: resolvedResults };
}

/**
 * 执行完整冲突检测 + 解决流水线。
 */
export function runConflictPipeline(
  params: ParameterValues,
  enabled: Record<string, boolean>,
  priorities: Record<string, number>,
  rules?: ConflictRule[]
): {
  resolvedValues: ParameterValues;
  conflictResults: ConflictResult[];
} {
  const conflicts = detectConflicts(params, enabled, rules);
  const { values, results } = resolveConflicts(params, conflicts, priorities, rules);
  return { resolvedValues: values, conflictResults: results };
}
