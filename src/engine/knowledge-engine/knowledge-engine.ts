/**
 * Knowledge Engine
 * 对应 ARCHITECTURE.md 第 30 节、第 77 节
 *
 * Knowledge Base 是项目最重要的长期资产。
 * 它描述视觉设计概念之间的知识关系。
 *
 * 本模块是 Knowledge Base 的统一访问门面（Facade），
 * 聚合参数定义、预设、语义规则、约束规则、模板。
 *
 * 实际数据存储在 src/data/* 下，引擎层只提供注册与查询能力。
 * 这样保持数据与逻辑分离，便于扩展（第 65 节：数据驱动）。
 */

import { parameterRegistry } from "@/engine/parameter-engine";
import { semanticRuleRegistry } from "@/engine/semantic-engine";
import { constraintRuleRegistry } from "@/engine/constraint-engine";
import { builtinParameters } from "@/data/parameters";
import { builtinSemanticRules } from "@/data/semantic-rules";
import { builtinConstraintRules } from "@/data/constraints";
import { builtinPresets } from "@/data/presets";
import {
  builtinSpecificationTemplates,
  defaultSpecificationTemplate,
} from "@/data/templates";

class PresetRegistry {
  private presets = new Map<string, import("@/types").Preset>();

  register(preset: import("@/types").Preset): void {
    this.presets.set(preset.id, preset);
  }

  registerMany(presets: import("@/types").Preset[]): void {
    for (const p of presets) this.register(p);
  }

  unregister(id: string): void {
    this.presets.delete(id);
  }

  getAll(): import("@/types").Preset[] {
    return Array.from(this.presets.values());
  }

  get(id: string): import("@/types").Preset | undefined {
    return this.presets.get(id);
  }
}

class TemplateRegistry {
  private templates = new Map<string, import("@/types").SpecificationTemplate>();

  register(tpl: import("@/types").SpecificationTemplate): void {
    this.templates.set(tpl.id, tpl);
  }

  registerMany(tpls: import("@/types").SpecificationTemplate[]): void {
    for (const t of tpls) this.register(t);
  }

  getAll(): import("@/types").SpecificationTemplate[] {
    return Array.from(this.templates.values());
  }

  get(id: string): import("@/types").SpecificationTemplate | undefined {
    return this.templates.get(id);
  }

  getDefault(): import("@/types").SpecificationTemplate {
    return (
      this.templates.get(defaultSpecificationTemplate.id) ??
      defaultSpecificationTemplate
    );
  }
}

export const presetRegistry = new PresetRegistry();
export const templateRegistry = new TemplateRegistry();

/** 是否已初始化标记，避免重复注册 */
let initialized = false;

/**
 * 初始化 Knowledge Base：注册所有内置数据。
 * 应在应用启动时调用一次。重复调用安全（幂等）。
 *
 * 扩展点：第三方插件可在 init 之后追加自己的参数 / 规则 / 预设。
 */
export function initKnowledgeBase(): void {
  if (initialized) return;

  parameterRegistry.registerMany(builtinParameters);
  semanticRuleRegistry.registerMany(builtinSemanticRules);
  constraintRuleRegistry.registerMany(builtinConstraintRules);
  presetRegistry.registerMany(builtinPresets);
  templateRegistry.registerMany(builtinSpecificationTemplates);

  initialized = true;
}

/** 重置 Knowledge Base（主要用于测试） */
export function resetKnowledgeBase(): void {
  parameterRegistry.clear();
  semanticRuleRegistry.clear();
  constraintRuleRegistry.clear();
  presetRegistry["presets"].clear();
  templateRegistry["templates"].clear();
  initialized = false;
}

export function isKnowledgeBaseInitialized(): boolean {
  return initialized;
}
