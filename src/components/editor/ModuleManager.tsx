/**
 * ModuleManager
 *
 * 模块管理面板：用户可启用 / 禁用非必需模块。
 * 必需模块（required: true）灰显不可切换。
 * 禁用的模块不会显示在画布上，也不参与编译。
 */

import { useDesignStore } from "@/store";
import { categoryMetadata } from "@/data/categories";

export function ModuleManager() {
  const enabledModules = useDesignStore((s) => s.enabledModules);
  const toggleModuleEnabled = useDesignStore((s) => s.toggleModuleEnabled);

  const sorted = [...categoryMetadata].sort((a, b) => a.order - b.order);
  const enabledCount = sorted.filter((c) => enabledModules[c.id] !== false).length;

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
      {/* 头部 */}
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-50 to-blue-100 text-indigo-500">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </span>
          <div>
            <div className="text-sm font-semibold text-gray-800">模块管理</div>
            <div className="text-[10px] text-gray-400">
              {enabledCount} / {sorted.length} 已启用
            </div>
          </div>
        </div>
      </div>

      {/* 模块列表 */}
      <div className="max-h-[320px] space-y-1 overflow-y-auto p-2">
        {sorted.map((cat) => {
          const enabled = enabledModules[cat.id] !== false;
          const isRequired = cat.required === true;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => !isRequired && toggleModuleEnabled(cat.id)}
              disabled={isRequired}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors ${
                isRequired
                  ? "cursor-not-allowed bg-gray-50"
                  : "hover:bg-gray-50"
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-[10px] font-semibold ${
                    enabled
                      ? "bg-brand-50 text-brand-600"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {cat.order}
                </span>
                <div className="min-w-0 flex-1">
                  <div className={`text-xs font-medium ${enabled ? "text-gray-800" : "text-gray-400"}`}>
                    {cat.name}
                    {isRequired && (
                      <span className="ml-1.5 inline-flex items-center rounded-full bg-gray-100 px-1.5 py-0.5 text-[9px] text-gray-500">
                        锁定
                      </span>
                    )}
                  </div>
                  <div className="truncate text-[10px] text-gray-400">{cat.description}</div>
                </div>
              </div>
              {/* 开关 */}
              <span
                className={`ml-2 inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  enabled ? "bg-brand-500" : "bg-gray-200"
                } ${isRequired ? "opacity-50" : ""}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    enabled ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
