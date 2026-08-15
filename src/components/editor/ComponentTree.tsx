/**
 * ComponentTree
 *
 * 左侧组件/参数树（Framer 风格）。
 *
 * 结构：
 * ┌────────────────────────────────┐
 * │  Components / Structure        │
 * │  ├─ 画布  (展开)
 * │  │    └─ 画幅、方向、分辨率    │
 * │  ├─ 构图 (展开)
 * │  │    └─ 产品占比、位置、留白… │
 * │  ├─ 相机 (折叠)                │
 * │  ├─ 光影 (展开)                │
 * │  └─ ...                        │
 * ├────────────────────────────────┤
 * │  Cards 分组                    │
 * │  ├─ Standard                   │
 * │  ├─ Photo Card                 │
 * │  └─ ...                        │
 * └────────────────────────────────┘
 */

import { useState } from "react";
import { categoryMetadata } from "@/data/categories";
import { parameterRegistry } from "@/engine/parameter-engine";
import {
  getContrastableParameterIds,
} from "@/data/contrast";
import { useDesignStore } from "@/store";
import { ProductInfoEditor, HistoryPanel } from "./index";

/** 参数分类的图标（内联 SVG，使用 currentColor） */
const CATEGORY_ICONS: Record<string, JSX.Element> = {
  canvas: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 15h18M9 3v18" strokeOpacity="0.6" />
    </svg>
  ),
  composition: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="11" rx="1" />
      <rect x="3" y="14" width="18" height="7" rx="1" />
    </svg>
  ),
  camera: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <path d="M3 7h4l2-3h6l2 3h4a1 1 0 011 1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V8a1 1 0 011-1z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  ),
  lighting: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
    </svg>
  ),
  environment: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <path d="M3 17l6-4 5 3 4-3 3 2v3H3z" />
      <circle cx="17" cy="6" r="2" />
      <path d="M2 21h20" strokeLinecap="round" />
    </svg>
  ),
  props: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <circle cx="7" cy="10" r="3" />
      <rect x="13" y="6" width="8" height="8" rx="1.5" />
      <circle cx="12" cy="19" r="2" />
      <rect x="4" y="17" width="6" height="4" rx="1" />
    </svg>
  ),
  color: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c1.5 0 2-1 2-2 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.6.4-1 1-1h2.7c2.9 0 5.3-2.4 5.3-5.3C22 6.22 17.52 2 12 2z" />
      <circle cx="8.5" cy="10.5" r="1" />
      <circle cx="12" cy="7" r="1" />
      <circle cx="15.5" cy="10.5" r="1" />
    </svg>
  ),
  material: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <path d="M12 2L3 7v10l9 5 9-5V7z" />
      <path d="M3 7l9 5 9-5M12 22V12" strokeOpacity="0.6" />
    </svg>
  ),
  style: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  ),
  mood: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
      <circle cx="12" cy="12" r="9" />
      <circle cx="9" cy="10" r="1" fill="currentColor" />
      <circle cx="15" cy="10" r="1" fill="currentColor" />
      <path d="M8 14c1 1.5 2.5 2.5 4 2.5s3-1 4-2.5" strokeLinecap="round" />
    </svg>
  ),
};

const DEFAULT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v5M12 16.5v.5" strokeLinecap="round" />
  </svg>
);

function CategoryIcon({ id }: { id: string }) {
  return CATEGORY_ICONS[id] ?? DEFAULT_ICON;
}

/**
 * 左侧栏：顶部是两个 tab（Components / Pages），底部是参数分类分组
 */
export function ComponentTree() {
  const [activeTab, setActiveTab] = useState<"components" | "pages">("components");
  const contrastableIds = new Set(getContrastableParameterIds());

  const setContrastParameter = useDesignStore((s) => s.setContrastParameter);
  const contrastParameterId = useDesignStore((s) => s.contrastParameterId);

  // 分类排序
  const sortedCategories = [...categoryMetadata].sort(
    (a, b) => a.order - b.order
  );

  // 每个分类下折叠状态
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>(
    () => {
      const m: Record<string, boolean> = {};
      for (const c of sortedCategories) {
        m[c.id] = c.defaultCollapsed ?? false;
      }
      return m;
    }
  );

  const toggleGroup = (id: string) => {
    setCollapsedMap((m) => ({ ...m, [id]: !m[id] }));
  };

  return (
    <div className="flex h-full flex-col">
      {/* 工具栏：Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200 px-2 py-2">
        <button
          type="button"
          onClick={() => setActiveTab("components")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium ${
            activeTab === "components"
              ? "bg-gray-100 text-gray-900"
              : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
            <rect x="3" y="3" width="8" height="8" rx="1.5" />
            <rect x="13" y="3" width="8" height="8" rx="1.5" />
            <rect x="3" y="13" width="8" height="8" rx="1.5" />
            <rect x="13" y="13" width="8" height="8" rx="1.5" />
          </svg>
          Components
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("pages")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium ${
            activeTab === "pages"
              ? "bg-gray-100 text-gray-900"
              : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <path d="M14 2v6h6" strokeLinecap="round" />
          </svg>
          Pages
        </button>
      </div>

      {/* 内容区（可滚动） */}
      <div className="flex-1 overflow-y-auto pb-4">
        {activeTab === "components" && (
          <>
            {/* 产品信息区 */}
            <div className="px-2 pt-2">
              <ProductInfoEditor />
            </div>

            {/* 历史面板 */}
            <div className="px-2 pt-3">
              <HistoryPanel />
            </div>

            {/* 分组：参数分类 */}
            <div className="mt-3">
              <div className="vc-tree-group-title px-3">Parameters</div>

              {sortedCategories.map((cat) => {
                const defs = parameterRegistry.getByCategory(cat.id);
                if (defs.length === 0) return null;

                const collapsed = collapsedMap[cat.id];

                return (
                  <div key={cat.id} className="vc-tree-group">
                    {/* 分组头（点击展开/折叠） */}
                    <button
                      type="button"
                      onClick={() => toggleGroup(cat.id)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-2">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          className={`h-3 w-3 text-gray-400 transition-transform ${
                            collapsed ? "" : "rotate-90"
                          }`}
                        >
                          <path strokeLinecap="round" d="M9 6l6 6-6 6" />
                        </svg>
                        <span className="text-sm font-medium text-gray-700">
                          {cat.name}
                        </span>
                        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500">
                          {defs.length}
                        </span>
                      </div>
                    </button>

                    {/* 参数列表 */}
                    {!collapsed && (
                      <div className="ml-2 space-y-0.5 pb-1 pr-2">
                        {defs.map((def) => {
                          const hasContrast = contrastableIds.has(def.id);
                          const isActive = contrastParameterId === def.id;
                          return (
                            <div
                              key={def.id}
                              className={`vc-tree-item ${
                                isActive ? "active" : ""
                              }`}
                              onClick={() => setContrastParameter(def.id)}
                              title={
                                def.description +
                                (hasContrast
                                  ? "（点击在画布查看对比图）"
                                  : "")
                              }
                            >
                              <span className="vc-tree-item-icon">
                                <CategoryIcon id={cat.id} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-sm">{def.name}</div>
                              </div>
                              {hasContrast && (
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={1.8}
                                  className="h-3.5 w-3.5 text-gray-400"
                                >
                                  <rect x="3" y="5" width="18" height="14" rx="2" />
                                  <circle cx="9" cy="11" r="1.5" />
                                  <path d="M21 15l-5-5L5 19" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === "pages" && (
          <div className="p-3 text-xs text-gray-500">
            <div className="vc-tree-group-title px-0 !py-2">Pages</div>
            <div className="vc-tree-item">
              <span className="vc-tree-item-icon bg-brand-50 text-brand-500">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                  <path d="M14 2v6h6" strokeLinecap="round" />
                </svg>
              </span>
              Browse
            </div>
            <p className="mt-3 px-1 leading-relaxed text-gray-400">
              页面与场景管理（MVP 阶段暂仅当前单页面）。
            </p>
          </div>
        )}
      </div>

      {/* 底部搜索 */}
      <div className="border-t border-gray-200 p-2">
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="查找参数 / 组件"
            className="vc-input pl-8 !py-1.5 !text-xs"
          />
        </div>
      </div>
    </div>
  );
}
