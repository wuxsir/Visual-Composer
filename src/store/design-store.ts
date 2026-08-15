/**
 * Design Store (Zustand)
 * 对应 ARCHITECTURE.md 第 28-29 节、第 54 节
 *
 * DesignState 是整个系统唯一的设计状态来源（Source of Truth）。
 *
 * 实时状态流（第 54 节）：
 *   UI → Zustand → DesignState → Semantic Engine → Constraint Engine
 *      → Specification Compiler → Specification Preview
 *
 * Store 持有扁平 parameters 作为实际数据载体，并编排引擎流水线。
 * 结构化 DesignState 在需要时通过 buildDesignState 投影生成。
 */

import { create } from "zustand";
import type {
  ParameterValues,
  ProductState,
  DesignMeta,
  VisualSpecification,
  ConstraintResult,
  Preset,
  DesignSnapshot,
  Project,
} from "@/types";
import {
  getDefaultParameterValues,
  normalizeValue,
  parameterRegistry,
} from "@/engine/parameter-engine";
import {
  resolveSemanticForSource,
  semanticRuleRegistry,
} from "@/engine/semantic-engine";
import {
  checkConstraints,
  applyAutoBalance,
} from "@/engine/constraint-engine";
import { runConflictPipeline } from "@/engine/conflict-engine";
import type { ConflictResult } from "@/engine/conflict-engine";
import { compileSpecification } from "@/engine/specification-compiler";
import { templateRegistry } from "@/engine/knowledge-engine";
import {
  createDefaultProduct,
  createDefaultMeta,
  generateId,
  nowIso,
  buildDesignState,
} from "@/utils";
import { categoryMetadata, getCategoryMeta } from "@/data/categories";

/** 启用参数集合：只有勾选的参数才会被编译进 Specification */
type EnabledSet = Record<string, boolean>;

/** 启用模块集合：只有启用的模块才会显示在画布上并参与编译 */
type EnabledModules = Record<string, boolean>;

/** 权重映射：parameterId → 0-100 的权重值 */
type PriorityMap = Record<string, number>;

/**
 * 初始化 enabledModules：所有模块默认启用。
 * required 模块始终为 true（用户不可禁用）。
 */
function createDefaultEnabledModules(): EnabledModules {
  const map: EnabledModules = {};
  for (const cat of categoryMetadata) {
    map[cat.id] = true;
  }
  return map;
}

export interface DesignStoreState {
  projectId: string;
  projectName: string;
  parameters: ParameterValues;
  enabledParameters: EnabledSet;
  /** 模块启用状态：false 时该模块下所有参数不显示、不编译 */
  enabledModules: EnabledModules;
  /** 参数权重池：已启用参数的 0-100 权重值 */
  priorities: PriorityMap;
  product: ProductState;
  meta: DesignMeta;
  specification: VisualSpecification | null;
  constraintResults: ConstraintResult[];
  /** 冲突检测结果 */
  conflictResults: ConflictResult[];
  userPresets: Preset[];
  snapshots: DesignSnapshot[];
  createdAt: string;
  updatedAt: string;
  contrastParameterId: string | null;

  // ========== Actions ==========
  setParameter: (id: string, value: unknown) => void;
  setParameters: (values: ParameterValues) => void;
  resetParameter: (id: string) => void;
  setContrastParameter: (id: string | null) => void;
  toggleParameterEnabled: (id: string) => void;
  /** 设置参数权重（0-100） */
  setParameterPriority: (id: string, weight: number) => void;
  /** 切换模块启用状态（required 模块忽略） */
  toggleModuleEnabled: (categoryId: string) => void;
  /** 查询模块是否启用（required 模块始终 true） */
  isModuleEnabled: (categoryId: string) => boolean;
  resetAll: () => void;
  applyPreset: (preset: Preset) => void;
  setProduct: (product: Partial<ProductState>) => void;
  setMeta: (meta: Partial<DesignMeta>) => void;
  recompile: () => void;
  createSnapshot: (label: string, note?: string) => void;
  restoreSnapshot: (id: string) => void;
  deleteSnapshot: (id: string) => void;
  saveAsPreset: (name: string, description?: string) => void;
  newProject: (name?: string) => void;
  loadProject: (project: Project) => void;
  exportProject: () => Project;
}

/**
 * 过滤掉被禁用的参数：将其值设为 undefined，
 * 编译器会自动跳过 undefined 值的参数。
 *
 * 同时过滤被禁用模块下的所有参数：模块禁用时，其下所有参数都不入编译。
 */
function filterEnabled(
  parameters: ParameterValues,
  enabled: EnabledSet,
  enabledModules: EnabledModules
): ParameterValues {
  const filtered: ParameterValues = {};
  for (const [id, value] of Object.entries(parameters)) {
    if (!enabled[id]) continue;
    // 检查参数所属模块是否启用
    const def = parameterRegistry.get(id);
    if (def && enabledModules[def.category] === false) continue;
    filtered[id] = value;
  }
  return filtered;
}

/**
 * 执行完整的引擎流水线并返回更新后的状态切片。
 * 抽取为纯函数，便于在多个 action 中复用，也便于测试。
 */
function runPipeline(
  parameters: ParameterValues,
  product: ProductState,
  meta: DesignMeta,
  enabled: EnabledSet,
  priorities: PriorityMap,
  enabledModules: EnabledModules
) {
  // 0. 过滤禁用参数（含模块级过滤）
  const activeParams = filterEnabled(parameters, enabled, enabledModules);

  // 1. Constraint check
  const initialResults = checkConstraints(activeParams);

  // 2. Auto-balance
  const balanced = applyAutoBalance(activeParams);
  const finalResults = balanced.appliedRules.length > 0
    ? checkConstraints(balanced.values)
    : initialResults;

  // 3. 冲突检测与解决（按模块优先级）
  const { resolvedValues, conflictResults } = runConflictPipeline(
    balanced.values,
    enabled,
    priorities,
  );

  // 4. Compile specification（仅编译已启用 + 冲突解决后的参数）
  const template = templateRegistry.getDefault();
  const specification = compileSpecification(resolvedValues, {
    template,
    product,
    meta,
    constraintResults: finalResults,
    priorities,
    enabledParameters: enabled,
    conflictResults,
  });

  return {
    specification,
    constraintResults: finalResults,
    conflictResults,
  };
}

/**
 * 为新启用的参数分配一个默认权重。
 * 寻找最接近 50 的可用位置（未被其他参数占用）。
 */
function assignDefaultWeight(priorities: PriorityMap): number {
  const occupied = new Set(Object.values(priorities));
  if (!occupied.has(50)) return 50;
  for (let offset = 1; offset <= 50; offset++) {
    if (!occupied.has(50 + offset) && 50 + offset <= 100) return 50 + offset;
    if (!occupied.has(50 - offset) && 50 - offset >= 0) return 50 - offset;
  }
  // 极端情况：所有位置都被占用（不可能有 101 个参数）
  return 0;
}

export const useDesignStore = create<DesignStoreState>((set, get) => ({
  projectId: generateId("project"),
  projectName: "未命名项目",
  parameters: getDefaultParameterValues(),
  enabledParameters: {},
  enabledModules: createDefaultEnabledModules(),
  priorities: {},
  product: createDefaultProduct(),
  meta: createDefaultMeta(),
  specification: null,
  constraintResults: [],
  conflictResults: [],
  userPresets: [],
  snapshots: [],
  createdAt: nowIso(),
  updatedAt: nowIso(),
  contrastParameterId: null,

  setContrastParameter: (id) => {
    set({ contrastParameterId: id });
  },

  toggleParameterEnabled: (id) => {
    const state = get();
    const willEnable = !state.enabledParameters[id];
    const nextEnabled = {
      ...state.enabledParameters,
      [id]: willEnable,
    };

    // 模块级权重：启用参数时，若该模块尚无已启用参数，则将模块加入权重池
    let nextPriorities = { ...state.priorities };
    const def = parameterRegistry.get(id);
    if (def) {
      const catId = def.category;
      const catParams = parameterRegistry.getByCategory(catId);
      const hasOtherEnabled = catParams.some(
        (p) => p.id !== id && nextEnabled[p.id],
      );
      if (willEnable && !hasOtherEnabled && !(catId in nextPriorities)) {
        nextPriorities[catId] = assignDefaultWeight(nextPriorities);
      } else if (!willEnable && !hasOtherEnabled) {
        delete nextPriorities[catId];
      }
    }

    const pipeline = runPipeline(
      state.parameters,
      state.product,
      state.meta,
      nextEnabled,
      nextPriorities,
      state.enabledModules
    );
    set({
      enabledParameters: nextEnabled,
      priorities: nextPriorities,
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  setParameterPriority: (id, weight) => {
    const state = get();
    const clamped = Math.max(0, Math.min(100, Math.round(weight)));

    // 碰撞检测：同一位置不能被多个模块占用
    const occupied = new Map<number, string>();
    for (const [cid, w] of Object.entries(state.priorities)) {
      if (cid !== id) occupied.set(w, cid);
    }

    let finalWeight = clamped;
    if (occupied.has(clamped)) {
      for (let offset = 1; offset <= 100; offset++) {
        if (clamped + offset <= 100 && !occupied.has(clamped + offset)) {
          finalWeight = clamped + offset;
          break;
        }
        if (clamped - offset >= 0 && !occupied.has(clamped - offset)) {
          finalWeight = clamped - offset;
          break;
        }
      }
    }

    const nextPriorities = { ...state.priorities, [id]: finalWeight };
    const pipeline = runPipeline(
      state.parameters,
      state.product,
      state.meta,
      state.enabledParameters,
      nextPriorities,
      state.enabledModules
    );
    set({
      priorities: nextPriorities,
      specification: pipeline.specification,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  setParameter: (id, value) => {
    const state = get();
    const def = parameterRegistry.get(id);
    if (!def) return;

    const normalized = normalizeValue(def, value);
    let nextParams: ParameterValues = { ...state.parameters, [id]: normalized };

    const hasSemanticRules = semanticRuleRegistry.getBySource(id).length > 0;
    if (hasSemanticRules) {
      const { values } = resolveSemanticForSource(nextParams, id);
      nextParams = values;
    }

    const pipeline = runPipeline(
      nextParams,
      state.product,
      state.meta,
      state.enabledParameters,
      state.priorities,
      state.enabledModules
    );
    set({
      parameters: nextParams,
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  setParameters: (values) => {
    const state = get();
    const nextParams = { ...state.parameters, ...values };
    const pipeline = runPipeline(
      nextParams,
      state.product,
      state.meta,
      state.enabledParameters,
      state.priorities,
      state.enabledModules
    );
    set({
      parameters: nextParams,
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  resetParameter: (id) => {
    const def = parameterRegistry.get(id);
    if (!def) return;
    get().setParameter(id, def.defaultValue);
  },

  resetAll: () => {
    const state = get();
    const pipeline = runPipeline(
      getDefaultParameterValues(),
      state.product,
      state.meta,
      state.enabledParameters,
      state.priorities,
      state.enabledModules
    );
    set({
      parameters: getDefaultParameterValues(),
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  applyPreset: (preset) => {
    const state = get();
    const base = getDefaultParameterValues();
    const nextParams = { ...base, ...preset.parameters };
    const pipeline = runPipeline(
      nextParams,
      state.product,
      state.meta,
      state.enabledParameters,
      state.priorities,
      state.enabledModules
    );
    set({
      parameters: nextParams,
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  setProduct: (product) => {
    const state = get();
    const nextProduct = { ...state.product, ...product };
    const pipeline = runPipeline(
      state.parameters,
      nextProduct,
      state.meta,
      state.enabledParameters,
      state.priorities,
      state.enabledModules
    );
    set({
      product: nextProduct,
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  setMeta: (meta) => {
    const state = get();
    const nextMeta = { ...state.meta, ...meta };
    const pipeline = runPipeline(
      state.parameters,
      state.product,
      nextMeta,
      state.enabledParameters,
      state.priorities,
      state.enabledModules
    );
    set({
      meta: nextMeta,
      specification: pipeline.specification,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  recompile: () => {
    const state = get();
    const pipeline = runPipeline(
      state.parameters,
      state.product,
      state.meta,
      state.enabledParameters,
      state.priorities,
      state.enabledModules
    );
    set({
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  toggleModuleEnabled: (categoryId) => {
    const state = get();
    // required 模块不可禁用
    const meta = getCategoryMeta(categoryId);
    if (meta?.required) return;
    const nextEnabledModules = {
      ...state.enabledModules,
      [categoryId]: !state.enabledModules[categoryId],
    };
    const pipeline = runPipeline(
      state.parameters,
      state.product,
      state.meta,
      state.enabledParameters,
      state.priorities,
      nextEnabledModules
    );
    set({
      enabledModules: nextEnabledModules,
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  isModuleEnabled: (categoryId) => {
    const meta = getCategoryMeta(categoryId);
    if (meta?.required) return true;
    return get().enabledModules[categoryId] !== false;
  },

  createSnapshot: (label, note) => {
    const state = get();
    const snapshot: DesignSnapshot = {
      id: generateId("snap"),
      createdAt: nowIso(),
      label,
      note,
      designState: {
        projectId: state.projectId,
        product: state.product,
        ...projectStructured(state.parameters),
        parameters: { ...state.parameters },
      },
    };
    set({ snapshots: [...state.snapshots, snapshot], updatedAt: nowIso() });
  },

  restoreSnapshot: (id) => {
    const state = get();
    const snapshot = state.snapshots.find((s) => s.id === id);
    if (!snapshot) return;
    const params = { ...snapshot.designState.parameters };
    const pipeline = runPipeline(
      params,
      state.product,
      state.meta,
      state.enabledParameters,
      state.priorities,
      state.enabledModules
    );
    set({
      parameters: params,
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      updatedAt: nowIso(),
    });
  },

  deleteSnapshot: (id) => {
    const state = get();
    set({
      snapshots: state.snapshots.filter((s) => s.id !== id),
      updatedAt: nowIso(),
    });
  },

  saveAsPreset: (name, description) => {
    const state = get();
    const preset: Preset = {
      id: generateId("preset"),
      name,
      description,
      parameters: { ...state.parameters },
      source: "user",
    };
    set({
      userPresets: [...state.userPresets, preset],
      updatedAt: nowIso(),
    });
  },

  newProject: (name) => {
    const params = getDefaultParameterValues();
    const product = createDefaultProduct();
    const meta = createDefaultMeta();
    const pipeline = runPipeline(params, product, meta, {}, {}, createDefaultEnabledModules());
    set({
      projectId: generateId("project"),
      projectName: name ?? "未命名项目",
      parameters: params,
      enabledParameters: {},
      enabledModules: createDefaultEnabledModules(),
      priorities: {},
      product,
      meta,
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      userPresets: [],
      snapshots: [],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
  },

  loadProject: (project) => {
    const params = { ...project.designState.parameters };
    const pipeline = runPipeline(
      params,
      project.designState.product,
      project.designMeta,
      {},
      {},
      createDefaultEnabledModules()
    );
    set({
      projectId: project.id,
      projectName: project.name,
      parameters: params,
      enabledParameters: {},
      enabledModules: createDefaultEnabledModules(),
      priorities: {},
      product: project.designState.product,
      meta: project.designMeta,
      specification: pipeline.specification,
      constraintResults: pipeline.constraintResults,
      conflictResults: pipeline.conflictResults,
      userPresets: project.presets ?? [],
      snapshots: project.snapshots ?? [],
      createdAt: project.metadata.createdAt,
      updatedAt: nowIso(),
    });
  },

  exportProject: () => {
    const state = get();
    return {
      id: state.projectId,
      name: state.projectName,
      designState: buildDesignState(state.parameters, state.projectId, state.product),
      designMeta: state.meta,
      presets: state.userPresets,
      snapshots: state.snapshots,
      lastSpecification: state.specification ?? undefined,
      metadata: {
        createdAt: state.createdAt,
        updatedAt: state.updatedAt,
        version: "1.0",
      },
    };
  },
}));

/**
 * 投影扁平参数为结构化分块（用于 snapshot 序列化）。
 * 直接复用 buildDesignState 的内部逻辑。
 */
function projectStructured(parameters: ParameterValues) {
  const full = buildDesignState(parameters, "temp", createDefaultProduct());
  const { canvas, composition, camera, lighting, environment, props, color, material, model, textLayout } = full;
  return { canvas, composition, camera, lighting, environment, props, color, material, model, textLayout };
}
