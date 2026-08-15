/**
 * ParameterPanel
 * 对应 ARCHITECTURE.md 第 51-52 节
 *
 * 左侧参数面板：按分类组织，支持折叠。
 * Beginner layer 参数默认展示，Advanced / Professional 折叠。
 */

import { useMemo } from "react";
import type { ParameterDefinition, ParameterLayer } from "@/types";
import { parameterRegistry, isParameterVisible } from "@/engine/parameter-engine";
import { categoryMetadata } from "@/data/categories";
import { useDesignStore } from "@/store";
import { Section } from "@/components/common";
import { ParameterControl } from "./ParameterControl";

const LAYER_LABEL: Record<ParameterLayer, string> = {
  beginner: "基础",
  advanced: "进阶",
  professional: "专业",
};

export function ParameterPanel() {
  const parameters = useDesignStore((s) => s.parameters);

  // 按 category 分组，并按 categoryMetadata.order 排序
  const grouped = useMemo(() => {
    const map = parameterRegistry.groupByCategory();
    const sorted = Object.entries(map).sort((a, b) => {
      const oa = categoryMetadata.find((c) => c.id === a[0])?.order ?? 999;
      const ob = categoryMetadata.find((c) => c.id === b[0])?.order ?? 999;
      return oa - ob;
    });
    return sorted;
  }, []);

  return (
    <div className="space-y-3">
      {grouped.map(([categoryId, defs]) => {
        const meta = categoryMetadata.find((c) => c.id === categoryId);
        if (!meta || defs.length === 0) return null;

        // 过滤不可见参数（依赖未满足）
        const visibleDefs = defs.filter((d) => isParameterVisible(d, parameters));
        if (visibleDefs.length === 0) return null;

        return (
          <Section
            key={categoryId}
            title={meta.name}
            description={meta.description}
            defaultCollapsed={meta.defaultCollapsed}
          >
            <div className="space-y-3">
              {visibleDefs.map((def) => (
                <ParameterRow key={def.id} def={def} />
              ))}
            </div>
          </Section>
        );
      })}
    </div>
  );
}

function ParameterRow({ def }: { def: ParameterDefinition }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-gray-700">{def.name}</label>
        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500">
          {LAYER_LABEL[def.layer ?? "advanced"]}
        </span>
      </div>
      {def.description && (
        <p className="text-[11px] text-gray-500 leading-relaxed">{def.description}</p>
      )}
      <ParameterControl def={def} />
    </div>
  );
}
