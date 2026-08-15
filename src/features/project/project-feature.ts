/**
 * Project Feature
 * 对应 ARCHITECTURE.md 第 11 节、第 55-56 节
 *
 * 项目是用户工作的基本单位。
 * 本模块结合 store 状态与 localStorage 持久化，提供完整的项目 CRUD。
 */

import { useDesignStore } from "@/store";
import {
  saveProject,
  loadProject,
  listProjects,
  deleteProject,
  getActiveProjectId,
} from "@/services/storage";
import type { Project } from "@/types";

export const projectFeature = {
  /** 保存当前项目到 localStorage */
  save(): Project {
    const project = useDesignStore.getState().exportProject();
    saveProject(project);
    return project;
  },

  /** 从 localStorage 加载项目到 store */
  load(id: string): boolean {
    const project = loadProject(id);
    if (!project) return false;
    useDesignStore.getState().loadProject(project);
    return true;
  },

  /** 列出所有已保存项目 */
  list() {
    return listProjects();
  },

  /** 删除项目 */
  remove(id: string): void {
    deleteProject(id);
  },

  /** 获取上次活跃项目 ID */
  getActiveId(): string | null {
    return getActiveProjectId();
  },

  /** 新建项目 */
  create(name?: string): void {
    useDesignStore.getState().newProject(name);
  },
};
