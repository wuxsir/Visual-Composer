/**
 * ContrastCanvas（浅色主题）
 *
 * 单一参数梯度对比画布。
 */

import { useEffect, useMemo, useState } from "react";
import { useDesignStore } from "@/store";
import { parameterRegistry } from "@/engine/parameter-engine";
import {
  getContrastConfig,
  getContrastableParameterIds,
  type ContrastLevel,
} from "@/data/contrast";
import {
  getContrastImageUrl,
  getExpectedImagePath,
} from "@/utils/contrast-images";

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

export function ContrastCanvas() {
  const contrastParameterId = useDesignStore((s) => s.contrastParameterId);
  const parameters = useDesignStore((s) => s.parameters);
  const setContrastParameter = useDesignStore((s) => s.setContrastParameter);

  const contrastableIds = getContrastableParameterIds();
  const selectedId = contrastParameterId ?? contrastableIds[0] ?? null;
  const [groupRatio, setGroupRatio] = useState<number | null>(null);

  useEffect(() => {
    setGroupRatio(null);
  }, [selectedId]);

  const config = selectedId ? getContrastConfig(selectedId) : undefined;
  const def = selectedId ? parameterRegistry.get(selectedId) : undefined;
  const currentValue = selectedId ? parameters[selectedId] : undefined;

  const selectOptions = useMemo(() => {
    return contrastableIds.map((id) => {
      const d = parameterRegistry.get(id);
      return { id, name: d?.name ?? id };
    });
  }, [contrastableIds]);

  const activeLevelId = config
    ? findActiveLevelId(currentValue, config.levels)
    : null;

  if (!config || !def) {
    return (
      <div className="flex h-full items-center justify-center p-4 text-center text-sm text-gray-400">
        暂无可对比的参数。请在 src/data/contrast/index.ts 中配置对比图档位。
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col p-3">
      {/* 参数选择器 */}
      <div className="mb-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="vc-label">对比参数</label>
          <span className="text-[11px] text-gray-500">
            当前值: <span className="text-brand-600 font-medium">{formatValue(currentValue)}</span>
          </span>
        </div>
        <select
          value={selectedId ?? ""}
          onChange={(e) => setContrastParameter(e.target.value)}
          className="vc-input !py-1.5 !text-xs"
        >
          {selectOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.name}
            </option>
          ))}
        </select>
      </div>

      {/* 参数说明 */}
      {def.description && (
        <p className="mb-2 text-xs text-gray-500">{def.description}</p>
      )}

      {/* 梯度对比图 */}
      <div className="flex flex-1 items-start gap-2 overflow-x-auto pb-2">
        {config.levels.map((level) => {
          const imageUrl = getContrastImageUrl(
            config.imageCategory,
            level.imageKey
          );
          const active = level.id === activeLevelId;

          return (
            <div
              key={level.id}
              className={`flex min-w-[140px] flex-1 shrink-0 flex-col overflow-hidden rounded-lg border transition-all ${
                active
                  ? "border-brand-500 ring-2 ring-brand-100 bg-white"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              {/* 档位标签 */}
              <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
                <span
                  className={`text-xs font-semibold ${
                    active ? "text-brand-700" : "text-gray-700"
                  }`}
                >
                  {level.label}
                </span>
                {active && (
                  <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[9px] font-medium text-white">
                    当前
                  </span>
                )}
              </div>

              {/* 图片区域 */}
              <div
                className="flex items-center justify-center overflow-hidden bg-gray-50 p-2"
                style={{ aspectRatio: groupRatio ?? 1 }}
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${def.name} - ${level.label}`}
                    onLoad={(e) => {
                      if (groupRatio === null) {
                        const img = e.currentTarget;
                        if (img.naturalWidth && img.naturalHeight) {
                          setGroupRatio(
                            img.naturalWidth / img.naturalHeight
                          );
                        }
                      }
                    }}
                    className="h-full w-full rounded-md object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 p-2 text-center">
                    <svg
                      className="mb-1 h-6 w-6 text-gray-400"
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
                    <span className="text-[10px] leading-tight text-gray-500">
                      放入图片到
                    </span>
                    <code className="mt-0.5 block max-w-full break-all text-[9px] text-gray-600">
                      {getExpectedImagePath(config.imageCategory, level.imageKey)}
                    </code>
                  </div>
                )}
              </div>

              {/* 档位说明 */}
              {level.description && (
                <div className="border-t border-gray-100 bg-gray-50/50 px-3 py-1.5 text-center text-[11px] text-gray-500">
                  {level.description}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 提示 */}
      <p className="mt-2 text-center text-[10px] text-gray-400">
        单一变量对比：图中仅该参数不同，其余参数一致。图片放入 src/assets/参数效果对比图/ 目录。
      </p>
    </div>
  );
}
