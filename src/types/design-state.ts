/**
 * DesignState 类型定义
 * 对应 ARCHITECTURE.md 第 28-29 节
 *
 * DesignState 是整个系统唯一的设计状态来源（Source of Truth）。
 * 所有 UI、Preview、Validation、Specification、Export 都应来自 DesignState。
 */

import type { ParameterValues } from "./parameter";

/** 产品信息 */
export interface ProductState {
  /** 产品名称 */
  name: string;
  /** 产品类目（如 perfume / skincare / electronics） */
  category: string;
  /** 产品子品类（如 cosmetics-lipstick / cup-mug），用于画面感映射 */
  subcategory?: string;
  /** 产品数量 */
  count: number;
  /** 产品标识保持策略 */
  identityPreservation: "strict" | "loose" | "none";
  /** 是否允许产品形变 */
  deformationAllowed: boolean;
  /** 产品图片资源标识（localStorage / IndexedDB 中的引用） */
  assetRef?: string;
}

/** Canvas 画布状态 */
export interface CanvasState {
  aspectRatio: string;
  orientation: "landscape" | "portrait" | "square";
  resolution?: string;
  crop?: string;
  safeArea?: boolean;
}

export interface CompositionState {
  productScale: number;
  productPosition: string;
  productOrientation?: string;
  negativeSpace: number;
  symmetry: number;
  visualWeight: string;
  layout: string;
  balance: string;
}

export interface CameraState {
  cameraAngle: string;
  perspective: string;
  focalLength: number;
  depthOfField: number;
  focus: string;
  cameraDistance: string;
}

export interface LightingState {
  direction: string;
  sourceSize: string;
  softness: number;
  intensity: number;
  contrast: number;
  shadow: string;
  highlight: string;
  rimLight: boolean;
  ambientLight: number;
}

export interface EnvironmentState {
  background: string;
  surface: string;
  environmentType: string;
  environmentDepth: string;
  atmosphere: string;
}

export interface PropsState {
  propDensity: number;
  propType: string[];
  propSize: string;
  propPosition: string;
  propComplexity: string;
}

export interface ColorState {
  dominantColor: string;
  secondaryColor?: string;
  accentColor?: string;
  saturation: number;
  brightness: number;
  contrast: number;
  warmth: number;
  colorHarmony: string;
  colorCount: string;
}

export interface MaterialState {
  roughness: number;
  glossiness: number;
  reflection: number;
  transparency: number;
  metallic: number;
  texture: string;
}

/** 模特状态（可量化） */
export interface ModelState {
  count: string;
  faceVisibility: string;
  scale: number;
  interactionDistance: string;
  interactionStrength: number;
  poseType: string;
}

/** 文字版式状态（可量化） */
export interface TextLayoutState {
  regionCount: string;
  mainPosition: string;
  coverage: number;
  logoSize: number;
  tagCount: string;
  productDistance: number;
  safeMargin: number;
}

/**
 * DesignState
 *
 * 注意：DesignState 既保存结构化分块状态，也保存扁平的 parameters，
 * 以便 Semantic Engine / Constraint Engine / Specification Compiler 统一消费。
 *
 * - `parameters` 是 Source of Truth 的扁平视图（parameterId -> value）
 * - 各分块字段是结构化视图，由 store 在写回时同步
 *
 * 这样既保留类型安全，又支持数据驱动的参数扩展。
 */
export interface DesignState {
  projectId: string;
  product: ProductState;
  canvas: CanvasState;
  composition: CompositionState;
  camera: CameraState;
  lighting: LightingState;
  environment: EnvironmentState;
  props: PropsState;
  color: ColorState;
  material: MaterialState;
  model: ModelState;
  textLayout: TextLayoutState;
  /** 扁平参数视图：parameterId -> value */
  parameters: ParameterValues;
}

/** 顶层视觉优先级，用于 Specification PROJECT 段 */
export type VisualPriority = "product-first" | "atmosphere-first" | "composition-first" | "balanced";

/** 项目级元信息（不参与 Specification 编译，仅用于 UI/导出） */
export interface DesignMeta {
  visualPriority: VisualPriority;
  targetModel: string;
  customNotes?: string;
}
