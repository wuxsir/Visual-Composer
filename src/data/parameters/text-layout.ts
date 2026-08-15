import type { ParameterDefinition } from "@/types/parameter";

/**
 * Text Layout 参数定义
 *
 * 文字版式模块：所有参数纯可量化。
 * 当 textLayout.regionCount = 0 时，其他参数通过 dependencies 自动隐藏。
 *
 * 注意：AI 不生成文字，本模块仅预留可量化的版式空间，
 * 供 Specification 描述给生成模型，让其在构图时为文字预留位置。
 */
export const textLayoutParameters: ParameterDefinition[] = [
  {
    id: "textLayout.regionCount",
    name: "文字区域数量",
    category: "text-layout",
    type: "enum",
    defaultValue: "0",
    layer: "beginner",
    uiHint: "segmented",
    options: [
      { value: "0", label: "无" },
      { value: "1", label: "1 块" },
      { value: "2", label: "2 块" },
      { value: "3+", label: "3+ 块" },
    ],
    description: "画面中需要预留的文字区域数量，0 表示纯视觉无文字。",
    promptMapping: { section: "TEXT_LAYOUT", field: "Region count" },
  },
  {
    id: "textLayout.mainPosition",
    name: "主标题位置",
    category: "text-layout",
    type: "position",
    defaultValue: "upper-left",
    layer: "advanced",
    uiHint: "2d-selector",
    options: [
      { value: "upper-left", label: "左上" },
      { value: "upper-center", label: "顶部居中" },
      { value: "upper-right", label: "右上" },
      { value: "middle-left", label: "左侧居中" },
      { value: "center", label: "正中" },
      { value: "middle-right", label: "右侧居中" },
      { value: "lower-left", label: "左下" },
      { value: "lower-center", label: "底部居中" },
      { value: "lower-right", label: "右下" },
    ],
    description: "主标题区域的九宫格位置。",
    promptMapping: { section: "TEXT_LAYOUT", field: "Main position" },
    dependencies: [
      {
        parameterId: "textLayout.regionCount",
        condition: { operator: "not-in", value: ["0"] },
      },
    ],
  },
  {
    id: "textLayout.coverage",
    name: "文字占比",
    category: "text-layout",
    type: "range",
    defaultValue: 0.1,
    min: 0,
    max: 1,
    step: 0.05,
    layer: "advanced",
    uiHint: "slider",
    description: "文字区域占画面比例，0=无文字，1=文字铺满。",
    promptMapping: { section: "TEXT_LAYOUT", field: "Coverage" },
    dependencies: [
      {
        parameterId: "textLayout.regionCount",
        condition: { operator: "not-in", value: ["0"] },
      },
    ],
  },
  {
    id: "textLayout.logoSize",
    name: "Logo 尺寸",
    category: "text-layout",
    type: "range",
    defaultValue: 0.1,
    min: 0,
    max: 1,
    step: 0.05,
    layer: "advanced",
    uiHint: "slider",
    description: "Logo 尺寸比例，0=无 Logo，1=大 Logo。",
    promptMapping: { section: "TEXT_LAYOUT", field: "Logo size" },
  },
  {
    id: "textLayout.tagCount",
    name: "卖点标签数",
    category: "text-layout",
    type: "enum",
    defaultValue: "0",
    layer: "advanced",
    uiHint: "segmented",
    options: [
      { value: "0", label: "无" },
      { value: "1", label: "1 个" },
      { value: "2", label: "2 个" },
      { value: "3", label: "3 个" },
      { value: "4+", label: "4+ 个" },
    ],
    description: "卖点标签数量。",
    promptMapping: { section: "TEXT_LAYOUT", field: "Tag count" },
  },
  {
    id: "textLayout.productDistance",
    name: "文字与产品距离",
    category: "text-layout",
    type: "range",
    defaultValue: 0.5,
    min: 0,
    max: 1,
    step: 0.05,
    layer: "advanced",
    uiHint: "slider",
    description: "文字与产品的距离，0=紧贴产品，1=远离产品。",
    promptMapping: { section: "TEXT_LAYOUT", field: "Product distance" },
    dependencies: [
      {
        parameterId: "textLayout.regionCount",
        condition: { operator: "not-in", value: ["0"] },
      },
    ],
  },
  {
    id: "textLayout.safeMargin",
    name: "安全区边距",
    category: "text-layout",
    type: "range",
    defaultValue: 0.05,
    min: 0,
    max: 0.2,
    step: 0.01,
    unit: "",
    layer: "professional",
    uiHint: "slider",
    description: "画面四周安全区边距比例，避免文字被裁切。",
    promptMapping: { section: "TEXT_LAYOUT", field: "Safe margin" },
    dependencies: [
      {
        parameterId: "textLayout.regionCount",
        condition: { operator: "not-in", value: ["0"] },
      },
    ],
  },
];
