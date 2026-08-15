/**
 * Semantic Engine
 * 对应 ARCHITECTURE.md 第 30-32 节
 *
 * 职责：高层视觉概念 → 底层参数变化
 *
 * 例如用户设置 style.luxury = 0.85，系统根据规则推导出：
 *   style.minimalism += 0.15
 *   color.saturation -= 0.15
 *   props.density -= 0.20
 *   composition.negativeSpace += 0.20
 *   lighting.softness += 0.10
 *
 * 设计原则：
 * - 纯 TS，可独立测试
 * - 规则数据驱动，支持 register / unregister 扩展
 * - 不修改原始 DesignState，返回推导后的新 parameters
 *   （是否落回 DesignState 由 store 决定，保持单向数据流）
 */

import type {
  SemanticRule,
  SemanticEffect,
  ParameterValues,
} from "@/types";
import { parameterRegistry } from "@/engine/parameter-engine";

class SemanticRuleRegistry {
  private rules = new Map<string, SemanticRule>();

  register(rule: SemanticRule): void {
    this.rules.set(rule.id, rule);
  }

  registerMany(rules: SemanticRule[]): void {
    for (const r of rules) this.register(r);
  }

  unregister(id: string): void {
    this.rules.delete(id);
  }

  clear(): void {
    this.rules.clear();
  }

  get(id: string): SemanticRule | undefined {
    return this.rules.get(id);
  }

  getAll(): SemanticRule[] {
    return Array.from(this.rules.values()).sort(
      (a, b) => (b.priority ?? 0) - (a.priority ?? 0)
    );
  }

  /** 获取所有以某参数为源的规则（便于增量推导） */
  getBySource(parameterId: string): SemanticRule[] {
    return this.getAll().filter((r) => r.sourceParameter === parameterId);
  }
}

export const semanticRuleRegistry = new SemanticRuleRegistry();

/**
 * 应用单个 effect 到目标参数。
 * 仅对 number 类型参数生效；非 number 目标会被跳过（保守策略）。
 */
function applyEffect(
  values: ParameterValues,
  effect: SemanticEffect
): void {
  const def = parameterRegistry.get(effect.targetParameter);
  if (!def) return;

  // 仅对数值类参数（range，或 enum-with-numericValue 由具体规则处理）执行
  // 对于 enum/boolean 等非数值参数，语义规则应使用 "set" 操作
  const current = values[effect.targetParameter];

  switch (effect.operator) {
    case "set":
      values[effect.targetParameter] = effect.value;
      break;
    case "add": {
      if (typeof current === "number" && typeof effect.value === "number") {
        let next = current + effect.value;
        if (def.type === "range") {
          if (def.min !== undefined) next = Math.max(def.min, next);
          if (def.max !== undefined) next = Math.min(def.max, next);
        }
        values[effect.targetParameter] = next;
      }
      break;
    }
    case "mul": {
      if (typeof current === "number" && typeof effect.value === "number") {
        let next = current * effect.value;
        if (def.type === "range") {
          if (def.min !== undefined) next = Math.max(def.min, next);
          if (def.max !== undefined) next = Math.min(def.max, next);
        }
        values[effect.targetParameter] = next;
      }
      break;
    }
    case "clamp-min": {
      if (typeof current === "number" && typeof effect.value === "number") {
        values[effect.targetParameter] = Math.max(effect.value, current);
      }
      break;
    }
    case "clamp-max": {
      if (typeof current === "number" && typeof effect.value === "number") {
        values[effect.targetParameter] = Math.min(effect.value, current);
      }
      break;
    }
    default:
      break;
  }
}

/**
 * 判断源参数当前值是否落在规则的触发区间内。
 */
function isRuleTriggered(rule: SemanticRule, sourceValue: unknown): boolean {
  if (typeof sourceValue !== "number") {
    // 非数值源参数：只要规则没有 sourceRange，且源参数不为 undefined 即触发
    return sourceValue !== undefined && !rule.sourceRange;
  }
  if (!rule.sourceRange) return true;
  const { min, max } = rule.sourceRange;
  return sourceValue >= min && sourceValue <= max;
}

/**
 * 解析全部语义规则，生成一份推导后的 parameters 副本。
 *
 * 注意：本函数不修改输入 values，返回新对象。
 * 推导强度系数 strength 允许 UI 做"概念强度"滑块缩放（0~1）。
 */
export function resolveSemantic(
  values: ParameterValues,
  options?: { strength?: number }
): ParameterValues {
  const strength = options?.strength ?? 1;
  const result: ParameterValues = { ...values };

  for (const rule of semanticRuleRegistry.getAll()) {
    const sourceValue = result[rule.sourceParameter];
    if (!isRuleTriggered(rule, sourceValue)) continue;

    for (const effect of rule.effects) {
      // 根据 strength 缩放 add / clamp 等数值效果（仅对数值 value 生效）
      const scaled: SemanticEffect = {
        ...effect,
        value:
          typeof effect.value === "number" &&
          (effect.operator === "add" ||
            effect.operator === "clamp-min" ||
            effect.operator === "clamp-max")
            ? effect.value * strength
            : effect.value,
      };
      applyEffect(result, scaled);
    }
  }

  return result;
}

/**
 * 增量解析：仅针对某个源参数变化时，重新推导其影响的底层参数。
 * 返回 { values, changedKeys }，便于 UI 精准更新与可追溯。
 */
export function resolveSemanticForSource(
  values: ParameterValues,
  sourceParameterId: string,
  options?: { strength?: number }
): { values: ParameterValues; changedKeys: string[] } {
  const strength = options?.strength ?? 1;
  const result: ParameterValues = { ...values };
  const changedKeys = new Set<string>();
  const sourceValue = result[sourceParameterId];

  for (const rule of semanticRuleRegistry.getBySource(sourceParameterId)) {
    if (!isRuleTriggered(rule, sourceValue)) continue;
    for (const effect of rule.effects) {
      const before = result[effect.targetParameter];
      const scaled: SemanticEffect = {
        ...effect,
        value:
          typeof effect.value === "number" &&
          (effect.operator === "add" ||
            effect.operator === "clamp-min" ||
            effect.operator === "clamp-max")
            ? effect.value * strength
            : effect.value,
      };
      applyEffect(result, scaled);
      if (result[effect.targetParameter] !== before) {
        changedKeys.add(effect.targetParameter);
      }
    }
  }

  return { values: result, changedKeys: Array.from(changedKeys) };
}
