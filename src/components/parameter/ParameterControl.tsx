/**
 * ParameterControl
 * 对应 ARCHITECTURE.md 第 52 节
 *
 * 根据参数定义的 type / uiHint 自动选择合适的控件。
 * 数据驱动：新增参数类型只需扩展此分发器，不修改面板逻辑。
 */

import type { ParameterDefinition } from "@/types";
import { useDesignStore } from "@/store";
import { Slider, Toggle, SegmentedControl, CardSelect, ChipSelect } from "@/components/common";

interface ParameterControlProps {
  def: ParameterDefinition;
}

export function ParameterControl({ def }: ParameterControlProps) {
  const value = useDesignStore((s) => s.parameters[def.id]);
  const setParameter = useDesignStore((s) => s.setParameter);
  const setContrastParameter = useDesignStore((s) => s.setContrastParameter);

  const handleChange = (v: unknown) => {
    setParameter(def.id, v);
    // 调节任意参数时自动聚焦到该参数
    setContrastParameter(def.id);
  };

  // 根据 uiHint 优先选择控件，否则按 type 推断
  switch (def.uiHint ?? def.type) {
    case "toggle":
      return (
        <Toggle
          checked={Boolean(value)}
          onChange={handleChange}
        />
      );

    case "slider":
      return (
        <Slider
          value={Number(value ?? def.min ?? 0)}
          min={def.min ?? 0}
          max={def.max ?? 1}
          step={def.step ?? 0.05}
          onChange={handleChange}
          formatLabel={(v) => qualitativeLabel(v)}
        />
      );

    case "segmented":
      return (
        <SegmentedControl
          options={def.options ?? []}
          value={value as string | number}
          onChange={handleChange}
        />
      );

    case "card":
      return (
        <CardSelect
          options={def.options ?? []}
          value={value as string | number}
          onChange={handleChange}
        />
      );

    case "chips":
      return (
        <ChipSelect
          options={def.options ?? []}
          values={Array.isArray(value) ? value : []}
          onChange={handleChange}
        />
      );

    case "color-picker":
      return (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={String(value ?? "#ffffff")}
            onChange={(e) => handleChange(e.target.value)}
            className="h-7 w-10 cursor-pointer rounded-md border border-gray-300 bg-transparent"
          />
          <span className="font-mono text-xs text-gray-600">
            {String(value ?? "")}
          </span>
        </div>
      );

    case "scale-selector":
      // 视觉化比例选择器：用 segmented 展示带数值的选项
      return (
        <SegmentedControl
          options={def.options ?? []}
          value={value as string | number}
          onChange={handleChange}
        />
      );

    case "2d-selector":
      // 2D 位置选择器：用 segmented 简化实现（未来可替换为真正的 2D 网格）
      return (
        <SegmentedControl
          options={def.options ?? []}
          value={value as string | number}
          onChange={handleChange}
        />
      );

    default:
      return (
        <input
          type="text"
          value={String(value ?? "")}
          onChange={(e) => handleChange(e.target.value)}
          className="vc-input"
        />
      );
  }
}

/** 将 0~1 数值映射为定性中文标签 */
function qualitativeLabel(v: number): string {
  if (v <= 0.1) return "极低";
  if (v <= 0.3) return "低";
  if (v <= 0.5) return "中下";
  if (v <= 0.7) return "中上";
  if (v <= 0.9) return "高";
  return "极高";
}
