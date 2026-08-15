/**
 * Conflict Engine 类型定义
 *
 * 模块级冲突检测与解决系统。
 * Priority 属于 Module，不属于 Parameter。
 */

/** 条件操作符 */
export type ConflictOperator =
  | "eq"     // 等于
  | "ne"     // 不等于
  | "in"     // 属于集合
  | "not_in" // 不属于集合
  | "gt"     // 大于
  | "lt"     // 小于
  | "gte"    // 大于等于
  | "lte";   // 小于等于

/** 冲突条件：检查某个参数的值是否满足特定条件 */
export interface ConflictCondition {
  /** 参数 ID */
  parameterId: string;
  /** 比较操作符 */
  operator: ConflictOperator;
  /** 比较值 */
  value: unknown;
}

/** 冲突解决策略 */
export type ResolutionStrategy =
  | "higher_priority_wins"  // 高优先级模块胜出，覆盖低优先级模块的参数
  | "lower_priority_wins"   // 低优先级模块胜出（罕见）
  | "warn_only";            // 仅警告，不自动解决

/** 冲突规则 */
export interface ConflictRule {
  /** 规则 ID */
  id: string;
  /** 规则名称 */
  name: string;
  /** 冲突描述 */
  description: string;
  /** 涉及的模块（分类 ID） */
  modules: [string, string];
  /** 触发条件：A 侧条件全部满足 AND B 侧条件全部满足时触发 */
  conditionsA: ConflictCondition[];
  conditionsB: ConflictCondition[];
  /** 解决策略 */
  strategy: ResolutionStrategy;
  /** 覆盖目标：被覆盖的参数及其新值 */
  override?: {
    /** 被覆盖参数所属的模块侧："A" 或 "B" */
    side: "A" | "B";
    /** 被覆盖的参数 ID */
    parameterId: string;
    /** 覆盖后的值 */
    value: unknown;
  };
  /** 严重程度 */
  severity: "warning" | "error";
}

/** 冲突解决结果 */
export interface ConflictResolution {
  /** 胜出模块（分类名） */
  winningModule: string;
  /** 被覆盖模块（分类名） */
  losingModule: string;
  /** 被覆盖的参数 ID */
  overriddenParameter: string;
  /** 原始值 */
  originalValue: unknown;
  /** 新值 */
  newValue: unknown;
}

/** 冲突检测结果 */
export interface ConflictResult {
  /** 触发的规则 ID */
  ruleId: string;
  /** 规则名称 */
  ruleName: string;
  /** 冲突描述 */
  description: string;
  /** 涉及的模块 */
  modules: string[];
  /** 严重程度 */
  severity: "warning" | "error";
  /** 是否已解决 */
  resolved: boolean;
  /** 解决详情 */
  resolution?: ConflictResolution;
}
