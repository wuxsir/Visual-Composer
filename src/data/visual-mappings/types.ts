/**
 * 画面感映射类型定义
 *
 * 核心思想：将量化参数值转译为 AI 生图模型能理解的具体画面描述。
 *
 * 映射分两类：
 * 1. 通用映射：不依赖产品子品类（如光影、相机、色彩参数）
 * 2. 品类感知映射：依赖产品子品类（如模特互动动作）
 */

/** 画面感映射上下文 */
export interface VisualMappingContext {
  /** 产品子品类 ID（如 "cosmetics-lipstick"） */
  productSubcategory?: string;
}

/**
 * 画面感映射函数：将参数值转译为画面感短语。
 *
 * @param value 参数值（0-1 / 枚举值 / boolean 等）
 * @param ctx 映射上下文（含产品子品类）
 * @returns 画面感短语（英文，如 "model gripping cup with both hands"）
 */
export type VisualPhraseFn = (
  value: unknown,
  ctx: VisualMappingContext
) => string;

/**
 * 画面感映射注册项
 */
export interface VisualMappingEntry {
  parameterId: string;
  mapping: VisualPhraseFn;
}
