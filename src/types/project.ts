/**
 * Project / Snapshot / Model 类型定义
 * 对应 ARCHITECTURE.md 第 49-57 节
 */

import type { DesignState, DesignMeta } from "./design-state";
import type { VisualSpecification } from "./specification";

export interface ProjectMetadata {
  createdAt: string;
  updatedAt: string;
  /** 项目版本，用于未来迁移 */
  version: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  designState: DesignState;
  designMeta: DesignMeta;
  /** 项目内置的 preset 列表（用户保存的） */
  presets: import("./preset").Preset[];
  /** 历史快照 */
  snapshots: DesignSnapshot[];
  /** 最近一次生成的 Specification（缓存） */
  lastSpecification?: VisualSpecification;
  metadata: ProjectMetadata;
}

/** 设计快照：保存完整 DesignState 用于历史回溯 */
export interface DesignSnapshot {
  id: string;
  /** 创建时间 */
  createdAt: string;
  /** 用户标注的名称 */
  label: string;
  /** 该快照对应的 DesignState 完整副本 */
  designState: DesignState;
  /** 备注 */
  note?: string;
}

/** 目标模型 Profile，仅作为给外部 LLM 的参考，不污染核心参数系统 */
export interface ModelProfile {
  id: string;
  name: string;
  promptLanguage?: string;
  recommendedStructure?: string;
  notes?: string;
}
