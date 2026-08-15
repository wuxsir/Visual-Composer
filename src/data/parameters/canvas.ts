import type { ParameterDefinition } from "@/types/parameter";

/**
 * Canvas 参数定义
 * 对应 ARCHITECTURE.md 第 18 节
 */
export const canvasParameters: ParameterDefinition[] = [
  {
    id: "canvas.aspectRatio",
    name: "画幅比例",
    category: "canvas",
    type: "enum",
    defaultValue: "1:1",
    layer: "beginner",
    uiHint: "segmented",
    options: [
      { value: "1:1", label: "1:1 方形" },
      { value: "4:5", label: "4:5 竖版" },
      { value: "3:4", label: "3:4 竖版" },
      { value: "9:16", label: "9:16 竖屏" },
      { value: "4:3", label: "4:3 横版" },
      { value: "16:9", label: "16:9 横屏" },
      { value: "3:2", label: "3:2 横版" },
    ],
    description: "画布的宽高比，决定整体构图框架。",
    promptMapping: { section: "CANVAS", field: "Aspect ratio" },
  },
  {
    id: "canvas.orientation",
    name: "画布方向",
    category: "canvas",
    type: "enum",
    defaultValue: "square",
    layer: "advanced",
    uiHint: "segmented",
    options: [
      { value: "landscape", label: "横版" },
      { value: "portrait", label: "竖版" },
      { value: "square", label: "方形" },
    ],
    description: "画布方向，通常由 aspectRatio 推导。",
    promptMapping: { section: "CANVAS", field: "Orientation" },
  },
  {
    id: "canvas.resolution",
    name: "分辨率",
    category: "canvas",
    type: "enum",
    defaultValue: "high",
    layer: "professional",
    uiHint: "segmented",
    options: [
      { value: "standard", label: "标准" },
      { value: "high", label: "高清" },
      { value: "ultra", label: "超高清" },
    ],
    description: "输出分辨率级别。",
    promptMapping: { section: "CANVAS", field: "Resolution" },
  },
  {
    id: "canvas.crop",
    name: "裁切策略",
    category: "canvas",
    type: "enum",
    defaultValue: "no-crop",
    layer: "advanced",
    uiHint: "segmented",
    options: [
      { value: "no-crop", label: "不裁切" },
      { value: "tight", label: "紧贴裁切" },
      { value: "artistic", label: "艺术裁切" },
    ],
    description: "是否允许对产品进行裁切。",
    promptMapping: { section: "CANVAS", field: "Crop" },
  },
  {
    id: "canvas.safeArea",
    name: "安全区域",
    category: "canvas",
    type: "boolean",
    defaultValue: true,
    layer: "professional",
    uiHint: "toggle",
    description: "保留安全区域，避免文字与产品重叠。",
    promptMapping: { section: "CANVAS", field: "Safe area" },
  },
];
