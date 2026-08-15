/**
 * 画面感映射注册中心
 *
 * 将所有参数的画面感映射函数注册到统一的 Map 中。
 * formatVisual 通过 parameterId 查找对应映射。
 *
 * 维护说明：
 * - 新增参数时，在对应模块文件中添加 VisualPhraseFn，并在此注册
 * - 新增产品子品类时，在 model.ts 的 HIGH_INTERACTION_ACTIONS / HOLDING_ACTIONS 中追加
 */

import type { VisualPhraseFn, VisualMappingContext } from "./types";

import {
  canvasAspectRatioVisual,
  canvasOrientationVisual,
  canvasResolutionVisual,
  canvasCropVisual,
  canvasSafeAreaVisual,
  compositionProductScaleVisual,
  compositionProductPositionVisual,
  compositionProductOrientationVisual,
  compositionNegativeSpaceVisual,
  compositionSymmetryVisual,
  compositionVisualWeightVisual,
  compositionLayoutVisual,
  compositionBalanceVisual,
  cameraAngleVisual,
  cameraPerspectiveVisual,
  cameraFocalLengthVisual,
  cameraDepthOfFieldVisual,
  cameraFocusVisual,
  cameraDistanceVisual,
  lightingDirectionVisual,
  lightingSourceSizeVisual,
  lightingSoftnessVisual,
  lightingIntensityVisual,
  lightingContrastVisual,
  lightingShadowVisual,
  lightingHighlightVisual,
  lightingRimLightVisual,
  lightingAmbientLightVisual,
  environmentBackgroundVisual,
  environmentSurfaceVisual,
  environmentTypeVisual,
  environmentDepthVisual,
  environmentAtmosphereVisual,
  propsDensityVisual,
  propsTypeVisual,
  propsSizeVisual,
  propsPositionVisual,
  propsComplexityVisual,
  colorDominantVisual,
  colorSecondaryVisual,
  colorAccentVisual,
  colorSaturationVisual,
  colorBrightnessVisual,
  colorContrastVisual,
  colorWarmthVisual,
  colorHarmonyVisual,
  colorCountVisual,
  materialRoughnessVisual,
  materialGlossinessVisual,
  materialReflectionVisual,
  materialTransparencyVisual,
  materialMetallicVisual,
  materialTextureVisual,
} from "./generic";
import {
  modelCountVisual,
  modelFaceVisibilityVisual,
  modelScaleVisual,
  modelInteractionDistanceVisual,
  modelInteractionStrengthVisual,
  modelPoseTypeVisual,
} from "./model";
import {
  textLayoutRegionCountVisual,
  textLayoutMainPositionVisual,
  textLayoutCoverageVisual,
  textLayoutLogoSizeVisual,
  textLayoutTagCountVisual,
  textLayoutProductDistanceVisual,
  textLayoutSafeMarginVisual,
} from "./text-layout";

/** 参数 ID → 画面感映射函数 的注册表 */
const visualPhraseRegistry = new Map<string, VisualPhraseFn>();

/** 注册画面感映射 */
export function registerVisualPhrase(parameterId: string, fn: VisualPhraseFn): void {
  visualPhraseRegistry.set(parameterId, fn);
}

/** 获取画面感映射 */
export function getVisualPhrase(parameterId: string): VisualPhraseFn | undefined {
  return visualPhraseRegistry.get(parameterId);
}

// ========== 批量注册 ==========

// Canvas
registerVisualPhrase("canvas.aspectRatio", canvasAspectRatioVisual);
registerVisualPhrase("canvas.orientation", canvasOrientationVisual);
registerVisualPhrase("canvas.resolution", canvasResolutionVisual);
registerVisualPhrase("canvas.crop", canvasCropVisual);
registerVisualPhrase("canvas.safeArea", canvasSafeAreaVisual);

// Composition
registerVisualPhrase("composition.productScale", compositionProductScaleVisual);
registerVisualPhrase("composition.productPosition", compositionProductPositionVisual);
registerVisualPhrase("composition.productOrientation", compositionProductOrientationVisual);
registerVisualPhrase("composition.negativeSpace", compositionNegativeSpaceVisual);
registerVisualPhrase("composition.symmetry", compositionSymmetryVisual);
registerVisualPhrase("composition.visualWeight", compositionVisualWeightVisual);
registerVisualPhrase("composition.layout", compositionLayoutVisual);
registerVisualPhrase("composition.balance", compositionBalanceVisual);

// Camera
registerVisualPhrase("camera.angle", cameraAngleVisual);
registerVisualPhrase("camera.perspective", cameraPerspectiveVisual);
registerVisualPhrase("camera.focalLength", cameraFocalLengthVisual);
registerVisualPhrase("camera.depthOfField", cameraDepthOfFieldVisual);
registerVisualPhrase("camera.focus", cameraFocusVisual);
registerVisualPhrase("camera.distance", cameraDistanceVisual);

// Lighting
registerVisualPhrase("lighting.direction", lightingDirectionVisual);
registerVisualPhrase("lighting.sourceSize", lightingSourceSizeVisual);
registerVisualPhrase("lighting.softness", lightingSoftnessVisual);
registerVisualPhrase("lighting.intensity", lightingIntensityVisual);
registerVisualPhrase("lighting.contrast", lightingContrastVisual);
registerVisualPhrase("lighting.shadow", lightingShadowVisual);
registerVisualPhrase("lighting.highlight", lightingHighlightVisual);
registerVisualPhrase("lighting.rimLight", lightingRimLightVisual);
registerVisualPhrase("lighting.ambientLight", lightingAmbientLightVisual);

// Environment
registerVisualPhrase("environment.background", environmentBackgroundVisual);
registerVisualPhrase("environment.surface", environmentSurfaceVisual);
registerVisualPhrase("environment.environmentType", environmentTypeVisual);
registerVisualPhrase("environment.environmentDepth", environmentDepthVisual);
registerVisualPhrase("environment.atmosphere", environmentAtmosphereVisual);

// Props
registerVisualPhrase("props.propDensity", propsDensityVisual);
registerVisualPhrase("props.propType", propsTypeVisual);
registerVisualPhrase("props.propSize", propsSizeVisual);
registerVisualPhrase("props.propPosition", propsPositionVisual);
registerVisualPhrase("props.propComplexity", propsComplexityVisual);

// Color
registerVisualPhrase("color.dominantColor", colorDominantVisual);
registerVisualPhrase("color.secondaryColor", colorSecondaryVisual);
registerVisualPhrase("color.accentColor", colorAccentVisual);
registerVisualPhrase("color.saturation", colorSaturationVisual);
registerVisualPhrase("color.brightness", colorBrightnessVisual);
registerVisualPhrase("color.contrast", colorContrastVisual);
registerVisualPhrase("color.warmth", colorWarmthVisual);
registerVisualPhrase("color.colorHarmony", colorHarmonyVisual);
registerVisualPhrase("color.colorCount", colorCountVisual);

// Material
registerVisualPhrase("material.roughness", materialRoughnessVisual);
registerVisualPhrase("material.glossiness", materialGlossinessVisual);
registerVisualPhrase("material.reflection", materialReflectionVisual);
registerVisualPhrase("material.transparency", materialTransparencyVisual);
registerVisualPhrase("material.metallic", materialMetallicVisual);
registerVisualPhrase("material.texture", materialTextureVisual);

// Model（品类感知）
registerVisualPhrase("model.count", modelCountVisual);
registerVisualPhrase("model.faceVisibility", modelFaceVisibilityVisual);
registerVisualPhrase("model.scale", modelScaleVisual);
registerVisualPhrase("model.interactionDistance", modelInteractionDistanceVisual);
registerVisualPhrase("model.interactionStrength", modelInteractionStrengthVisual);
registerVisualPhrase("model.poseType", modelPoseTypeVisual);

// Text Layout
registerVisualPhrase("textLayout.regionCount", textLayoutRegionCountVisual);
registerVisualPhrase("textLayout.mainPosition", textLayoutMainPositionVisual);
registerVisualPhrase("textLayout.coverage", textLayoutCoverageVisual);
registerVisualPhrase("textLayout.logoSize", textLayoutLogoSizeVisual);
registerVisualPhrase("textLayout.tagCount", textLayoutTagCountVisual);
registerVisualPhrase("textLayout.productDistance", textLayoutProductDistanceVisual);
registerVisualPhrase("textLayout.safeMargin", textLayoutSafeMarginVisual);

/**
 * 格式化参数值为画面感短语。
 * 若该参数无注册映射，返回空字符串（跳过）。
 */
export function formatVisual(
  value: unknown,
  parameterId: string,
  ctx: VisualMappingContext = {}
): string {
  const fn = getVisualPhrase(parameterId);
  if (!fn) return "";
  return fn(value, ctx);
}
