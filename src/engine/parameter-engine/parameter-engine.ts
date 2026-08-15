/**
 * Parameter Engine
 * 对应 ARCHITECTURE.md 第 13、65、66 节
 *
 * 职责：
 * - 参数定义注册（数据驱动，支持运行时扩展）
 * - 参数默认值
 * - 参数类型 / 选项校验
 * - 参数状态读取与更新
 * - 参数依赖可见性解析
 *
 * 设计原则：
 * - 纯 TS，不依赖 React，可独立测试
 * - 通过 register / unregister 支持插件式扩展
 * - 不持有任何 UI 状态
 */

import type {
  ParameterDefinition,
  ParameterValues,
  ParameterValidationResult,
  ParameterCondition,
} from "@/types/parameter";

/**
 * 判断一个值是否满足 ParameterCondition。
 * 提取为独立纯函数，便于 Constraint Engine 复用。
 */
export function matchCondition(
  value: unknown,
  condition: ParameterCondition
): boolean {
  const { operator, value: target } = condition;
  switch (operator) {
    case "eq":
      return value === target;
    case "neq":
      return value !== target;
    case "gt":
      return typeof value === "number" && typeof target === "number" && value > target;
    case "gte":
      return typeof value === "number" && typeof target === "number" && value >= target;
    case "lt":
      return typeof value === "number" && typeof target === "number" && value < target;
    case "lte":
      return typeof value === "number" && typeof target === "number" && value <= target;
    case "in":
      return Array.isArray(target) && target.includes(value);
    case "not-in":
      return Array.isArray(target) && !target.includes(value);
    default:
      return false;
  }
}

/**
 * Parameter Registry
 *
 * 单例风格的参数定义注册中心。
 * 通过 registerParameter / registerParameters 扩展，
 * 通过 unregisterParameter 在测试或动态卸载时移除。
 */
class ParameterRegistry {
  private definitions = new Map<string, ParameterDefinition>();
  private categoryOrder: string[] = [];

  register(def: ParameterDefinition): void {
    if (this.definitions.has(def.id)) {
      // 允许覆盖，但保留警告（开发期发现重复注册）
      // eslint-disable-next-line no-console
      console.warn(`[ParameterEngine] Overwriting existing parameter: ${def.id}`);
    }
    this.definitions.set(def.id, def);
    if (!this.categoryOrder.includes(def.category)) {
      this.categoryOrder.push(def.category);
    }
  }

  registerMany(defs: ParameterDefinition[]): void {
    for (const def of defs) this.register(def);
  }

  unregister(id: string): void {
    this.definitions.delete(id);
  }

  clear(): void {
    this.definitions.clear();
    this.categoryOrder = [];
  }

  get(id: string): ParameterDefinition | undefined {
    return this.definitions.get(id);
  }

  has(id: string): boolean {
    return this.definitions.has(id);
  }

  getAll(): ParameterDefinition[] {
    return Array.from(this.definitions.values());
  }

  getByCategory(category: string): ParameterDefinition[] {
    return this.getAll().filter((d) => d.category === category);
  }

  getCategories(): string[] {
    return [...this.categoryOrder];
  }

  /** 按 category + layer 组织，便于 UI 渲染 */
  groupByCategory(): Record<string, ParameterDefinition[]> {
    const grouped: Record<string, ParameterDefinition[]> = {};
    for (const cat of this.categoryOrder) {
      grouped[cat] = this.getByCategory(cat);
    }
    return grouped;
  }
}

export const parameterRegistry = new ParameterRegistry();

/**
 * 默认值生成：从所有已注册参数中收集 defaultValue，得到完整的初始 ParameterValues。
 */
export function getDefaultParameterValues(): ParameterValues {
  const values: ParameterValues = {};
  for (const def of parameterRegistry.getAll()) {
    values[def.id] = def.defaultValue;
  }
  return values;
}

/**
 * 单参数校验。
 * 仅做类型 / 范围 / 选项层面的硬校验，业务规则由 Constraint Engine 处理。
 */
export function validateParameter(
  def: ParameterDefinition,
  value: unknown
): ParameterValidationResult {
  const { id, type, min, max, options } = def;

  switch (type) {
    case "boolean":
      if (typeof value !== "boolean") {
        return { parameterId: id, valid: false, message: `${id} expect boolean` };
      }
      break;
    case "range": {
      if (typeof value !== "number") {
        return { parameterId: id, valid: false, message: `${id} expect number` };
      }
      if (min !== undefined && value < min) {
        return { parameterId: id, valid: false, message: `${id} below min ${min}` };
      }
      if (max !== undefined && value > max) {
        return { parameterId: id, valid: false, message: `${id} above max ${max}` };
      }
      break;
    }
    case "enum":
    case "position": {
      if (options && !options.some((o) => o.value === value)) {
        return { parameterId: id, valid: false, message: `${id} invalid option` };
      }
      break;
    }
    case "multi-select": {
      if (!Array.isArray(value)) {
        return { parameterId: id, valid: false, message: `${id} expect array` };
      }
      if (options) {
        const validValues = new Set(options.map((o) => o.value));
        for (const v of value) {
          if (!validValues.has(v)) {
            return { parameterId: id, valid: false, message: `${id} invalid option ${String(v)}` };
          }
        }
      }
      break;
    }
    case "color": {
      if (typeof value !== "string") {
        return { parameterId: id, valid: false, message: `${id} expect color string` };
      }
      break;
    }
    default:
      break;
  }

  return { parameterId: id, valid: true };
}

/** 批量校验 */
export function validateAll(values: ParameterValues): ParameterValidationResult[] {
  const results: ParameterValidationResult[] = [];
  for (const def of parameterRegistry.getAll()) {
    const v = values[def.id];
    if (v === undefined) continue;
    const r = validateParameter(def, v);
    if (!r.valid) results.push(r);
  }
  return results;
}

/**
 * 解析参数可见性：根据依赖关系判断某个参数当前是否应展示。
 * 没有依赖的参数永远可见。
 */
export function isParameterVisible(
  def: ParameterDefinition,
  values: ParameterValues
): boolean {
  if (!def.dependencies || def.dependencies.length === 0) return true;
  // 所有依赖必须同时满足
  return def.dependencies.every((dep) => {
    const v = values[dep.parameterId];
    return matchCondition(v, dep.condition);
  });
}

/**
 * 标准化单个值：将任意输入规整为合法值。
 * 主要用于：从外部导入 / 历史版本迁移 / 用户输入清洗。
 */
export function normalizeValue(def: ParameterDefinition, value: unknown): unknown {
  if (value === undefined || value === null) return def.defaultValue;

  switch (def.type) {
    case "range": {
      let n = typeof value === "number" ? value : Number(value);
      if (!Number.isFinite(n)) n = def.defaultValue as number;
      if (def.min !== undefined && n < def.min) n = def.min;
      if (def.max !== undefined && n > def.max) n = def.max;
      return n;
    }
    case "boolean":
      return Boolean(value);
    case "enum":
    case "position":
      if (def.options && !def.options.some((o) => o.value === value)) {
        return def.defaultValue;
      }
      return value;
    case "multi-select":
      if (!Array.isArray(value)) return def.defaultValue;
      if (def.options) {
        const valid = new Set(def.options.map((o) => o.value));
        return value.filter((v) => valid.has(v));
      }
      return value;
    case "color":
      return typeof value === "string" ? value : def.defaultValue;
    default:
      return value;
  }
}

/**
 * 批量标准化：保证一份 ParameterValues 全部合法。
 */
export function normalizeValues(values: Partial<ParameterValues>): ParameterValues {
  const result: ParameterValues = getDefaultParameterValues();
  for (const def of parameterRegistry.getAll()) {
    if (values[def.id] !== undefined) {
      result[def.id] = normalizeValue(def, values[def.id]);
    }
  }
  return result;
}
