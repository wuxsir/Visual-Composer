/**
 * Specification Compiler
 * 对应 ARCHITECTURE.md 第 39-47 节
 *
 * 职责：DesignState → Visual Specification
 *
 * 流程（第 40 节）：
 *   DesignState
 *       ↓
 *   Normalize（由 Parameter Engine normalizeValues 完成）
 *       ↓
 *   Resolve Semantic Rules（由 Semantic Engine 完成，已在 store 阶段执行）
 *       ↓
 *   Resolve Constraints（由 Constraint Engine 完成）
 *       ↓
 *   Generate Specification Fields（本模块：每个参数生成 Fragment）
 *       ↓
 *   Order Sections（按 template 顺序）
 *       ↓
 *   Apply Specification Template
 *       ↓
 *   Visual Specification
 *
 * 注意（第 47 节）：
 *   禁止 DesignState → 漂亮的自然语言 Prompt
 *   必须 DesignState → 机械化 Visual Specification
 *
 * 可追溯性（第 46 节）：
 *   每条 Fragment 保留 parameterId，支持点击 Specification 定位参数。
 */

import type {
  ParameterValues,
  SpecificationFragment,
  SpecificationTemplate,
  VisualSpecification,
  ProductState,
  DesignMeta,
} from "@/types";
import type { ConstraintResult } from "@/types/constraint";
import type { ConflictResult } from "@/engine/conflict-engine";
import { parameterRegistry, isParameterVisible, normalizeValues } from "@/engine/parameter-engine";
import { categoryMetadata } from "@/data/categories";
import { formatValue } from "./formatters";
import { formatVisual } from "@/data/visual-mappings";
import type { VisualMappingContext } from "@/data/visual-mappings/types";

export interface CompileOptions {
  template?: SpecificationTemplate;
  product?: ProductState;
  meta?: DesignMeta;
  /** Constraint Engine 的校验结果，用于生成 RESTRICTIONS 段 */
  constraintResults?: ConstraintResult[];
  /** 模块权重映射（categoryId → 0-100），用于生成 PRIORITIES 段 */
  priorities?: Record<string, number>;
  /** 已启用参数集合，只有 enabled[id]===true 的参数才会编译进 spec */
  enabledParameters?: Record<string, boolean>;
  /** 冲突检测结果，用于生成 CONFLICTS 段 */
  conflictResults?: ConflictResult[];
}

/**
 * 从参数生成 Fragments。
 * 仅处理：
 * - 已注册的参数
 * - 已启用（勾选）的参数
 * - 当前可见（依赖满足）的参数
 * - 拥有 promptMapping 的参数
 */
function generateParameterFragments(
  values: ParameterValues,
  enabled?: Record<string, boolean>
): SpecificationFragment[] {
  const fragments: SpecificationFragment[] = [];

  for (const def of parameterRegistry.getAll()) {
    if (!def.promptMapping) continue;
    // 只有勾选启用的参数才编译进 spec
    if (enabled && !enabled[def.id]) continue;
    if (!isParameterVisible(def, values)) continue;

    const value = values[def.id];
    if (value === undefined || value === null) continue;

    // multi-select 空数组跳过，避免输出无意义行
    if (def.type === "multi-select" && Array.isArray(value) && value.length === 0) {
      continue;
    }
    // boolean 默认值通常不输出到 spec，除非显式开启
    if (def.type === "boolean" && value === false) {
      continue;
    }

    const text = formatValue(value, def);
    if (!text) continue;

    fragments.push({
      parameterId: def.id,
      section: def.promptMapping.section,
      field: def.promptMapping.field,
      value: text,
    });
  }

  return fragments;
}

/**
 * 生成 PROJECT 段固定 fragment。
 */
function generateProjectFragments(
  meta?: DesignMeta,
  product?: ProductState
): SpecificationFragment[] {
  const fragments: SpecificationFragment[] = [];
  const visualPriority = meta?.visualPriority ?? "product-first";
  const priorityLabel: Record<string, string> = {
    "product-first": "product-first",
    "atmosphere-first": "atmosphere-first",
    "composition-first": "composition-first",
    balanced: "balanced",
  };

  fragments.push({
    parameterId: "__meta.visualPriority",
    section: "PROJECT",
    field: "Visual priority",
    value: priorityLabel[visualPriority] ?? visualPriority,
  });

  if (product) {
    fragments.push({
      parameterId: "__meta.imagePurpose",
      section: "PROJECT",
      field: "Image purpose",
      value: "e-commerce product display",
    });
  }

  return fragments;
}

/**
 * 生成 SUBJECT / PRODUCT 段 fragment。
 */
function generateProductFragments(product?: ProductState): SpecificationFragment[] {
  if (!product) return [];

  const fragments: SpecificationFragment[] = [];

  // SUBJECT 段
  fragments.push({
    parameterId: "__product.category",
    section: "SUBJECT",
    field: "Product category",
    value: product.category || "unspecified",
  });
  fragments.push({
    parameterId: "__product.count",
    section: "SUBJECT",
    field: "Product count",
    value: String(product.count),
  });
  fragments.push({
    parameterId: "__product.identity",
    section: "SUBJECT",
    field: "Product identity preservation",
    value: product.identityPreservation,
  });
  fragments.push({
    parameterId: "__product.deformation",
    section: "SUBJECT",
    field: "Product deformation",
    value: product.deformationAllowed ? "allowed" : "prohibited",
  });

  // PRODUCT 段
  if (product.name) {
    fragments.push({
      parameterId: "__product.name",
      section: "PRODUCT",
      field: "Product name",
      value: product.name,
    });
  }

  return fragments;
}

/**
 * 生成 RESTRICTIONS 段：基于 Constraint Engine 的 warning / hard-restriction 结果。
 */
function generateRestrictionFragments(
  results?: ConstraintResult[]
): SpecificationFragment[] {
  if (!results || results.length === 0) return [];

  const fragments: SpecificationFragment[] = [];
  const restricted = results.filter(
    (r) => r.type === "warning" || r.type === "hard-restriction"
  );

  restricted.forEach((r, idx) => {
    fragments.push({
      parameterId: `__restriction.${r.ruleId}`,
      section: "RESTRICTIONS",
      field: `Restriction ${idx + 1}`,
      value: r.message,
      ruleId: r.ruleId,
    });
  });

  return fragments;
}

/**
 * 生成 PRIORITIES 段。
 * 结合 meta.visualPriority 和参数权重池，
 * 输出按权重降序排列的参数优先级列表。
 */
function generatePriorityFragments(
  meta?: DesignMeta,
  priorities?: Record<string, number>
): SpecificationFragment[] {
  const fragments: SpecificationFragment[] = [];

  // 1. 全局视觉优先级
  const priority = meta?.visualPriority ?? "product-first";
  const order: Record<string, string> = {
    "product-first": "product clarity > composition > atmosphere",
    "atmosphere-first": "atmosphere > composition > product clarity",
    "composition-first": "composition > product clarity > atmosphere",
    balanced: "product clarity = composition = atmosphere",
  };
  fragments.push({
    parameterId: "__meta.priorityOrder",
    section: "PRIORITIES",
    field: "Visual priority",
    value: order[priority] ?? order["product-first"],
  });

  // 2. 模块权重排序
  if (priorities) {
    const sorted = Object.entries(priorities)
      .map(([catId, weight]) => {
        const cat = categoryMetadata.find((c) => c.id === catId);
        return {
          catId,
          weight,
          name: cat?.name ?? catId,
        };
      })
      .sort((a, b) => b.weight - a.weight);

    if (sorted.length > 0) {
      const orderStr = sorted
        .map((m) => `${m.name}(${m.weight})`)
        .join(" > ");
      fragments.push({
        parameterId: "__meta.moduleWeights",
        section: "PRIORITIES",
        field: "Module weights",
        value: orderStr,
      });
    }
  }

  return fragments;
}

/**
 * 生成 CONFLICTS 段：基于冲突检测结果。
 */
function generateConflictFragments(
  results?: ConflictResult[]
): SpecificationFragment[] {
  if (!results || results.length === 0) return [];

  return results.map((c, idx) => ({
    parameterId: `__conflict.${c.ruleId}`,
    section: "CONFLICTS",
    field: `Conflict ${idx + 1}`,
    value: c.resolved
      ? `${c.description} → Resolved: ${c.resolution!.winningModule} overrides ${c.resolution!.losingModule}`
      : `${c.description} → Unresolved`,
  }));
}

/**
 * 生成 OUTPUT 段。
 */
function generateOutputFragments(meta?: DesignMeta): SpecificationFragment[] {
  const fragments: SpecificationFragment[] = [];
  fragments.push({
    parameterId: "__output.type",
    section: "OUTPUT",
    field: "Image type",
    value: "commercial product photography",
  });
  if (meta?.targetModel) {
    fragments.push({
      parameterId: "__output.targetModel",
      section: "OUTPUT",
      field: "Target model",
      value: meta.targetModel,
    });
  }
  return fragments;
}

/**
 * 按 template 顺序组织 fragments 为 section 分组。
 */
function groupFragmentsBySection(
  fragments: SpecificationFragment[],
  template: SpecificationTemplate
): Map<string, SpecificationFragment[]> {
  const grouped = new Map<string, SpecificationFragment[]>();
  for (const section of template.sections) {
    grouped.set(section.name, []);
  }
  for (const frag of fragments) {
    if (!grouped.has(frag.section)) {
      grouped.set(frag.section, []);
    }
    grouped.get(frag.section)!.push(frag);
  }
  return grouped;
}

/**
 * 渲染为纯文本格式。
 */
function renderText(
  grouped: Map<string, SpecificationFragment[]>,
  template: SpecificationTemplate
): string {
  const lines: string[] = [];
  if (template.header) lines.push(template.header, "");

  const sortedSections = [...template.sections].sort(
    (a, b) => a.order - b.order
  );

  for (const section of sortedSections) {
    const frags = grouped.get(section.name) ?? [];
    if (frags.length === 0 && section.hideWhenEmpty) continue;

    lines.push(section.name);
    if (frags.length === 0) {
      lines.push("- (not specified)");
    } else {
      for (const f of frags) {
        lines.push(`- ${f.field}: ${f.value}`);
      }
    }
    lines.push("");
  }

  if (template.footer) lines.push(template.footer);

  // 结尾指令：引导 AI 根据 KV 列表生成单一英文 prompt
  // 正向特征直接描述；对立面以"严格避免/不得出现"自然语言约束形式编入同一段
  lines.push(
    "根据以上 Key:Value 列表生成一段完整的英文文生图 prompt（一次性输出，不要拆成 positive/negative 两段）。要求：先按顺序描述所有 value 的正向视觉特征；然后在同一 prompt 末尾，针对每个 value 的对立面/反义词，以「strictly avoid ...」「must not appear: ...」「no ...」等明确的自然语言约束形式追加（例：value=背面 → 追加 strictly avoid front view；value=暖色 → 追加 must not appear: cool tone）。最终输出为单一连续段落，确保生成的图片既呈现 specification 要求的特征，又完美规避与之冲突的元素。"
  );

  return lines.join("\n").trim();
}

/**
 * 渲染为 Markdown 格式。
 */
function renderMarkdown(
  grouped: Map<string, SpecificationFragment[]>,
  template: SpecificationTemplate
): string {
  const lines: string[] = [];
  if (template.header) lines.push(`# ${template.header}`, "");

  const sortedSections = [...template.sections].sort(
    (a, b) => a.order - b.order
  );

  for (const section of sortedSections) {
    const frags = grouped.get(section.name) ?? [];
    if (frags.length === 0 && section.hideWhenEmpty) continue;

    lines.push(`## ${section.name}`);
    if (section.description) lines.push(`> ${section.description}`, "");

    if (frags.length === 0) {
      lines.push("- _(not specified)_");
    } else {
      for (const f of frags) {
        lines.push(`- **${f.field}**: ${f.value}`);
      }
    }
    lines.push("");
  }

  if (template.footer) {
    lines.push("---", "", `> ${template.footer}`);
  }

  return lines.join("\n").trim();
}

/**
 * 生成 AI 提示词：将参数值转译为画面感短语，组合成自然语言段落。
 *
 * 与 renderText / renderMarkdown 的区别：
 * - renderText 输出 `- Key: Value` 清单（给开发者看）
 * - renderPrompt 输出连贯的自然语言段落（直接喂给 AI 生图模型）
 *
 * 每个 section 编译成一句/一段画面描述，最后按 template 顺序拼接。
 */
function renderPrompt(
  values: ParameterValues,
  enabled: Record<string, boolean> | undefined,
  product: ProductState | undefined,
  template: SpecificationTemplate
): string {
  const ctx: VisualMappingContext = {
    productSubcategory: product?.subcategory,
  };

  // 按 section 收集画面感短语
  const sectionPhrases = new Map<string, string[]>();
  for (const section of template.sections) {
    sectionPhrases.set(section.name, []);
  }

  // 遍历已注册参数，生成画面感短语
  for (const def of parameterRegistry.getAll()) {
    if (enabled && !enabled[def.id]) continue;
    if (!isParameterVisible(def, values)) continue;

    const value = values[def.id];
    if (value === undefined || value === null) continue;

    // boolean false 跳过
    if (def.type === "boolean" && value === false) continue;
    // multi-select 空数组跳过
    if (def.type === "multi-select" && Array.isArray(value) && value.length === 0) continue;

    const phrase = formatVisual(value, def.id, ctx);
    if (!phrase) continue;

    const section = def.promptMapping?.section;
    if (!section) continue;

    if (!sectionPhrases.has(section)) {
      sectionPhrases.set(section, []);
    }
    sectionPhrases.get(section)!.push(phrase);
  }

  // 按 template 顺序组装段落
  const sortedSections = [...template.sections].sort((a, b) => a.order - b.order);
  const paragraphs: string[] = [];

  for (const section of sortedSections) {
    const phrases = sectionPhrases.get(section.name) ?? [];
    if (phrases.length === 0) continue;

    // 把短语列表组合成一句连贯的句子
    const sentence = phrases.join(", ");
    if (sentence) {
      paragraphs.push(sentence + ".");
    }
  }

  return paragraphs.join("\n\n");
}

/**
 * 编译入口：将 DesignState 的 parameters 转换为 Visual Specification。
 *
 * 本函数是纯函数：相同输入 → 相同输出（满足第 70 节测试要求）。
 */
export function compileSpecification(
  values: ParameterValues,
  options: CompileOptions = {}
): VisualSpecification {
  const template = options.template ?? defaultTemplate;
  // 1. Normalize：保证输入合法
  const normalized = normalizeValues(values);

  // 2-3. Semantic / Constraint 已在调用方完成，此处直接消费

  // 4. Generate fragments
  const fragments: SpecificationFragment[] = [
    ...generateProjectFragments(options.meta, options.product),
    ...generateProductFragments(options.product),
    ...generateParameterFragments(normalized, options.enabledParameters),
    ...generateRestrictionFragments(options.constraintResults),
    ...generatePriorityFragments(options.meta, options.priorities),
    ...generateConflictFragments(options.conflictResults),
    ...generateOutputFragments(options.meta),
  ];

  // 5. Order sections + 6. Apply template
  const grouped = groupFragmentsBySection(fragments, template);

  const text = renderText(grouped, template);
  const markdown = renderMarkdown(grouped, template);
  const prompt = renderPrompt(normalized, options.enabledParameters, options.product, template);

  return {
    templateId: template.id,
    fragments,
    text,
    markdown,
    prompt,
    compiledAt: new Date().toISOString(),
  };
}

// 默认模板懒加载，避免循环依赖
import { defaultSpecificationTemplate as defaultTemplate } from "@/data/templates";
