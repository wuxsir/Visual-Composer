import type { ConstraintRule } from "@/types";

/**
 * 内置约束规则
 *
 * 覆盖四类约束：
 *   suggestion / warning / auto-balance / hard-restriction
 *
 * 设计原则：
 * - 不要过度限制用户
 * - 视觉设计允许非典型组合
 */
export const builtinConstraintRules: ConstraintRule[] = [
  // ========== Warning：留白高 + 道具密度高 ==========
  {
    id: "con.warn.crowded",
    conditions: [
      { parameterId: "composition.negativeSpace", operator: "gte", value: 0.7 },
      { parameterId: "props.density", operator: "gte", value: 0.7 },
    ],
    type: "warning",
    message: "当前配置可能造成画面视觉拥挤：高留白与高道具密度相互矛盾。",
    suggestions: [
      {
        parameterId: "props.density",
        value: 0.3,
        reason: "降低道具密度以匹配高留白。",
      },
      {
        parameterId: "composition.negativeSpace",
        value: 0.4,
        reason: "降低留白以匹配高道具密度。",
      },
    ],
    priority: 50,
  },

  // ========== Auto-balance：景深极浅 + 对焦点不在产品 ==========
  {
    id: "con.auto.dof-focus",
    conditions: [
      { parameterId: "camera.depthOfField", operator: "gte", value: 0.8 },
      { parameterId: "camera.focus", operator: "neq", value: "product" },
    ],
    type: "auto-balance",
    message: "极浅景深下，对焦点不在产品会导致产品模糊，已自动将焦点切回产品。",
    autoFix: [
      {
        parameterId: "camera.focus",
        value: "product",
        reason: "确保产品在浅景深下保持清晰。",
      },
    ],
    priority: 60,
  },

  // ========== Hard restriction：产品背面展示 ==========
  {
    id: "con.hard.identity",
    conditions: [
      { parameterId: "composition.productOrientation", operator: "in", value: ["back"] },
    ],
    type: "hard-restriction",
    message: "电商主视觉不建议使用纯背面展示，可能无法识别产品。",
    suggestions: [
      {
        parameterId: "composition.productOrientation",
        value: "three-quarter",
        reason: "改用 3/4 侧面以保留产品识别度。",
      },
    ],
    priority: 90,
  },

  // ========== Warning：模特占比高 + 产品占比高 ==========
  {
    id: "con.warn.model-product-scale",
    conditions: [
      { parameterId: "model.count", operator: "not-in", value: ["0"] },
      { parameterId: "model.scale", operator: "gte", value: 0.7 },
      { parameterId: "composition.productScale", operator: "gte", value: 0.7 },
    ],
    type: "warning",
    message: "模特与产品同时占满画面会导致视觉拥挤，建议降低其中一方占比。",
    suggestions: [
      {
        parameterId: "model.scale",
        value: 0.4,
        reason: "降低模特占比以突出产品。",
      },
      {
        parameterId: "composition.productScale",
        value: 0.5,
        reason: "降低产品占比以容纳模特。",
      },
    ],
    priority: 45,
  },

  // ========== Warning：文字占比高 + 高留白 ==========
  {
    id: "con.warn.text-negative-space",
    conditions: [
      { parameterId: "textLayout.regionCount", operator: "in", value: ["2", "3+"] },
      { parameterId: "textLayout.coverage", operator: "gte", value: 0.5 },
      { parameterId: "composition.negativeSpace", operator: "gte", value: 0.7 },
    ],
    type: "warning",
    message: "高文字占比与高留白存在张力：留白区域可能被文字占用。",
    suggestions: [
      {
        parameterId: "textLayout.coverage",
        value: 0.25,
        reason: "降低文字占比以保留留白。",
      },
    ],
    priority: 40,
  },
];
