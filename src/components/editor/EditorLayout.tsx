/**
 * EditorLayout
 * 布局：Header / PresetBar / WeightPool（固定顶部）/ 画布 + 右栏
 */

import { Header } from "./Header";
import { PresetBar } from "./PresetBar";
import { WeightPool } from "./WeightPool";
import { MindMapCanvas } from "./MindMapCanvas";
import { PropertyInspector } from "./PropertyInspector";

export function EditorLayout() {
  return (
    <div className="flex h-screen flex-col bg-[#f5f6fa] text-gray-900">
      <Header />
      <PresetBar />

      {/* 权重池 — 固定顶部栏 */}
      <div className="border-b border-gray-200/60 bg-white/80 backdrop-blur-md">
        <WeightPool />
      </div>

      <div className="flex flex-1 overflow-hidden">
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <MindMapCanvas />
        </main>

        <aside className="flex w-72 flex-shrink-0 flex-col overflow-hidden border-l border-gray-200/80 bg-white">
          <PropertyInspector />
        </aside>
      </div>
    </div>
  );
}
