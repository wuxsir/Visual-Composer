/**
 * ScenePreview
 *
 * 参数化的场景示意图（纯组件）。
 * 接受一组 ParameterValues，渲染对应的视觉示意。
 *
 * 用于 ContrastCanvas 的左右分屏对比：
 * 两侧传入仅有一个参数不同的 values，即可实现单一变量对比。
 *
 * 注意：这是参数可视化辅助，不参与 Specification 编译，也不是真实图片。
 */

import type { ParameterValues } from "@/types";

/** 将色温(0~1)映射为背景色 */
function backgroundColor(warmth: number, dominant: string, brightness: number, saturation: number): string {
  const base: Record<string, [number, number, number]> = {
    "warm-neutral": [240, 232, 220],
    "cool-neutral": [225, 230, 238],
    white: [250, 250, 250],
    black: [30, 30, 32],
    earth: [180, 160, 130],
    pastel: [235, 220, 230],
    jewel: [40, 50, 80],
    neon: [25, 20, 40],
    monochrome: [200, 200, 200],
  };
  const rgb = base[dominant] ?? [240, 232, 220];
  const warmthShift = (warmth - 0.5) * 30;
  const brightnessFactor = 0.5 + brightness * 0.5;
  // 饱和度影响：向灰色（128）靠拢
  const satFactor = 0.3 + saturation * 0.7;
  const apply = (c: number, base: number) =>
    Math.round(Math.min(255, Math.max(0, (c + (base - c) * (1 - satFactor)) * brightnessFactor)));
  const r = apply(rgb[0] + warmthShift, 128);
  const g = apply(rgb[1], 128);
  const b = apply(rgb[2] - warmthShift, 128);
  return `rgb(${r}, ${g}, ${b})`;
}

/** 将位置字符串映射为 CSS 定位百分比 */
function positionToCss(position: string): { x: string; y: string } {
  const map: Record<string, { x: string; y: string }> = {
    center: { x: "50%", y: "50%" },
    left: { x: "25%", y: "50%" },
    right: { x: "75%", y: "50%" },
    top: { x: "50%", y: "25%" },
    bottom: { x: "50%", y: "75%" },
    "upper-left": { x: "30%", y: "30%" },
    "upper-right": { x: "70%", y: "30%" },
    "lower-left": { x: "30%", y: "70%" },
    "lower-right": { x: "70%", y: "70%" },
  };
  return map[position] ?? map.center;
}

function aspectRatioToCss(ratio: string): string {
  return ratio.replace(":", " / ");
}

const LIGHT_ANGLE: Record<string, number> = {
  "upper-left": 135,
  "upper-right": 45,
  top: 90,
  left: 180,
  right: 0,
  bottom: 270,
  front: 90,
  back: 270,
};

/** 确定性伪随机（基于种子），保证两侧渲染一致 */
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

interface ScenePreviewProps {
  parameters: ParameterValues;
  productName?: string;
  /** 尺寸模式：full 填充容器，compact 紧凑 */
  size?: "full" | "compact";
}

export function ScenePreview({ parameters, productName, size = "full" }: ScenePreviewProps) {
  const aspectRatio = String(parameters["canvas.aspectRatio"] ?? "1:1");
  const productScale = Number(parameters["composition.productScale"] ?? 0.65);
  const productPosition = String(parameters["composition.productPosition"] ?? "center");
  const negativeSpace = Number(parameters["composition.negativeSpace"] ?? 0.6);
  const warmth = Number(parameters["color.warmth"] ?? 0.5);
  const brightness = Number(parameters["color.brightness"] ?? 0.6);
  const dominant = String(parameters["color.dominant"] ?? "warm-neutral");
  const saturation = Number(parameters["color.saturation"] ?? 0.4);
  const lightingDir = String(parameters["lighting.direction"] ?? "upper-left");
  const lightingSoftness = Number(parameters["lighting.softness"] ?? 0.7);
  const lightingContrast = Number(parameters["lighting.contrast"] ?? 0.4);
  const propDensity = Number(parameters["props.density"] ?? 0.2);
  const rimLight = Boolean(parameters["lighting.rimLight"] ?? false);

  const bg = backgroundColor(warmth, dominant, brightness, saturation);
  const pos = positionToCss(productPosition);
  const lightAngle = LIGHT_ANGLE[lightingDir] ?? 135;
  const productSize = `${Math.round(productScale * 100)}%`;

  // 阴影柔和度：softness 越高，阴影越虚
  const shadowBlur = 4 + lightingSoftness * 20;
  const shadowOpacity = 0.2 + (1 - lightingSoftness) * 0.3;
  // 对比度：影响整体 filter
  const contrastFilter = 0.8 + lightingContrast * 0.6;

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-gray-200 shadow-lg"
      style={{
        aspectRatio: aspectRatioToCss(aspectRatio),
        background: bg,
        filter: `contrast(${contrastFilter})`,
        maxHeight: size === "full" ? "100%" : "240px",
        maxWidth: "100%",
        width: "auto",
        height: "auto",
        flex: "1 1 auto",
      }}
    >
      {/* 光线方向渐变 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at ${50 + Math.cos((lightAngle * Math.PI) / 180) * 30}% ${50 - Math.sin((lightAngle * Math.PI) / 180) * 30}%, rgba(255,255,255,0.25) 0%, transparent 50%)`,
        }}
      />

      {/* 道具点缀（确定性随机，保证两侧一致） */}
      {propDensity > 0.1 &&
        Array.from({ length: Math.round(propDensity * 8) }).map((_, i) => {
          const r1 = seededRandom(i + 1);
          const r2 = seededRandom(i + 100);
          const r3 = seededRandom(i + 200);
          return (
            <div
              key={i}
              className="absolute rounded-full bg-black/10"
              style={{
                width: `${4 + r1 * 8}px`,
                height: `${4 + r1 * 8}px`,
                left: `${10 + r2 * 80}%`,
                top: `${10 + r3 * 80}%`,
              }}
            />
          );
        })}

      {/* 留白指示框 */}
      <div
        className="absolute rounded border border-dashed border-gray-600/40"
        style={{ inset: `${negativeSpace * 25}%` }}
      />

      {/* 产品方块 */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-md border-2 border-brand-400 bg-brand-500/30"
        style={{
          left: pos.x,
          top: pos.y,
          width: productSize,
          height: productSize,
          maxWidth: "60%",
          maxHeight: "60%",
          aspectRatio: "3 / 4",
          boxShadow: `0 ${4 + lightingSoftness * 8}px ${shadowBlur}px rgba(0,0,0,${shadowOpacity})`,
          borderColor: rimLight ? "#fbbf24" : "#60a5fa",
        }}
      >
        <span className="px-1 text-center text-[10px] font-medium text-white/80">
          {productName || "产品"}
        </span>
      </div>

      {/* 轮廓光指示 */}
      {rimLight && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-md"
          style={{
            left: pos.x,
            top: pos.y,
            width: `calc(${productSize} + 4px)`,
            height: `calc(${productSize} + 4px)`,
            maxWidth: "calc(60% + 4px)",
            maxHeight: "calc(60% + 4px)",
            aspectRatio: "3 / 4",
            boxShadow: "0 0 12px 2px rgba(251, 191, 36, 0.5)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* 光线方向箭头 */}
      <div className="absolute right-2 top-2 text-gray-700/40" title={`光线方向: ${lightingDir}`}>
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          style={{ transform: `rotate(${lightAngle}deg)` }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </div>
    </div>
  );
}
