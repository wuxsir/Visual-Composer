/**
 * DesignState 与扁平 ParameterValues 之间的转换工具。
 *
 * 设计说明：
 * - 扁平 parameters（parameterId -> value）是 Engine 与 store 的实际数据载体
 * - DesignState 的结构化字段（canvas / composition 等）用于类型安全访问与导出
 * - 二者通过 project / flatten 保持同步
 */

import type { DesignState, ParameterValues, ProductState, DesignMeta } from "@/types";
import { getDefaultParameterValues, normalizeValues } from "@/engine/parameter-engine";

/**
 * 将扁平 parameters 投影为结构化 DesignState 分块。
 * 仅填充已注册参数对应的字段。
 */
function projectParameters(parameters: ParameterValues): {
  canvas: DesignState["canvas"];
  composition: DesignState["composition"];
  camera: DesignState["camera"];
  lighting: DesignState["lighting"];
  environment: DesignState["environment"];
  props: DesignState["props"];
  color: DesignState["color"];
  material: DesignState["material"];
  model: DesignState["model"];
  textLayout: DesignState["textLayout"];
} {
  const p = parameters;
  return {
    canvas: {
      aspectRatio: String(p["canvas.aspectRatio"] ?? "1:1"),
      orientation: (p["canvas.orientation"] as DesignState["canvas"]["orientation"]) ?? "square",
      resolution: p["canvas.resolution"] as string | undefined,
      crop: p["canvas.crop"] as string | undefined,
      safeArea: p["canvas.safeArea"] as boolean | undefined,
    },
    composition: {
      productScale: Number(p["composition.productScale"] ?? 0.65),
      productPosition: String(p["composition.productPosition"] ?? "center"),
      productOrientation: p["composition.productOrientation"] as string | undefined,
      negativeSpace: Number(p["composition.negativeSpace"] ?? 0.6),
      symmetry: Number(p["composition.symmetry"] ?? 0.5),
      visualWeight: String(p["composition.visualWeight"] ?? "product-dominant"),
      layout: String(p["composition.layout"] ?? "low"),
      balance: String(p["composition.balance"] ?? "symmetric"),
    },
    camera: {
      cameraAngle: String(p["camera.angle"] ?? "eye-level"),
      perspective: String(p["camera.perspective"] ?? "natural"),
      focalLength: Number(p["camera.focalLength"] ?? 50),
      depthOfField: Number(p["camera.depthOfField"] ?? 0.4),
      focus: String(p["camera.focus"] ?? "product"),
      cameraDistance: String(p["camera.distance"] ?? "medium"),
    },
    lighting: {
      direction: String(p["lighting.direction"] ?? "upper-left"),
      sourceSize: String(p["lighting.sourceSize"] ?? "medium"),
      softness: Number(p["lighting.softness"] ?? 0.7),
      intensity: Number(p["lighting.intensity"] ?? 0.6),
      contrast: Number(p["lighting.contrast"] ?? 0.4),
      shadow: String(p["lighting.shadow"] ?? "soft"),
      highlight: String(p["lighting.highlight"] ?? "controlled"),
      rimLight: Boolean(p["lighting.rimLight"] ?? false),
      ambientLight: Number(p["lighting.ambientLight"] ?? 0.4),
    },
    environment: {
      background: String(p["environment.background"] ?? "warm-off-white"),
      surface: String(p["environment.surface"] ?? "matte-stone"),
      environmentType: String(p["environment.type"] ?? "studio"),
      environmentDepth: String(p["environment.depth"] ?? "shallow"),
      atmosphere: String(p["environment.atmosphere"] ?? "clean"),
    },
    props: {
      propDensity: Number(p["props.density"] ?? 0.2),
      propType: (p["props.type"] as string[]) ?? [],
      propSize: String(p["props.size"] ?? "small"),
      propPosition: String(p["props.position"] ?? "background"),
      propComplexity: String(p["props.complexity"] ?? "minimal"),
    },
    color: {
      dominantColor: String(p["color.dominant"] ?? "warm-neutral"),
      secondaryColor: p["color.secondary"] as string | undefined,
      accentColor: p["color.accent"] as string | undefined,
      saturation: Number(p["color.saturation"] ?? 0.4),
      brightness: Number(p["color.brightness"] ?? 0.6),
      contrast: Number(p["color.contrast"] ?? 0.4),
      warmth: Number(p["color.warmth"] ?? 0.5),
      colorHarmony: String(p["color.harmony"] ?? "analogous"),
      colorCount: String(p["color.count"] ?? "limited"),
    },
    material: {
      roughness: Number(p["material.roughness"] ?? 0.4),
      glossiness: Number(p["material.glossiness"] ?? 0.5),
      reflection: Number(p["material.reflection"] ?? 0.3),
      transparency: Number(p["material.transparency"] ?? 0),
      metallic: Number(p["material.metallic"] ?? 0.2),
      texture: String(p["material.texture"] ?? "smooth"),
    },
    model: {
      count: String(p["model.count"] ?? "0"),
      faceVisibility: String(p["model.faceVisibility"] ?? "hands-only"),
      scale: Number(p["model.scale"] ?? 0.3),
      interactionDistance: String(p["model.interactionDistance"] ?? "medium"),
      interactionStrength: Number(p["model.interactionStrength"] ?? 0.2),
      poseType: String(p["model.poseType"] ?? "static"),
    },
    textLayout: {
      regionCount: String(p["textLayout.regionCount"] ?? "0"),
      mainPosition: String(p["textLayout.mainPosition"] ?? "upper-left"),
      coverage: Number(p["textLayout.coverage"] ?? 0.1),
      logoSize: Number(p["textLayout.logoSize"] ?? 0.1),
      tagCount: String(p["textLayout.tagCount"] ?? "0"),
      productDistance: Number(p["textLayout.productDistance"] ?? 0.5),
      safeMargin: Number(p["textLayout.safeMargin"] ?? 0.05),
    },
  };
}

/**
 * 由扁平 parameters + product + meta 构建完整 DesignState。
 */
export function buildDesignState(
  parameters: ParameterValues,
  projectId: string,
  product: ProductState
): DesignState {
  const projected = projectParameters(parameters);
  return {
    projectId,
    product,
    ...projected,
    parameters,
  };
}

/**
 * 创建初始 DesignState（使用所有参数的默认值）。
 */
export function createInitialDesignState(
  projectId: string,
  product: ProductState
): DesignState {
  const parameters = getDefaultParameterValues();
  return buildDesignState(parameters, projectId, product);
}

/**
 * 从 DesignState 提取扁平 parameters。
 * 用于加载历史项目时还原 store 状态。
 */
export function flattenDesignState(state: DesignState): ParameterValues {
  // DesignState.parameters 已是扁平视图，直接返回（并 normalize 保证合法）
  return normalizeValues(state.parameters ?? {});
}

/** 默认产品状态 */
export function createDefaultProduct(): ProductState {
  return {
    name: "",
    category: "perfume",
    subcategory: "perfume-spray",
    count: 1,
    identityPreservation: "strict",
    deformationAllowed: false,
  };
}

/** 默认设计元信息 */
export function createDefaultMeta(): DesignMeta {
  return {
    visualPriority: "product-first",
    targetModel: "generic",
  };
}
