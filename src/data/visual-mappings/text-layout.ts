/**
 * 文字版式模块画面感映射
 *
 * 通用映射：不依赖产品子品类。
 * 重点：AI 不生成文字，但需要预留版式空间。
 */

import type { VisualPhraseFn } from "./types";

// ========== textLayout.regionCount ==========
export const textLayoutRegionCountVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  switch (v) {
    case "0": return "";
    case "1": return "reserve space for one text region";
    case "2": return "reserve space for two text regions";
    case "3+": return "reserve ample space for multiple text regions";
    default: return "";
  }
};

// ========== textLayout.mainPosition ==========
export const textLayoutMainPositionVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const positionMap: Record<string, string> = {
    "upper-left": "upper-left area",
    "upper-center": "top center area",
    "upper-right": "upper-right area",
    "middle-left": "left side",
    "center": "center",
    "middle-right": "right side",
    "lower-left": "lower-left area",
    "lower-center": "bottom center area",
    "lower-right": "lower-right area",
  };
  const pos = positionMap[v] ?? "designated area";
  return `main text positioned in ${pos}`;
};

// ========== textLayout.coverage ==========
export const textLayoutCoverageVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.1) return "minimal text overlay, product fully unobstructed";
  if (v <= 0.25) return "light text presence, small overlay area";
  if (v <= 0.4) return "moderate text area, leaving product clearly visible";
  if (v <= 0.6) return "substantial text coverage, product partially overlaid";
  return "heavy text coverage, product partially obscured by text blocks";
};

// ========== textLayout.logoSize ==========
export const textLayoutLogoSizeVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.1) return "no visible logo space needed";
  if (v <= 0.3) return "small logo space in corner";
  if (v <= 0.5) return "medium logo placement area";
  if (v <= 0.75) return "prominent logo area";
  return "large dominant logo space";
};

// ========== textLayout.tagCount ==========
export const textLayoutTagCountVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  switch (v) {
    case "0": return "no selling-point tags";
    case "1": return "space for one selling-point tag";
    case "2": return "space for two selling-point tags";
    case "3": return "space for three selling-point tags";
    case "4+": return "space for multiple selling-point tags scattered around product";
    default: return "";
  }
};

// ========== textLayout.productDistance ==========
export const textLayoutProductDistanceVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "text directly adjacent to product, touching edges";
  if (v <= 0.4) return "text close to product with small gap";
  if (v <= 0.6) return "text at moderate distance from product";
  if (v <= 0.8) return "text well-separated from product";
  return "text far from product, clear spatial separation";
};

// ========== textLayout.safeMargin ==========
export const textLayoutSafeMarginVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.03) return "content extends to frame edges";
  if (v <= 0.08) return "narrow safe margin around edges";
  if (v <= 0.12) return "standard safe margin, content kept away from edges";
  return "generous safe margin, content centered with wide border";
};
