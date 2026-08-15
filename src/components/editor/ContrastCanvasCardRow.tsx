/**
 * ContrastCanvasCardRow
 *
 * 画布底部的梯度对比图卡片横排（精炼版）。
 */

import type { ParameterDefinition } from "@/types";
import type { ContrastConfig } from "@/data/contrast";
import {
  getContrastImageUrl,
  getExpectedImagePath,
} from "@/utils/contrast-images";

interface Props {
  selectedId: string | null;
  config: ContrastConfig | undefined;
  def: ParameterDefinition | undefined;
  currentValue: unknown;
  activeLevelId: string | null;
}

export function ContrastCanvasCardRow({
  config,
  def,
  activeLevelId,
}: Props) {
  if (!config || !def) {
    return (
      <div className="border-t border-gray-200/80 bg-white/60 px-4 py-3 text-center text-[11px] text-gray-400">
        当前参数暂无对比图
      </div>
    );
  }

  return (
    <div className="border-t border-gray-200/80 bg-white px-4 py-3">
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="vc-label">梯度对比</span>
          <span className="text-[11px] text-gray-500">
            {def.name}
          </span>
        </div>
        <span className="text-[10px] tabular-nums text-gray-400">
          {config.levels.length} 档位
        </span>
      </div>

      <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
        {config.levels.map((level) => {
          const imageUrl = getContrastImageUrl(
            config.imageCategory,
            level.imageKey
          );
          const active = level.id === activeLevelId;

          return (
            <div
              key={level.id}
              className={`group flex w-[120px] flex-shrink-0 flex-col overflow-hidden rounded-xl border transition-all duration-150 ${
                active
                  ? "border-brand-400 shadow-sm shadow-brand-100 ring-1 ring-brand-200/50"
                  : "border-gray-200/80 hover:border-gray-300 hover:shadow-sm"
              }`}
            >
              <div className="relative aspect-square overflow-hidden border-b border-gray-100 bg-gray-50">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${def.name} - ${level.label}`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-1.5 text-center">
                    <svg
                      className="h-5 w-5 text-gray-300"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 3.75h16.5a1.5 1.5 0 011.5 1.5v13.5a1.5 1.5 0 01-1.5 1.5H3.75a1.5 1.5 0 01-1.5-1.5V5.25a1.5 1.5 0 011.5-1.5z"
                      />
                    </svg>
                    <code className="mt-1 block text-[8px] text-gray-400 break-all leading-tight">
                      {getExpectedImagePath(
                        config.imageCategory,
                        level.imageKey
                      )}
                    </code>
                  </div>
                )}

                {active && (
                  <div className="absolute right-1.5 top-1.5 rounded-full bg-brand-500 px-2 py-0.5 text-[9px] font-medium text-white shadow-sm">
                    当前
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span
                  className={`text-[11px] font-medium ${
                    active ? "text-brand-700" : "text-gray-600"
                  }`}
                >
                  {level.label}
                </span>
                {typeof level.value === "number" && (
                  <span className="text-[10px] tabular-nums text-gray-400">
                    {Math.round(level.value * 100)}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
