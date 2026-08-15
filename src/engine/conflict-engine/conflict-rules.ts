/**
 * 冲突规则定义
 *
 * 基于电商视觉摄影实践中的常见冲突场景。
 * 每条规则定义两个模块之间的参数冲突条件及解决方式。
 */

import type { ConflictRule } from "./types";

export const conflictRules: ConflictRule[] = [
  // 1. 特写距离 vs 铺满占比
  {
    id: "closeup-vs-full-scale",
    name: "特写距离与铺满占比冲突",
    description: "特写距离下产品已占满画面，无法再铺满",
    modules: ["camera", "composition"],
    conditionsA: [{ parameterId: "camera.distance", operator: "eq", value: "close-up" }],
    conditionsB: [{ parameterId: "composition.productScale", operator: "gte", value: 0.8 }],
    strategy: "higher_priority_wins",
    override: { side: "B", parameterId: "composition.productScale", value: 0.65 },
    severity: "warning",
  },

  // 2. 深色背景 vs 高亮度
  {
    id: "dark-bg-vs-high-brightness",
    name: "深色背景与高亮度冲突",
    description: "深色背景下整体亮度不应过高",
    modules: ["environment", "color"],
    conditionsA: [{ parameterId: "environment.background", operator: "eq", value: "dark" }],
    conditionsB: [{ parameterId: "color.brightness", operator: "gt", value: 0.8 }],
    strategy: "higher_priority_wins",
    override: { side: "B", parameterId: "color.brightness", value: 0.4 },
    severity: "warning",
  },

  // 3. 模特占比高 vs 产品占比高
  {
    id: "model-scale-vs-product-scale",
    name: "模特与产品占比冲突",
    description: "模特与产品同时高占比会导致画面拥挤",
    modules: ["model", "composition"],
    conditionsA: [
      { parameterId: "model.count", operator: "not_in", value: ["0"] },
      { parameterId: "model.scale", operator: "gt", value: 0.7 },
    ],
    conditionsB: [{ parameterId: "composition.productScale", operator: "gt", value: 0.7 }],
    strategy: "higher_priority_wins",
    override: { side: "B", parameterId: "composition.productScale", value: 0.5 },
    severity: "warning",
  },

  // 4. 文字占比高 vs 高留白
  {
    id: "text-coverage-vs-negative-space",
    name: "文字占比与留白冲突",
    description: "高文字占比会侵占留白区域",
    modules: ["text-layout", "composition"],
    conditionsA: [
      { parameterId: "textLayout.regionCount", operator: "in", value: ["2", "3+"] },
      { parameterId: "textLayout.coverage", operator: "gt", value: 0.5 },
    ],
    conditionsB: [{ parameterId: "composition.negativeSpace", operator: "gt", value: 0.7 }],
    strategy: "higher_priority_wins",
    override: { side: "B", parameterId: "composition.negativeSpace", value: 0.4 },
    severity: "warning",
  },

  // 5. 文字区域多 vs 道具密度高
  {
    id: "text-regions-vs-props-density",
    name: "文字区域与道具密度冲突",
    description: "多文字区域与高道具密度同存会导致画面过载",
    modules: ["text-layout", "props"],
    conditionsA: [{ parameterId: "textLayout.regionCount", operator: "in", value: ["2", "3+"] }],
    conditionsB: [{ parameterId: "props.density", operator: "gt", value: 0.6 }],
    strategy: "warn_only",
    severity: "warning",
  },

  // 6. 模特互动距离远 vs 互动强度高
  {
    id: "model-distance-vs-interaction",
    name: "模特互动距离与强度冲突",
    description: "远距离下无法实现强互动",
    modules: ["model", "model"],
    conditionsA: [{ parameterId: "model.interactionDistance", operator: "eq", value: "far" }],
    conditionsB: [{ parameterId: "model.interactionStrength", operator: "gt", value: 0.7 }],
    strategy: "higher_priority_wins",
    override: { side: "B", parameterId: "model.interactionStrength", value: 0.3 },
    severity: "warning",
  },
];
