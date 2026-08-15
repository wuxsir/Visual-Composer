import type { ParameterDefinition } from "@/types/parameter";

/**
 * Model 参数定义
 *
 * 模特模块：所有参数纯可量化。
 * 当 model.count = 0 时，其他参数通过 dependencies 自动隐藏。
 */
export const modelParameters: ParameterDefinition[] = [
  {
    id: "model.count",
    name: "模特数量",
    category: "model",
    type: "enum",
    defaultValue: "0",
    layer: "beginner",
    uiHint: "segmented",
    options: [
      { value: "0", label: "无" },
      { value: "1", label: "1 人" },
      { value: "2", label: "2 人" },
      { value: "group", label: "群组" },
    ],
    description: "画面中模特的数量，0 表示无模特（纯产品图）。",
    promptMapping: { section: "MODEL", field: "Count" },
  },
  {
    id: "model.faceVisibility",
    name: "露脸程度",
    category: "model",
    type: "enum",
    defaultValue: "hands-only",
    layer: "advanced",
    uiHint: "segmented",
    options: [
      { value: "full", label: "全脸" },
      { value: "half", label: "半脸" },
      { value: "side", label: "侧脸" },
      { value: "hands-only", label: "仅手部" },
      { value: "body-only", label: "仅身躯" },
    ],
    description: "模特露脸程度，影响隐私感与产品聚焦。",
    promptMapping: { section: "MODEL", field: "Face visibility" },
    dependencies: [
      {
        parameterId: "model.count",
        condition: { operator: "not-in", value: ["0"] },
      },
    ],
  },
  {
    id: "model.scale",
    name: "模特占比",
    category: "model",
    type: "range",
    defaultValue: 0.3,
    min: 0,
    max: 1,
    step: 0.05,
    layer: "advanced",
    uiHint: "slider",
    description: "模特相对画面的视觉占比，0=极小，1=铺满。",
    promptMapping: { section: "MODEL", field: "Scale" },
    dependencies: [
      {
        parameterId: "model.count",
        condition: { operator: "not-in", value: ["0"] },
      },
    ],
  },
  {
    id: "model.interactionDistance",
    name: "互动距离",
    category: "model",
    type: "enum",
    defaultValue: "medium",
    layer: "advanced",
    uiHint: "segmented",
    options: [
      { value: "touching", label: "贴合" },
      { value: "close", label: "近距" },
      { value: "medium", label: "中距" },
      { value: "far", label: "远距" },
    ],
    description: "模特与产品的互动距离。",
    promptMapping: { section: "MODEL", field: "Interaction distance" },
    dependencies: [
      {
        parameterId: "model.count",
        condition: { operator: "not-in", value: ["0"] },
      },
    ],
  },
  {
    id: "model.interactionStrength",
    name: "互动强度",
    category: "model",
    type: "range",
    defaultValue: 0.2,
    min: 0,
    max: 1,
    step: 0.05,
    layer: "advanced",
    uiHint: "slider",
    description: "模特与产品的互动强度，0=独立存在，1=强互动使用。",
    promptMapping: { section: "MODEL", field: "Interaction strength" },
    dependencies: [
      {
        parameterId: "model.count",
        condition: { operator: "not-in", value: ["0"] },
      },
    ],
  },
  {
    id: "model.poseType",
    name: "姿态类型",
    category: "model",
    type: "enum",
    defaultValue: "static",
    layer: "advanced",
    uiHint: "segmented",
    options: [
      { value: "static", label: "静态站姿" },
      { value: "dynamic", label: "动态" },
      { value: "action", label: "动作" },
      { value: "seated", label: "坐姿" },
    ],
    description: "模特姿态类型。",
    promptMapping: { section: "MODEL", field: "Pose type" },
    dependencies: [
      {
        parameterId: "model.count",
        condition: { operator: "not-in", value: ["0"] },
      },
    ],
  },
];
