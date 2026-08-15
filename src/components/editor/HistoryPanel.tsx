/**
 * HistoryPanel（浅色主题）
 */

import { useState } from "react";
import { useDesignStore } from "@/store";
import { Section } from "@/components/common";

export function HistoryPanel() {
  const snapshots = useDesignStore((s) => s.snapshots);
  const createSnapshot = useDesignStore((s) => s.createSnapshot);
  const restoreSnapshot = useDesignStore((s) => s.restoreSnapshot);
  const deleteSnapshot = useDesignStore((s) => s.deleteSnapshot);
  const [label, setLabel] = useState("");

  const handleCreate = () => {
    if (label.trim()) {
      createSnapshot(label.trim());
      setLabel("");
    } else {
      createSnapshot(`快照 ${snapshots.length + 1}`);
    }
  };

  return (
    <Section title="历史快照" description="保存当前设计状态，随时回滚" defaultCollapsed>
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="快照名称"
            className="vc-input flex-1 !py-1 !text-xs"
          />
          <button type="button" onClick={handleCreate} className="vc-btn-primary !text-xs !py-1">
            保存
          </button>
        </div>

        {snapshots.length === 0 ? (
          <p className="text-xs text-gray-400">暂无快照</p>
        ) : (
          <div className="space-y-1.5">
            {[...snapshots].reverse().map((snap) => (
              <div
                key={snap.id}
                className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-2 py-1.5"
              >
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="truncate text-xs text-gray-800">{snap.label}</span>
                  <span className="text-[10px] text-gray-400">
                    {new Date(snap.createdAt).toLocaleString("zh-CN")}
                  </span>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => restoreSnapshot(snap.id)}
                    className="rounded px-1.5 py-0.5 text-[10px] text-brand-600 hover:bg-white"
                  >
                    恢复
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSnapshot(snap.id)}
                    className="rounded px-1.5 py-0.5 text-[10px] text-red-500 hover:bg-white"
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
