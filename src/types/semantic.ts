/**
 * Semantic Rule 类型定义
 * 对应 ARCHITECTURE.md 第 30-32 节
 *
 * Semantic Engine 负责：高层视觉概念 → 底层参数变化
 * 例如：高级感 = 0.85 → style.luxury += 0.85, color.saturation -= 0.15 等
 */

export type SemanticEffectOperator =
  | "set" // 直接赋值
  | "add" // 增量
  | "mul" // 乘以系数
  | "clamp-min" // 抬高下限
  | "clamp-max"; // 压低上限

export interface SemanticEffect {
  /** 目标参数 ID，如 style.luxury */
  targetParameter: string;
  /** 操作类型 */
  operator: SemanticEffectOperator;
  /** 操作数：数值用于 add/mul/clamp；字符串/数组用于 set */
  value: number | string | string[];
}

export interface SemanticRule {
  id: string;
  /** 源参数 ID（通常是 beginner layer 的高层概念，如 style.luxury） */
  sourceParameter: string;
  /** 源参数触发区间（可选，缺省表示任意值都触发，按 value 线性映射） */
  sourceRange?: {
    min: number;
    max: number;
  };
  /** 生效效果集合 */
  effects: SemanticEffect[];
  /** 优先级，数字越大越先执行 */
  priority?: number;
  description?: string;
}
