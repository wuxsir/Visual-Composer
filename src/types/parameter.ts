/**
 * Parameter 类型定义
 * 对应 ARCHITECTURE.md 第 13-15 节
 */

export type ParameterType =
  | "boolean"
  | "enum"
  | "range"
  | "color"
  | "multi-select"
  | "position";

/**
 * 参数 UI 分层
 * - beginner: 面向无设计经验的用户（高级感、简洁程度等）
 * - advanced: 面向有经验的用户（Composition、Camera 等）
 * - professional: 面向专业用户（Focal Length、Roughness 等）
 */
export type ParameterLayer = "beginner" | "advanced" | "professional";

export interface ParameterOption {
  /** 内部值，使用英文 */
  value: string | number;
  /** 用户可见的标签 */
  label: string;
  /** 该选项映射的数值（用于语义映射等） */
  numericValue?: number;
  description?: string;
}

export interface PromptMapping {
  /** Specification 中所属的 section 名称（如 LIGHTING） */
  section: string;
  /** Specification 中字段的展示名称（如 "Lighting softness"） */
  field: string;
  /**
   * 将参数值转换为 Specification 文本片段的函数标识。
   * 数据驱动场景下使用 formatter id，由 Specification Compiler 查找具体实现。
   */
  formatter?: string;
}

export interface ParameterDependency {
  /** 依赖的参数 ID */
  parameterId: string;
  /** 触发条件：当被依赖参数满足以下条件时，当前参数才可见/生效 */
  condition: ParameterCondition;
}

export interface ParameterCondition {
  operator: "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "in" | "not-in";
  value: unknown;
}

export interface ParameterConflict {
  /** 冲突的对方参数 ID */
  parameterId: string;
  /** 触发条件 */
  condition: ParameterCondition;
  /** 提示信息 */
  message: string;
}

export interface ParameterDefinition {
  /** 参数 ID，使用英文，遵循 category.field 规范，如 lighting.softness */
  id: string;
  /** 参数显示名称 */
  name: string;
  /** 一级分类，如 lighting / composition / camera */
  category: string;
  /** 参数类型 */
  type: ParameterType;
  /** 默认值 */
  defaultValue: unknown;
  /** enum / multi-select / position 类型的可选项 */
  options?: ParameterOption[];
  /** 描述（用于 UI 提示与文档） */
  description?: string;
  /** 单位 */
  unit?: string;
  /** range 类型最小值 */
  min?: number;
  /** range 类型最大值 */
  max?: number;
  /** range 类型步长 */
  step?: number;
  /** 语义标签，用于 Semantic Engine 匹配 */
  semanticTags?: string[];
  /** Specification 映射 */
  promptMapping?: PromptMapping;
  /** 依赖关系 */
  dependencies?: ParameterDependency[];
  /** 显式冲突（运行时由 Constraint Engine 处理） */
  conflicts?: ParameterConflict[];
  /** UI 分层 */
  layer?: ParameterLayer;
  /** UI 控件提示（不强制约束控件实现，但提供推荐控件类型） */
  uiHint?: "toggle" | "card" | "segmented" | "slider" | "color-picker" | "chips" | "2d-selector" | "scale-selector";
  /** 是否在 UI 中默认折叠 */
  defaultCollapsed?: boolean;
}

/** 参数状态：扁平化的参数 ID -> 值 映射 */
export type ParameterValues = Record<string, unknown>;

/** 参数校验结果 */
export interface ParameterValidationResult {
  parameterId: string;
  valid: boolean;
  message?: string;
}
