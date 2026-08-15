/**
 * Specification 类型定义
 * 对应 ARCHITECTURE.md 第 39-47 节
 *
 * Visual Specification：
 * 一份结构化、详细、机械化、低歧义的视觉需求说明。
 * 它不是 Final Prompt，而是给外部 LLM 处理的中间产物。
 */

/** 单条 Specification 片段，对应一个参数的输出 */
export interface SpecificationFragment {
  /** 来源参数 ID，用于可追溯（点击定位） */
  parameterId: string;
  /** 所属 section 名称（如 LIGHTING） */
  section: string;
  /** 字段展示名（如 "Lighting softness"） */
  field: string;
  /** 实际输出文本（如 "very high"） */
  value: string;
  /** 触发该片段的规则 ID（可选，便于调试） */
  ruleId?: string;
}

/** Specification 模板中的 section 定义 */
export interface SpecificationSection {
  /** section 名称（如 LIGHTING） */
  name: string;
  /** section 显示顺序 */
  order: number;
  /** section 描述 */
  description?: string;
  /** 该 section 是否在为空时隐藏 */
  hideWhenEmpty?: boolean;
}

/** Specification 模板：决定最终输出结构（数据驱动） */
export interface SpecificationTemplate {
  id: string;
  name: string;
  sections: SpecificationSection[];
  /** 文件头标题（如 [VISUAL SPECIFICATION]） */
  header?: string;
  /** 文件尾附加内容 */
  footer?: string;
}

/** 编译后的完整 Visual Specification */
export interface VisualSpecification {
  /** 模板 ID */
  templateId: string;
  /** 所有 fragments，按 section 分组 */
  fragments: SpecificationFragment[];
  /** 最终渲染为纯文本的 Specification（key: value 格式，给开发者看） */
  text: string;
  /** 最终渲染为 Markdown 的 Specification（key: value 格式，给开发者看） */
  markdown: string;
  /** AI 提示词（自然语言段落格式，直接喂给 AI 生图模型） */
  prompt: string;
  /** 编译时间戳 */
  compiledAt: string;
}
