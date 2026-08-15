/**
 * WeightPool
 *
 * 模块级权重池：0-100 的条形轨道，已启用模块（分类）以可拖拽的
 * 圆角正方形图标呈现。固定在顶部面板，不在画布上。
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useDesignStore } from "@/store";
import { categoryMetadata } from "@/data/categories";

const BAR_HEIGHT = 40;

/** 模块图标 */
const MODULE_ICONS: Record<string, ReactNode> = {
  canvas: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 15h18M9 3v18" strokeOpacity="0.5" /></svg>,
  composition: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="11" rx="1" /><rect x="3" y="14" width="18" height="7" rx="1" /></svg>,
  camera: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><path d="M3 7h4l2-3h6l2 3h4a1 1 0 011 1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V8a1 1 0 011-1z" /><circle cx="12" cy="13" r="4" /></svg>,
  lighting: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" /></svg>,
  environment: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><path d="M3 17l6-4 5 3 4-3 3 2v3H3z" /><circle cx="17" cy="6" r="2" /><path d="M2 21h20" strokeLinecap="round" /></svg>,
  props: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><circle cx="7" cy="10" r="3" /><rect x="13" y="6" width="8" height="8" rx="1.5" /><circle cx="12" cy="19" r="2" /><rect x="4" y="17" width="6" height="4" rx="1" /></svg>,
  color: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c1.5 0 2-1 2-2 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.6.4-1 1-1h2.7c2.9 0 5.3-2.4 5.3-5.3C22 6.22 17.52 2 12 2z" /><circle cx="8.5" cy="10.5" r="1" /><circle cx="12" cy="7" r="1" /><circle cx="15.5" cy="10.5" r="1" /></svg>,
  material: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><path d="M12 2l9 5v10l-9 5-9-5V7z" /><path d="M12 2v20M3 7l9 5 9-5" /></svg>,
  style: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4-6.2-4.5-6.2 4.5 2.4-7.4L2 9.4h7.6z" /></svg>,
  mood: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><path d="M3 12a9 9 0 1018 0 9 9 0 00-18 0z" /><path d="M8 14s1.5 2 4 2 4-2 4-2" strokeLinecap="round" /><circle cx="9" cy="10" r="0.8" fill="currentColor" /><circle cx="15" cy="10" r="0.8" fill="currentColor" /></svg>,
};

/** 模块颜色 */
const MODULE_COLORS: Record<string, { bg: string; text: string; dot: string; border: string }> = {
  canvas:       { bg: "bg-blue-50",    text: "text-blue-600",    dot: "bg-blue-400",    border: "border-blue-300" },
  composition:  { bg: "bg-purple-50",  text: "text-purple-600",  dot: "bg-purple-400",  border: "border-purple-300" },
  camera:       { bg: "bg-cyan-50",    text: "text-cyan-600",    dot: "bg-cyan-400",    border: "border-cyan-300" },
  lighting:     { bg: "bg-amber-50",   text: "text-amber-600",   dot: "bg-amber-400",   border: "border-amber-300" },
  environment:  { bg: "bg-green-50",   text: "text-green-600",   dot: "bg-green-400",   border: "border-green-300" },
  props:        { bg: "bg-orange-50",  text: "text-orange-600",  dot: "bg-orange-400",  border: "border-orange-300" },
  color:        { bg: "bg-pink-50",    text: "text-pink-600",    dot: "bg-pink-400",    border: "border-pink-300" },
  material:     { bg: "bg-indigo-50",  text: "text-indigo-600",  dot: "bg-indigo-400",  border: "border-indigo-300" },
  style:        { bg: "bg-teal-50",    text: "text-teal-600",    dot: "bg-teal-400",    border: "border-teal-300" },
  mood:         { bg: "bg-rose-50",    text: "text-rose-600",    dot: "bg-rose-400",    border: "border-rose-300" },
};

export function WeightPool() {
  const priorities = useDesignStore((s) => s.priorities);
  const setParameterPriority = useDesignStore((s) => s.setParameterPriority);

  const barRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // 已启用模块列表
  const modules = Object.entries(priorities)
    .map(([catId, weight]) => {
      const cat = categoryMetadata.find((c) => c.id === catId);
      if (!cat) return null;
      return {
        catId,
        weight,
        name: cat.name,
        icon: MODULE_ICONS[catId],
        colors: MODULE_COLORS[catId] ?? MODULE_COLORS.style,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => a.weight - b.weight);

  // 拖拽逻辑
  const handleMouseDown = useCallback(
    (e: React.MouseEvent, catId: string) => {
      e.stopPropagation();
      e.preventDefault();
      setDraggingId(catId);
    },
    [],
  );

  useEffect(() => {
    if (!draggingId) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!barRef.current) return;
      const rect = barRef.current.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, relativeX / rect.width));
      const weight = Math.round(ratio * 100);
      setParameterPriority(draggingId, weight);
    };

    const handleMouseUp = () => {
      setDraggingId(null);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [draggingId, setParameterPriority]);

  if (modules.length === 0) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 text-xs text-gray-400">
        <svg className="h-4 w-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.4}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h12M3 12h18M3 18h6" />
        </svg>
        <span>勾选参数启用模块后，权重池将显示模块标记</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 px-4 py-2">
      {/* 标签 */}
      <div className="flex flex-shrink-0 items-center gap-1.5">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5 text-brand-500">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h12M3 12h18M3 18h6" />
        </svg>
        <span className="text-[11px] font-semibold text-gray-600">权重池</span>
        <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[9px] tabular-nums text-gray-500">
          {modules.length}
        </span>
      </div>

      {/* 轨道容器 */}
      <div className="relative flex-1" style={{ minWidth: 300 }}>
        {/* 标签层 */}
        <div className="relative" style={{ height: 28 }}>
          {modules.map((mod) => {
            const isDragging = draggingId === mod.catId;
            return (
              <div
                key={mod.catId}
                className="absolute bottom-0 flex flex-col items-center"
                style={{
                  left: `${mod.weight}%`,
                  transform: "translateX(-50%)",
                  zIndex: isDragging ? 50 : 10,
                }}
              >
                <span
                  className={`whitespace-nowrap rounded-md px-1.5 py-0.5 text-[9px] font-medium transition-all ${
                    isDragging
                      ? `${mod.colors.bg} ${mod.colors.text} shadow-md`
                      : "text-gray-400"
                  }`}
                >
                  {mod.name}
                </span>
                <div className={`h-2 w-px ${mod.colors.dot}`} style={{ opacity: 0.3 }} />
              </div>
            );
          })}
        </div>

        {/* 轨道 */}
        <div
          ref={barRef}
          className="relative"
          style={{ height: BAR_HEIGHT }}
        >
          {/* 轨道背景 */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "linear-gradient(to right, #f3f4f6 0%, #e0e7ff 50%, #c7d2fe 100%)",
            }}
          />

          {/* 刻度 */}
          {[0, 25, 50, 75, 100].map((v) => (
            <div
              key={v}
              className="absolute top-0 flex h-full flex-col items-center justify-end pb-0.5"
              style={{ left: `${v}%`, transform: "translateX(-50%)" }}
            >
              <div className="h-2 w-px bg-gray-300/40" />
              <span className="text-[8px] tabular-nums text-gray-300">{v}</span>
            </div>
          ))}

          {/* 模块标记 — 圆角正方形 */}
          {modules.map((mod) => {
            const isDragging = draggingId === mod.catId;
            return (
              <div
                key={mod.catId}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${mod.weight}%`,
                  zIndex: isDragging ? 100 : 20,
                }}
              >
                <div
                  onMouseDown={(e) => handleMouseDown(e, mod.catId)}
                  className={`flex h-7 w-7 cursor-grab items-center justify-center rounded-lg border-2 shadow-sm transition-all duration-150 active:cursor-grabbing ${mod.colors.bg} ${mod.colors.border} ${mod.colors.text} ${
                    isDragging
                      ? "scale-125 shadow-lg ring-4 ring-brand-100"
                      : "hover:scale-110 hover:shadow-md"
                  }`}
                  title={`${mod.name}: ${mod.weight}`}
                >
                  {mod.icon}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 提示 */}
      <span className="flex-shrink-0 text-[9px] text-gray-300">拖动调整模块优先级</span>
    </div>
  );
}
