/**
 * ConflictPanel
 *
 * 冲突检测提示面板：显示当前检测到的模块冲突及解决结果。
 * 固定在画布右侧（可拖拽），与 Spec 纸张并排。
 */

import { useDesignStore } from "@/store";
import type { ConflictResult } from "@/engine/conflict-engine";

const SEVERITY_STYLES = {
  warning: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: "text-amber-500",
    label: "text-amber-700",
    labelBg: "bg-amber-100",
  },
  error: {
    bg: "bg-red-50",
    border: "border-red-200",
    icon: "text-red-500",
    label: "text-red-700",
    labelBg: "bg-red-100",
  },
};

function ConflictCard({ conflict }: { conflict: ConflictResult }) {
  const style = SEVERITY_STYLES[conflict.severity];

  return (
    <div className={`rounded-xl border ${style.border} ${style.bg} p-3`}>
      {/* 标题行 */}
      <div className="mb-1.5 flex items-start gap-2">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          className={`mt-0.5 h-4 w-4 flex-shrink-0 ${style.icon}`}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
          />
        </svg>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-gray-800">
              {conflict.ruleName}
            </span>
            <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-medium ${style.labelBg} ${style.label}`}>
              {conflict.severity === "warning" ? "警告" : "错误"}
            </span>
            {conflict.resolved && (
              <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[9px] font-medium text-green-700">
                已解决
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[10px] text-gray-500">
            {conflict.description}
          </p>
        </div>
      </div>

      {/* 模块标签 */}
      <div className="mb-1.5 flex items-center gap-1">
        {conflict.modules.map((mod, i) => (
          <span key={i} className="flex items-center gap-1">
            <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[9px] font-medium text-gray-600 ring-1 ring-gray-200">
              {mod}
            </span>
            {i < conflict.modules.length - 1 && (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3 w-3 text-gray-300">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16l-4-4m0 0l4-4m-4 4h18" />
              </svg>
            )}
          </span>
        ))}
      </div>

      {/* 解决结果 */}
      {conflict.resolution && (
        <div className="rounded-lg bg-white/60 px-2.5 py-1.5">
          <div className="flex items-center gap-1.5 text-[10px]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3 w-3 text-green-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-gray-600">
              <span className="font-medium text-green-700">{conflict.resolution.winningModule}</span>
              {" 胜出 → "}
              <span className="text-gray-500">{conflict.resolution.losingModule}</span>
              {" 被覆盖"}
            </span>
          </div>
          {conflict.resolution.overriddenParameter !== "(none)" && (
            <div className="mt-1 flex items-center gap-1 text-[9px] text-gray-400">
              <span className="font-mono">{conflict.resolution.overriddenParameter}</span>
              <span>:</span>
              <span className="text-gray-400 line-through">
                {String(conflict.resolution.originalValue)}
              </span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-2.5 w-2.5 text-gray-300">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
              <span className="font-medium text-green-600">
                {String(conflict.resolution.newValue)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ConflictPanel() {
  const conflictResults = useDesignStore((s) => s.conflictResults);

  if (conflictResults.length === 0) {
    return null;
  }

  const resolvedCount = conflictResults.filter((c) => c.resolved).length;
  const unresolvedCount = conflictResults.length - resolvedCount;

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
      {/* 头部 */}
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-50 to-orange-100 text-amber-500">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </span>
          <div>
            <div className="text-sm font-semibold text-gray-800">冲突检测</div>
            <div className="text-[10px] text-gray-400">
              {resolvedCount} 已解决
              {unresolvedCount > 0 && ` · ${unresolvedCount} 待处理`}
            </div>
          </div>
        </div>
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] tabular-nums text-gray-500">
          {conflictResults.length}
        </span>
      </div>

      {/* 冲突列表 */}
      <div className="max-h-[300px] space-y-2 overflow-y-auto p-3">
        {conflictResults.map((c) => (
          <ConflictCard key={c.ruleId} conflict={c} />
        ))}
      </div>
    </div>
  );
}
