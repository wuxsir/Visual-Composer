import type { ParameterDefinition } from "@/types/parameter";
import { canvasParameters } from "./canvas";
import { compositionParameters } from "./composition";
import { cameraParameters } from "./camera";
import { lightingParameters } from "./lighting";
import { environmentParameters } from "./environment";
import { propsParameters } from "./props";
import { colorParameters } from "./color";
import { materialParameters } from "./material";
import { modelParameters } from "./model";
import { textLayoutParameters } from "./text-layout";

/**
 * 所有内置参数定义的聚合出口
 *
 * 模块分层：
 * - 基础视觉层：canvas / composition / camera / lighting / environment / props / color / material
 * - 商业语义层：model / text-layout
 */
export const builtinParameters: ParameterDefinition[] = [
  ...canvasParameters,
  ...compositionParameters,
  ...cameraParameters,
  ...lightingParameters,
  ...environmentParameters,
  ...propsParameters,
  ...colorParameters,
  ...materialParameters,
  ...modelParameters,
  ...textLayoutParameters,
];

export * from "./canvas";
export * from "./composition";
export * from "./camera";
export * from "./lighting";
export * from "./environment";
export * from "./props";
export * from "./color";
export * from "./material";
export * from "./model";
export * from "./text-layout";
