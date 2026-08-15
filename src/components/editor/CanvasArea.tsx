/**
 * CanvasArea
 *
 * 中间画布区：保留浅网格背景，中央展示一张"Specification 文档纸张"。
 * 底部保留梯度对比图横排。
 *
 * 结构：
 * ┌───────────────────────────────────────┐
 * │  工具条  [缩放]          [项目名]     │
 * ├───────────────────────────────────────┤
 * │       vc-canvas-bg（浅网格）           │
 * │   ┌─────────────────────────────┐     │
 * │   │  ┌─ Specification Paper ─┐  │     │
 * │   │  │  项目名（标题）        │  │     │
 * │   │  │  ─────────────────    │  │     │
 * │   │  │  SUBJECT: ...         │  │     │
 * │   │  │  COMPOSITION: ...     │  │     │
 * │   │  │  LIGHTING: ...        │  │     │
 * │   │  │  ...                  │  │     │
 * │   │  └───────────────────────┘  │     │
 * │   └─────────────────────────────┘     │
 * ├───────────────────────────────────────┤
 * │  梯度对比图横排（参数对比）            │
 * └───────────────────────────────────────┘
 */

import { useState } from "react";
import { useDesignStore } from "@/store";
import { ContrastCanvasCardRow } from "./ContrastCanvasCardRow";
import { parameterRegistry } from "@/engine/parameter-engine";
import {
  getContrastConfig,
  getContrastableParameterIds,
  type ContrastLevel,
} from "@/data/contrast";

function findActiveLevelId(
  currentValue: unknown,
  levels: ContrastLevel[]
): string | null {
  if (typeof currentValue === "number") {
    let best: ContrastLevel | null = null;
    let bestDiff = Infinity;
    for (const lv of levels) {
      if (typeof lv.value === "number") {
        const diff = Math.abs(currentValue - lv.value);
        if (diff < bestDiff) {
          bestDiff = diff;
          best = lv;
        }
      }
    }
    return best?.id ?? null;
  }
  const hit = levels.find((lv) => lv.value === currentValue);
  return hit?.id ?? null;
}

export function CanvasArea() {
  const contrastParameterId = useDesignStore((s) => s.contrastParameterId);
  const parameters = useDesignStore((s) => s.parameters);
  const projectName = useDesignStore((s) => s.projectName);
  const spec = useDesignStore((s) => s.specification);

  const contrastableIds = getContrastableParameterIds();
  const selectedId = contrastParameterId ?? contrastableIds[0] ?? null;

  const config = selectedId ? getContrastConfig(selectedId) : undefined;
  const def = selectedId ? parameterRegistry.get(selectedId) : undefined;
  const currentValue = selectedId ? parameters[selectedId] : undefined;
  const activeLevelId = config
    ? findActiveLevelId(currentValue, config.levels)
    : null;

  const [zoom, setZoom] = useState(1);

  const specText = spec?.text ?? "正在编译 Specification...";

  return (
    <div className="flex h-full flex-col bg-[#fafafa]">
      {/* 顶部工具条 */}
      <div className="flex items-center justify-between border-b border-gray-200/80 bg-white/80 px-4 py-2 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-4 w-4 text-gray-400">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <path d="M14 2v6h6" strokeLinecap="round" />
          </svg>
          <span className="font-medium text-gray-600">{projectName || "未命名项目"}</span>
          <span className="text-gray-300">·</span>
          <span>Visual Specification</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
            className="flex h-7 w-7 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5"><path strokeLinecap="round" d="M5 12h14" /></svg>
          </button>
          <span className="w-10 text-center text-xs font-medium tabular-nums text-gray-500">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
            className="flex h-7 w-7 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5"><path strokeLinecap="round" d="M12 5v14M5 12h14" /></svg>
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="ml-1 rounded-md px-2 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-100"
          >
            适配
          </button>
        </div>
      </div>

      {/* 画布主区域：浅网格背景 + 中央文档纸张 */}
      <div className="vc-canvas-bg relative flex flex-1 items-center justify-center overflow-auto p-8">
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
          }}
        >
          {/* Specification 文档纸张 */}
          <div className="vc-spec-paper w-[420px] overflow-hidden rounded-lg bg-white shadow-xl ring-1 ring-black/5">
            {/* 纸张头部 */}
            <div className="flex items-center justify-between border-b border-gray-100 px-7 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-white">
                  V
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">
                    {projectName || "未命名项目"}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    Visual Specification
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {spec && (
                  <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-600">
                    {spec.fragments.length} fragments
                  </span>
                )}
              </div>
            </div>

            {/* 纸张内容：Specification 文本 */}
            <div className="max-h-[480px] overflow-y-auto px-7 py-5">
              <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-gray-700">
                {specText}
              </pre>
            </div>

            {/* 纸张底部 */}
            <div className="flex items-center justify-between border-t border-gray-100 px-7 py-3">
              <div className="text-[10px] text-gray-400">
                {spec
                  ? `Compiled at ${new Date(spec.compiledAt).toLocaleTimeString("zh-CN")}`
                  : "—"}
              </div>
              <div className="text-[10px] text-gray-400">
                Visual Composer
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 底部：梯度对比图横排 */}
      <ContrastCanvasCardRow
        selectedId={selectedId}
        config={config}
        def={def}
        currentValue={currentValue}
        activeLevelId={activeLevelId}
      />
    </div>
  );
}
