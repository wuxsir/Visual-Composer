/**
 * Specification 模板数据
 * 对应 ARCHITECTURE.md 第 44 节
 *
 * 模板数据驱动：决定最终输出结构。
 * 新增 / 调整 section 只需修改数据，无需改动 Compiler。
 */

import type { SpecificationTemplate } from "@/types";

export const defaultSpecificationTemplate: SpecificationTemplate = {
  id: "default",
  name: "默认 Visual Specification 模板",
  header: "[VISUAL SPECIFICATION]",
  sections: [
    { name: "PROJECT", order: 10, description: "项目类型与视觉优先级" },
    { name: "SUBJECT", order: 20, description: "主体描述" },
    { name: "PRODUCT", order: 30, description: "产品信息" },
    { name: "CANVAS", order: 40, hideWhenEmpty: true },
    { name: "COMPOSITION", order: 50, hideWhenEmpty: true },
    { name: "CAMERA", order: 60, hideWhenEmpty: true },
    { name: "BACKGROUND", order: 70, hideWhenEmpty: true, description: "环境与背景" },
    { name: "LIGHTING", order: 80, hideWhenEmpty: true },
    { name: "PROPS", order: 90, hideWhenEmpty: true },
    { name: "COLOR", order: 100, hideWhenEmpty: true },
    { name: "MATERIAL", order: 110, hideWhenEmpty: true },
    { name: "MODEL", order: 120, hideWhenEmpty: true, description: "模特信息" },
    { name: "TEXT_LAYOUT", order: 130, hideWhenEmpty: true, description: "文字版式预留" },
    { name: "RESTRICTIONS", order: 140, description: "由 Constraint Engine 生成" },
    { name: "PRIORITIES", order: 150, description: "模块优先级" },
    { name: "CONFLICTS", order: 155, description: "冲突检测与解决记录", hideWhenEmpty: true },
    { name: "OUTPUT", order: 160, description: "输出说明" },
  ],
};

export const builtinSpecificationTemplates: SpecificationTemplate[] = [
  defaultSpecificationTemplate,
];
