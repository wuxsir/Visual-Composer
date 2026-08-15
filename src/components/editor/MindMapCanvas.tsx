/**
 * MindMapCanvas
 *
 * 可拖动的无限画布 + 思维导图参数树。
 *
 * 功能：
 * - 鼠标拖拽平移画布
 * - 滚轮缩放
 * - 分类节点 → 展开后分支到参数节点
 * - 每个参数节点带勾选框（启用/禁用）
 * - SVG 贝塞尔曲线连接父子节点
 * - Specification 文档纸张也在画布上
 * - 苹果风格动效与视觉
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { categoryMetadata } from "@/data/categories";
import {
  parameterRegistry,
  isParameterVisible,
} from "@/engine/parameter-engine";
import { useDesignStore } from "@/store";
import { productCategoryGroups, getSubcategories } from "@/data/product-categories";
import { getContrastConfig } from "@/data/contrast";
import { ContrastCanvasCardRow } from "./ContrastCanvasCardRow";
import { ConflictPanel } from "./ConflictPanel";
import { ModuleManager } from "./ModuleManager";
import type { ParameterDefinition } from "@/types";

/* ================================================================
 *  类型与常量
 * ================================================================ */

interface NodePosition {
  x: number;
  y: number;
}

const CATEGORY_X = 120;
const PARAM_X = 420;
const SPEC_PAPER_X = 780;
const CATEGORY_HEIGHT = 56;
const PARAM_HEIGHT = 44;
const CATEGORY_GAP = 16;
const PARAM_GAP = 8;
const BRANCH_GAP = 24;

/* ================================================================
 *  分类图标
 * ================================================================ */

const CATEGORY_ICONS: Record<string, ReactNode> = {
  canvas: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 15h18M9 3v18" strokeOpacity="0.5" /></svg>,
  composition: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="11" rx="1" /><rect x="3" y="14" width="18" height="7" rx="1" /></svg>,
  camera: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><path d="M3 7h4l2-3h6l2 3h4a1 1 0 011 1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V8a1 1 0 011-1z" /><circle cx="12" cy="13" r="4" /></svg>,
  lighting: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" /></svg>,
  environment: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><path d="M3 17l6-4 5 3 4-3 3 2v3H3z" /><circle cx="17" cy="6" r="2" /><path d="M2 21h20" strokeLinecap="round" /></svg>,
  props: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><circle cx="7" cy="10" r="3" /><rect x="13" y="6" width="8" height="8" rx="1.5" /><circle cx="12" cy="19" r="2" /><rect x="4" y="17" width="6" height="4" rx="1" /></svg>,
  color: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c1.5 0 2-1 2-2 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.6.4-1 1-1h2.7c2.9 0 5.3-2.4 5.3-5.3C22 6.22 17.52 2 12 2z" /><circle cx="8.5" cy="10.5" r="1" /><circle cx="12" cy="7" r="1" /><circle cx="15.5" cy="10.5" r="1" /></svg>,
  material: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><path d="M12 2l9 5v10l-9 5-9-5V7z" /><path d="M12 2v20M3 7l9 5 9-5" /></svg>,
  "model": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><circle cx="12" cy="7" r="3" /><path d="M6 21v-2a6 6 0 0112 0v2" strokeLinecap="round" /></svg>,
  "text-layout": <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><path d="M4 6h16M4 10h10M4 14h16M4 18h10" strokeLinecap="round" /></svg>,
};

/* ================================================================
 *  布局计算
 * ================================================================ */

interface LayoutNode {
  id: string;
  type: "category" | "parameter";
  x: number;
  y: number;
  width: number;
  height: number;
  categoryId?: string;
  parentId?: string;
  def?: ParameterDefinition;
}

interface LayoutResult {
  nodes: LayoutNode[];
  connections: { from: NodePosition; to: NodePosition; active: boolean }[];
  totalHeight: number;
}

function computeLayout(
  expandedCategories: Set<string>,
  parameters: Record<string, unknown>,
  enabledParameters: Record<string, boolean>,
  enabledModules: Record<string, boolean>,
): LayoutResult {
  const nodes: LayoutNode[] = [];
  const connections: { from: NodePosition; to: NodePosition; active: boolean }[] = [];
  let y = 60;
  const sortedCats = [...categoryMetadata]
    .sort((a, b) => a.order - b.order)
    .filter((cat) => enabledModules[cat.id] !== false);

  for (const cat of sortedCats) {
    const defs = parameterRegistry.getByCategory(cat.id);
    const visibleDefs = defs.filter((d) => isParameterVisible(d, parameters));

    // 分类节点
    nodes.push({
      id: `cat-${cat.id}`,
      type: "category",
      x: CATEGORY_X,
      y,
      width: 220,
      height: CATEGORY_HEIGHT,
      categoryId: cat.id,
    });

    const catRightEdge = { x: CATEGORY_X + 220, y: y + CATEGORY_HEIGHT / 2 };

    y += CATEGORY_HEIGHT + CATEGORY_GAP;

    if (expandedCategories.has(cat.id)) {
      for (const def of visibleDefs) {
        const paramY = y;
        const isEnabled = !!enabledParameters[def.id];

        nodes.push({
          id: `param-${def.id}`,
          type: "parameter",
          x: PARAM_X,
          y: paramY,
          width: 280,
          height: PARAM_HEIGHT,
          categoryId: cat.id,
          parentId: `cat-${cat.id}`,
          def,
        });

        const paramLeftEdge = { x: PARAM_X, y: paramY + PARAM_HEIGHT / 2 };
        connections.push({
          from: catRightEdge,
          to: paramLeftEdge,
          active: isEnabled,
        });

        y += PARAM_HEIGHT + PARAM_GAP;
      }
      y += BRANCH_GAP;
    } else {
      y += 8;
    }
  }

  return { nodes, connections, totalHeight: y + 100 };
}

/* ================================================================
 *  勾选框
 * ================================================================ */

function Checkbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`relative flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-[6px] border-2 transition-all duration-200 ${
        checked
          ? "border-brand-500 bg-brand-500"
          : "border-gray-300 bg-white hover:border-gray-400"
      }`}
    >
      {checked && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth={3}
          className="h-3 w-3"
          style={{ animation: "check-pop 0.2s ease-out" }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
    </button>
  );
}

/* ================================================================
 *  主组件
 * ================================================================ */

export function MindMapCanvas() {
  const parameters = useDesignStore((s) => s.parameters);
  const enabledParameters = useDesignStore((s) => s.enabledParameters);
  const toggleParameterEnabled = useDesignStore((s) => s.toggleParameterEnabled);
  const contrastParameterId = useDesignStore((s) => s.contrastParameterId);
  const setContrastParameter = useDesignStore((s) => s.setContrastParameter);
  const projectName = useDesignStore((s) => s.projectName);
  const spec = useDesignStore((s) => s.specification);
  const product = useDesignStore((s) => s.product);
  const setProduct = useDesignStore((s) => s.setProduct);
  const meta = useDesignStore((s) => s.meta);
  const setMeta = useDesignStore((s) => s.setMeta);

  // 展开的分类 — 默认全部折叠
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set());

  // 画布平移与缩放
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // 面板拖拽
  const [panelPositions, setPanelPositions] = useState({
    specPaper: { x: SPEC_PAPER_X, y: 60 },
    productInfo: { x: SPEC_PAPER_X, y: 580 },
    conflictPanel: { x: SPEC_PAPER_X, y: 820 },
    moduleManager: { x: SPEC_PAPER_X, y: 1080 },
  });
  const draggingPanel = useRef<{ id: keyof typeof panelPositions; startX: number; startY: number; origX: number; origY: number } | null>(null);

  const handlePanelMouseDown = useCallback((e: React.MouseEvent, panelId: keyof typeof panelPositions) => {
    e.stopPropagation();
    draggingPanel.current = {
      id: panelId,
      startX: e.clientX,
      startY: e.clientY,
      origX: panelPositions[panelId].x,
      origY: panelPositions[panelId].y,
    };
  }, [panelPositions]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!draggingPanel.current) return;
      const dx = (e.clientX - draggingPanel.current.startX) / zoom;
      const dy = (e.clientY - draggingPanel.current.startY) / zoom;
      const id = draggingPanel.current.id;
      setPanelPositions(prev => ({
        ...prev,
        [id]: {
          x: draggingPanel.current!.origX + dx,
          y: draggingPanel.current!.origY + dy,
        },
      }));
    };
    const handleMouseUp = () => { draggingPanel.current = null; };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [zoom]);

  // Specification 复制
  const [copied, setCopied] = useState(false);
  const handleCopySpec = useCallback(() => {
    const text = spec?.text ?? "";
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [spec]);

  // 计算布局
  const enabledModules = useDesignStore((s) => s.enabledModules);
  const layout = useMemo(
    () => computeLayout(expandedCats, parameters, enabledParameters, enabledModules),
    [expandedCats, parameters, enabledParameters, enabledModules],
  );

  // 对比图数据
  const contrastableIds = useMemo(() => {
    return new Set(
      [...parameterRegistry.getAll()]
        .filter((d) => getContrastConfig(d.id))
        .map((d) => d.id),
    );
  }, []);

  const selectedId = contrastParameterId;
  const selectedDef = selectedId ? parameterRegistry.get(selectedId) : undefined;
  const selectedConfig = selectedId ? getContrastConfig(selectedId) : undefined;
  const selectedValue = selectedId ? parameters[selectedId] : undefined;

  const activeLevelId = useMemo(() => {
    if (!selectedConfig || selectedValue === undefined) return null;
    if (typeof selectedValue === "number") {
      let best: { id: string; diff: number } | null = null;
      for (const lv of selectedConfig.levels) {
        if (typeof lv.value === "number") {
          const diff = Math.abs(selectedValue - lv.value);
          if (!best || diff < best.diff) best = { id: lv.id, diff };
        }
      }
      return best?.id ?? null;
    }
    return selectedConfig.levels.find((l) => l.value === selectedValue)?.id ?? null;
  }, [selectedConfig, selectedValue]);

  // ====== 平移与缩放 ======
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // 只在背景上触发拖拽
    if (e.target !== e.currentTarget) return;
    isDragging.current = true;
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setPan({
      x: dragStart.current.panX + dx,
      y: dragStart.current.panY + dy,
    });
  }, []);

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    // 鼠标在面板上时不缩放，让面板内容正常滚动
    if (e.target instanceof Element && e.target.closest("[data-vc-panel]")) {
      return;
    }
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom((z) => {
      const newZoom = Math.min(2, Math.max(0.3, z * delta));
      // 以鼠标位置为中心缩放
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        // 鼠标对应的画布坐标（缩放前）
        const canvasX = (mouseX - pan.x) / z;
        const canvasY = (mouseY - pan.y) / z;
        // 缩放后调整 pan 使同一画布点仍在鼠标下
        setPan({
          x: mouseX - canvasX * newZoom,
          y: mouseY - canvasY * newZoom,
        });
      }
      return newZoom;
    });
  }, [pan.x, pan.y]);

  // 重置视图
  const resetView = () => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  // 初始化时居中
  useLayoutEffect(() => {
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setPan({ x: Math.max(0, (rect.width - 1100) / 2 - 100), y: 20 });
    }
  }, []);

  const toggleCategory = (catId: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  // 启用参数计数
  const enabledCount = useMemo(
    () => Object.values(enabledParameters).filter(Boolean).length,
    [enabledParameters],
  );

  const specText = spec?.text ?? "勾选参数以生成 Specification...";

  return (
    <div className="flex h-full flex-col bg-[#f5f6fa]">
      {/* ====== 顶部工具条 ====== */}
      <div className="flex items-center justify-between border-b border-gray-200/60 bg-white/70 px-5 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold tracking-tight text-gray-800">
            {projectName || "未命名项目"}
          </h1>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
            {enabledCount} 项已启用
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.3, z - 0.1))}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5"><path strokeLinecap="round" d="M5 12h14" /></svg>
          </button>
          <button
            type="button"
            onClick={resetView}
            className="w-10 rounded-lg py-1 text-center text-xs font-medium tabular-nums text-gray-500 transition-colors hover:bg-gray-100"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5"><path strokeLinecap="round" d="M12 5v14M5 12h14" /></svg>
          </button>
          <div className="mx-1.5 h-4 w-px bg-gray-200" />
          <button
            type="button"
            onClick={resetView}
            className="rounded-lg px-2.5 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-100"
          >
            适配
          </button>
        </div>
      </div>

      {/* ====== 可拖动画布 ====== */}
      <div
        ref={canvasRef}
        className="vc-canvas-bg relative flex-1 cursor-grab select-none overflow-hidden active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        {/* 可变换的内容层 */}
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: isDragging.current ? "none" : "transform 0.15s ease-out",
          }}
        >
          {/* SVG 连接层 */}
          <svg
            className="pointer-events-none absolute left-0 top-0"
            width={1200}
            height={layout.totalHeight}
            style={{ overflow: "visible" }}
          >
            {layout.connections.map((conn, i) => {
              const midX = (conn.from.x + conn.to.x) / 2;
              const d = `M ${conn.from.x} ${conn.from.y} C ${midX} ${conn.from.y}, ${midX} ${conn.to.y}, ${conn.to.x} ${conn.to.y}`;
              return (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke={conn.active ? "#3c5df0" : "#d1d5db"}
                  strokeWidth={conn.active ? 2 : 1.5}
                  strokeOpacity={conn.active ? 0.6 : 0.5}
                  style={{ transition: "all 0.3s ease" }}
                />
              );
            })}
          </svg>

          {/* 节点层 */}
          {layout.nodes.map((node) => {
            if (node.type === "category") {
              const cat = categoryMetadata.find((c) => c.id === node.categoryId);
              if (!cat) return null;
              const isExpanded = expandedCats.has(cat.id);
              const catEnabledCount = parameterRegistry
                .getByCategory(cat.id)
                .filter((d) => isParameterVisible(d, parameters))
                .filter((d) => enabledParameters[d.id]).length;

              return (
                <div
                  key={node.id}
                  className="absolute"
                  style={{
                    left: node.x,
                    top: node.y,
                    width: node.width,
                    height: node.height,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="group flex h-full w-full items-center gap-3 rounded-2xl border border-gray-200/80 bg-white/90 px-4 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md"
                  >
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 text-gray-500 transition-colors group-hover:from-brand-50 group-hover:to-brand-100 group-hover:text-brand-500">
                      {CATEGORY_ICONS[cat.id] ?? CATEGORY_ICONS.style}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="text-sm font-semibold text-gray-800">
                        {cat.name}
                      </span>
                      {catEnabledCount > 0 && (
                        <span className="text-[10px] text-brand-500">
                          {catEnabledCount} 项已启用
                        </span>
                      )}
                    </div>
                    <svg
                      className={`h-4 w-4 text-gray-300 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" d="M9 6l6 6-6 6" />
                    </svg>
                  </button>
                </div>
              );
            }

            // 参数节点
            const def = node.def!;
            const isEnabled = !!enabledParameters[def.id];
            const isSelected = selectedId === def.id;
            const hasContrast = contrastableIds.has(def.id);
            const currentValue = parameters[def.id];

            return (
              <div
                key={node.id}
                className="absolute"
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  height: node.height,
                }}
              >
                <div
                  onClick={() => setContrastParameter(def.id)}
                  onMouseDown={(e) => e.stopPropagation()}
                  className={`group flex h-full w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 transition-all duration-200 ${
                    isSelected
                      ? "border-brand-400 bg-white shadow-md ring-2 ring-brand-100"
                      : isEnabled
                        ? "border-brand-200 bg-white shadow-sm hover:shadow-md"
                        : "border-gray-200/60 bg-white/60 hover:border-gray-300 hover:bg-white"
                  }`}
                >
                  <Checkbox
                    checked={isEnabled}
                    onChange={() => toggleParameterEnabled(def.id)}
                  />

                  <div className="flex min-w-0 flex-1 flex-col">
                    <span
                      className={`truncate text-[13px] font-medium transition-colors ${
                        isEnabled ? "text-gray-800" : "text-gray-400"
                      }`}
                    >
                      {def.name}
                    </span>
                    {isEnabled && currentValue !== undefined && (
                      <span className="text-[10px] tabular-nums text-gray-400">
                        {formatVal(currentValue)}
                      </span>
                    )}
                  </div>

                  {hasContrast && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      className={`h-3.5 w-3.5 flex-shrink-0 ${isEnabled ? "text-brand-400" : "text-gray-300"}`}
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <circle cx="9" cy="11" r="1.5" />
                      <path d="M21 15l-5-5L5 19" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </div>
            );
          })}

          {/* ====== 产品信息卡片（可拖拽） ====== */}
          <div
            className="absolute"
            data-vc-panel
            style={{
              left: panelPositions.productInfo.x,
              top: panelPositions.productInfo.y,
              width: 380,
            }}
          >
            <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
              <div
                className="flex cursor-grab items-center gap-2.5 border-b border-gray-100 px-5 py-3.5 active:cursor-grabbing"
                onMouseDown={(e) => handlePanelMouseDown(e, "productInfo")}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-50 to-orange-100 text-amber-500">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4"><path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                </span>
                <div>
                  <div className="text-sm font-semibold text-gray-900">产品信息</div>
                  <div className="text-[10px] text-gray-400">产品主体与生成目标</div>
                </div>
              </div>

              <div
                className="space-y-3 p-5"
                onMouseDown={(e) => e.stopPropagation()}
              >
                {/* 产品名称 */}
                <div>
                  <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-gray-400">产品名称</label>
                  <input
                    type="text"
                    value={product.name}
                    onChange={(e) => setProduct({ name: e.target.value })}
                    placeholder="例如：丝绒香水 50ml"
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 outline-none transition-all placeholder:text-gray-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100/40"
                  />
                </div>

                {/* 产品类目 + 子品类 */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-gray-400">产品类目</label>
                    <select
                      value={product.category}
                      onChange={(e) => {
                        const newCategory = e.target.value;
                        const subs = getSubcategories(newCategory);
                        setProduct({
                          category: newCategory,
                          subcategory: subs[0]?.id ?? "",
                        });
                      }}
                      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 outline-none transition-all focus:border-brand-400 focus:ring-2 focus:ring-brand-100/40"
                    >
                      {productCategoryGroups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-gray-400">产品子品类</label>
                    <select
                      value={product.subcategory ?? ""}
                      onChange={(e) => setProduct({ subcategory: e.target.value })}
                      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 outline-none transition-all focus:border-brand-400 focus:ring-2 focus:ring-brand-100/40"
                    >
                      {getSubcategories(product.category).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 数量 + 标识保持 */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-gray-400">数量</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={product.count}
                      onChange={(e) => setProduct({ count: Math.max(1, Number(e.target.value)) })}
                      className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 outline-none transition-all focus:border-brand-400 focus:ring-2 focus:ring-brand-100/40"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-gray-400">标识保持</label>
                    <select
                      value={product.identityPreservation}
                      onChange={(e) => setProduct({ identityPreservation: e.target.value as "strict" | "loose" | "none" })}
                      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 outline-none transition-all focus:border-brand-400 focus:ring-2 focus:ring-brand-100/40"
                    >
                      <option value="strict">严格保持</option>
                      <option value="loose">宽松</option>
                      <option value="none">不限制</option>
                    </select>
                  </div>
                </div>

                {/* 视觉优先级 + 目标模型 */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-gray-400">视觉优先级</label>
                    <select
                      value={meta.visualPriority}
                      onChange={(e) => setMeta({ visualPriority: e.target.value as typeof meta.visualPriority })}
                      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 outline-none transition-all focus:border-brand-400 focus:ring-2 focus:ring-brand-100/40"
                    >
                      <option value="product-first">产品优先</option>
                      <option value="atmosphere-first">氛围优先</option>
                      <option value="composition-first">构图优先</option>
                      <option value="balanced">均衡</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-gray-400">目标模型</label>
                    <select
                      value={meta.targetModel}
                      onChange={(e) => setMeta({ targetModel: e.target.value })}
                      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 outline-none transition-all focus:border-brand-400 focus:ring-2 focus:ring-brand-100/40"
                    >
                      <option value="generic">通用</option>
                      <option value="flux">Flux</option>
                      <option value="sdxl">SDXL</option>
                      <option value="midjourney">Midjourney</option>
                      <option value="imagen">Imagen</option>
                      <option value="other">其他</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ====== 冲突检测面板（可拖拽） ====== */}
          <div
            className="absolute"
            data-vc-panel
            style={{
              left: panelPositions.conflictPanel.x,
              top: panelPositions.conflictPanel.y,
              width: 380,
            }}
          >
            <div
              onMouseDown={(e) => handlePanelMouseDown(e, "conflictPanel")}
            >
              <ConflictPanel />
            </div>
          </div>

          {/* ====== 模块管理面板（可拖拽） ====== */}
          <div
            className="absolute"
            data-vc-panel
            style={{
              left: panelPositions.moduleManager.x,
              top: panelPositions.moduleManager.y,
              width: 380,
            }}
          >
            <div
              onMouseDown={(e) => handlePanelMouseDown(e, "moduleManager")}
            >
              <ModuleManager />
            </div>
          </div>

          {/* ====== Specification 文档纸张（可拖拽） ====== */}
          <div
            className="absolute"
            data-vc-panel
            style={{
              left: panelPositions.specPaper.x,
              top: panelPositions.specPaper.y,
              width: 380,
            }}
          >
            <div className="vc-spec-paper overflow-hidden rounded-2xl bg-white">
              {/* 纸张头部 — 可拖拽 */}
              <div
                className="flex cursor-grab items-center justify-between border-b border-gray-100 px-6 py-4 active:cursor-grabbing"
                onMouseDown={(e) => handlePanelMouseDown(e, "specPaper")}
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-white">
                    V
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      Specification
                    </div>
                    <div className="text-[10px] text-gray-400">
                      {enabledCount} 项参数
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {spec && (
                    <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-600">
                      {spec.fragments.length} fragments
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleCopySpec}
                    className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all ${
                      copied
                        ? "bg-green-50 text-green-500"
                        : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    }`}
                    title="复制 Specification"
                  >
                    {copied ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-3.5 w-3.5"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 012-2h10" /></svg>
                    )}
                  </button>
                </div>
              </div>

              {/* 纸张内容 */}
              <div className="max-h-[420px] overflow-y-auto px-6 py-4">
                {enabledCount === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <svg className="mb-3 h-10 w-10 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-xs text-gray-400">勾选参数节点</p>
                    <p className="text-xs text-gray-400">即可生成 Specification</p>
                  </div>
                ) : (
                  <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-gray-700">
                    {specText}
                  </pre>
                )}
              </div>

              {/* 纸张底部 */}
              <div className="flex items-center justify-between border-t border-gray-100 px-6 py-2.5">
                <span className="text-[10px] text-gray-400">
                  {spec ? new Date(spec.compiledAt).toLocaleTimeString("zh-CN") : "—"}
                </span>
                <span className="text-[10px] text-gray-300">Visual Composer</span>
              </div>
            </div>
          </div>
        </div>

        {/* 拖拽提示（空状态） */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/5 px-3 py-1 text-[10px] text-gray-400">
          拖拽画布平移 · 滚轮缩放 · 点击模块展开 · 勾选启用参数 · 拖拽面板头部移动
        </div>
      </div>

      {/* ====== 底部对比图 ====== */}
      <ContrastCanvasCardRow
        selectedId={selectedId}
        config={selectedConfig}
        def={selectedDef}
        currentValue={selectedValue}
        activeLevelId={activeLevelId}
      />
    </div>
  );
}

/* ================================================================
 *  辅助函数
 * ================================================================ */

function formatVal(value: unknown): string {
  if (typeof value === "number") {
    return value <= 1 && value >= 0 && (value * 100) % 1 === 0
      ? `${Math.round(value * 100)}%`
      : String(value);
  }
  if (typeof value === "boolean") return value ? "开" : "关";
  if (Array.isArray(value)) return value.length > 0 ? value.join(", ") : "无";
  return String(value ?? "—");
}
