/**
 * PresetBar
 * 预设选择栏（精炼版）
 */

import { presetRegistry } from "@/engine/knowledge-engine";
import { useDesignStore } from "@/store";
import { useState } from "react";

export function PresetBar() {
  const applyPreset = useDesignStore((s) => s.applyPreset);
  const userPresets = useDesignStore((s) => s.userPresets);
  const saveAsPreset = useDesignStore((s) => s.saveAsPreset);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [presetName, setPresetName] = useState("");

  const builtinPresets = presetRegistry.getAll();

  const handleSavePreset = () => {
    if (presetName.trim()) {
      saveAsPreset(presetName.trim());
      setPresetName("");
      setShowSaveDialog(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-gray-200/80 bg-white px-4 py-2">
      <span className="vc-label mr-1">预设</span>
      {builtinPresets.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => applyPreset(p)}
          className="vc-chip"
          title={p.description}
        >
          {p.name}
        </button>
      ))}
      {userPresets.length > 0 && (
        <>
          <span className="mx-1 h-3 w-px bg-gray-200" />
          {userPresets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className="vc-chip"
              title={p.description}
            >
              {p.name}
            </button>
          ))}
        </>
      )}
      <button
        type="button"
        onClick={() => setShowSaveDialog((v) => !v)}
        className="vc-chip border-dashed text-gray-400 hover:text-brand-600"
      >
        + 保存预设
      </button>
      {showSaveDialog && (
        <div className="flex items-center gap-1">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSavePreset()}
            placeholder="预设名称"
            className="vc-input w-28 !py-1 !text-xs"
            autoFocus
          />
          <button type="button" onClick={handleSavePreset} className="vc-btn-primary !text-xs !py-1">
            确定
          </button>
        </div>
      )}
    </div>
  );
}
