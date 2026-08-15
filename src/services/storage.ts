/**
 * 本地存储服务
 * 对应 ARCHITECTURE.md 第 58 节
 *
 * 第一阶段使用 localStorage 持久化项目数据。
 * 若需存储大量图片，未来可切换到 IndexedDB（接口保持一致）。
 */

import type { Project } from "@/types";

const STORAGE_KEY = "visual-composer:projects";
const ACTIVE_KEY = "visual-composer:active-project";

interface ProjectIndex {
  ids: string[];
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** 获取所有项目 ID */
export function listProjectIds(): string[] {
  const idx = safeParse<ProjectIndex>(localStorage.getItem(STORAGE_KEY), { ids: [] });
  return idx.ids;
}

/** 读取单个项目 */
export function loadProject(id: string): Project | null {
  const raw = localStorage.getItem(`${STORAGE_KEY}:${id}`);
  return safeParse<Project | null>(raw, null);
}

/** 列出所有项目（元信息） */
export function listProjects(): Array<{ id: string; name: string; updatedAt: string }> {
  return listProjectIds()
    .map((id) => loadProject(id))
    .filter((p): p is Project => p !== null)
    .map((p) => ({ id: p.id, name: p.name, updatedAt: p.metadata.updatedAt }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** 保存项目（upsert） */
export function saveProject(project: Project): void {
  localStorage.setItem(`${STORAGE_KEY}:${project.id}`, JSON.stringify(project));
  const ids = listProjectIds();
  if (!ids.includes(project.id)) {
    ids.push(project.id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ids } satisfies ProjectIndex));
  }
  localStorage.setItem(ACTIVE_KEY, project.id);
}

/** 删除项目 */
export function deleteProject(id: string): void {
  localStorage.removeItem(`${STORAGE_KEY}:${id}`);
  const ids = listProjectIds().filter((i) => i !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ids } satisfies ProjectIndex));
  if (localStorage.getItem(ACTIVE_KEY) === id) {
    localStorage.removeItem(ACTIVE_KEY);
  }
}

/** 读取上次活跃项目 ID */
export function getActiveProjectId(): string | null {
  return localStorage.getItem(ACTIVE_KEY);
}

/** 设置活跃项目 */
export function setActiveProjectId(id: string): void {
  localStorage.setItem(ACTIVE_KEY, id);
}
