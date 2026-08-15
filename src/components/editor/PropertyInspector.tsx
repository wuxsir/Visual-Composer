/**
 * PropertyInspector
 *
 * 右侧参数聚焦检查器：
 * 一次只显示一个参数的聚焦调节。
 * 包含勾选框（启用/禁用）。
 */

import { useMemo } from "react";
import { parameterRegistry, isParameterVisible } from "@/engine/parameter-engine";
import { categoryMetadata } from "@/data/categories";
import { useDesignStore } from "@/store";
import { ParameterControl } from "@/components/parameter";
import { ConstraintWarnings } from "@/components/specification";
import { getContrastConfig } from "@/data/contrast";

export function PropertyInspector() {
  const contrastParameterId = useDesignStore((s) => s.contrastParameterId);
  const setContrastParameter = useDesignStore((s) => s.setContrastParameter);
  const parameters = useDesignStore((s) => s.parameters);
  const enabledParameters = useDesignStore((s) => s.enabledParameters);
  const toggleParameterEnabled = useDesignStore((s) => s.toggleParameterEnabled);
  const spec = useDesignStore((s) => s.specification);

  // 所有可见参数的有序列表
  const allParams = useMemo(() => {
    const list: { id: string; categoryId: string; categoryName: string }[] = [];
    const sortedCats = [...categoryMetadata].sort((a, b) => a.order - b.order);
    for (const cat of sortedCats) {
      const defs = parameterRegistry.getByCategory(cat.id);
      for (const def of defs) {
        if (isParameterVisible(def, parameters)) {
          list.push({ id: def.id, categoryId: cat.id, categoryName: cat.name });
        }
      }
    }
    return list;
  }, [parameters]);

  const currentIndex = contrastParameterId
    ? allParams.findIndex((p) => p.id === contrastParameterId)
    : -1;

  const focusId = contrastParameterId ?? null;
  const focusDef = focusId ? parameterRegistry.get(focusId) : undefined;
  const focusCat = focusDef
    ? categoryMetadata.find((c) => c.id === focusDef.category)
    : undefined;

  const hasContrast = focusId ? !!getContrastConfig(focusId) : false;
  const currentValue = focusId ? parameters[focusId] : undefined;
  const isEnabled = focusId ? !!enabledParameters[focusId] : false;

  const goPrev = () => {
    if (currentIndex > 0) {
      setContrastParameter(allParams[currentIndex - 1].id);
    }
  };
  const goNext = () => {
    if (currentIndex >= 0 && currentIndex < allParams.length - 1) {
      setContrastParameter(allParams[currentIndex + 1].id);
    }
  };

  if (!focusDef) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center">
        <div className="space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 text-gray-300">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-7 w-7">
              <path d="M12 6v6m0 0v6m0-6h6m-6 0H6" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">点击画布上的参数节点</p>
            <p className="mt-1 text-xs text-gray-400">在思维导图中选择一个参数开始调节</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* 顶部：参数导航 */}
      <div className="border-b border-gray-200/80 bg-white px-4 py-3.5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex <= 0}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><path strokeLinecap="round" d="M15 6l-6 6 6 6" /></svg>
          </button>

          <div className="flex flex-col items-center gap-0.5 text-center">
            <span className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
              {focusCat?.name ?? "参数"}
            </span>
            <span className="text-sm font-semibold text-gray-900">
              {focusDef.name}
            </span>
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={currentIndex >= allParams.length - 1}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><path strokeLinecap="round" d="M9 6l6 6-6 6" /></svg>
          </button>
        </div>

        {/* 进度指示 */}
        {currentIndex >= 0 && (
          <div className="mt-2 text-center">
            <span className="text-[10px] tabular-nums text-gray-400">
              {currentIndex + 1} / {allParams.length}
            </span>
          </div>
        )}
      </div>

      {/* 参数内容 */}
      <div className="flex-1 overflow-y-auto">
        {/* 启用开关 + 描述 */}
        <div className="px-5 py-4">
          {/* 勾选框行 */}
          <button
            type="button"
            onClick={() => toggleParameterEnabled(focusDef.id)}
            className={`mb-4 flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-all duration-200 ${
              isEnabled
                ? "border-brand-200 bg-brand-50/50"
                : "border-gray-200 bg-gray-50/50 hover:border-gray-300"
            }`}
          >
            <span
              className={`relative flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-[6px] border-2 transition-all duration-200 ${
                isEnabled
                  ? "border-brand-500 bg-brand-500"
                  : "border-gray-300 bg-white"
              }`}
            >
              {isEnabled && (
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3} className="h-3 w-3" style={{ animation: "check-pop 0.2s ease-out" }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </span>
            <span className={`text-xs font-medium ${isEnabled ? "text-brand-700" : "text-gray-500"}`}>
              {isEnabled ? "已启用 — 将编译进 Specification" : "未启用 — 勾选以加入 Specification"}
            </span>
          </button>

          {focusDef.description && (
            <p className="mb-4 text-xs leading-relaxed text-gray-500">
              {focusDef.description}
            </p>
          )}

          {/* 参数控件（禁用时灰显） */}
          <div
            className={`rounded-xl border p-4 transition-all duration-200 ${
              isEnabled
                ? "border-gray-200 bg-gray-50/50"
                : "border-gray-200/50 bg-gray-50/30 opacity-50"
            }`}
          >
            <ParameterControl def={focusDef} />
          </div>

          {/* 当前值 */}
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-gray-500">当前值</span>
            <span className="font-mono font-medium text-gray-800">
              {formatValue(currentValue)}
            </span>
          </div>

          {/* 对比图状态 */}
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-gray-500">对比图</span>
            {hasContrast ? (
              <span className="flex items-center gap-1 text-brand-600">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3 w-3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                可用
              </span>
            ) : (
              <span className="text-gray-400">不可用</span>
            )}
          </div>

          {/* 参数层级 */}
          {focusDef.layer && (
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-gray-500">层级</span>
              <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500">
                {focusDef.layer === "beginner" ? "基础" : focusDef.layer === "advanced" ? "进阶" : "专业"}
              </span>
            </div>
          )}
        </div>

        {/* 约束警告 */}
        <div className="border-t border-gray-200/80 px-5 py-4">
          <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            Constraints
          </div>
          <ConstraintWarnings />
        </div>

        {/* Specification 紧凑预览 */}
        <div className="border-t border-gray-200/80 bg-gray-50/40">
          <div className="px-5 pt-4 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            Specification
          </div>
          <div className="max-h-48 overflow-y-auto px-5 pb-4">
            <pre className="whitespace-pre-wrap font-mono text-[10px] leading-relaxed text-gray-600">
              {spec?.text ?? "正在编译..."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatValue(value: unknown): string {
  if (typeof value === "number") {
    return value <= 1 && value >= 0 && (value * 100) % 1 === 0
      ? `${Math.round(value * 100)}%`
      : String(value);
  }
  if (typeof value === "boolean") return value ? "开" : "关";
  if (Array.isArray(value)) return value.length > 0 ? value.join(", ") : "无";
  return String(value ?? "—");
}
