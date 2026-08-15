/**
 * Header
 * 顶部栏（苹果风格）：Logo / 项目名 / 操作按钮
 */

import { useState } from "react";
import { useDesignStore } from "@/store";
import { saveProject, listProjects, loadProject } from "@/services";

export function Header() {
  const projectName = useDesignStore((s) => s.projectName);
  const exportProject = useDesignStore((s) => s.exportProject);
  const newProject = useDesignStore((s) => s.newProject);
  const loadProjectStore = useDesignStore((s) => s.loadProject);
  const [showProjects, setShowProjects] = useState(false);
  const [saved, setSaved] = useState(false);

  const projects = showProjects ? listProjects() : [];

  const handleSave = () => {
    const project = exportProject();
    saveProject(project);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const handleLoad = (id: string) => {
    const project = loadProject(id);
    if (project) {
      loadProjectStore(project);
    }
    setShowProjects(false);
  };

  return (
    <header className="vc-animate-fade-in relative flex items-center justify-between border-b border-gray-200/60 bg-white/80 px-5 py-2.5 backdrop-blur-xl">
      {/* 左侧：Logo */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-600 text-sm font-bold text-white shadow-sm shadow-brand-300/30">
          V
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[13px] font-semibold tracking-tight text-gray-900">
            Visual Composer
          </span>
          <span className="text-[10px] text-gray-400">视觉需求规格生成器</span>
        </div>
      </div>

      {/* 中央：项目名 */}
      <div className="absolute left-1/2 -translate-x-1/2">
        <input
          type="text"
          value={projectName}
          onChange={(e) =>
            useDesignStore.setState({ projectName: e.target.value })
          }
          className="w-56 rounded-lg border border-transparent bg-gray-50/80 px-3 py-1.5 text-center text-[13px] font-medium text-gray-700 outline-none transition-all hover:border-gray-200 hover:bg-white focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100/40"
          placeholder="未命名项目"
        />
      </div>

      {/* 右侧：操作按钮 */}
      <div className="flex items-center gap-1.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowProjects((v) => !v)}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-all hover:bg-gray-100/80 hover:text-gray-700"
          >
            打开
          </button>
          {showProjects && (
            <div className="vc-animate-fade-in-up absolute right-0 top-full z-10 mt-1 max-h-72 w-56 overflow-auto rounded-2xl border border-gray-200/60 bg-white/95 py-1.5 shadow-xl shadow-gray-300/30 backdrop-blur-xl">
              {projects.length === 0 ? (
                <div className="px-3 py-2 text-xs text-gray-400">暂无已保存项目</div>
              ) : (
                projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleLoad(p.id)}
                    className="block w-full px-3 py-2 text-left transition-colors hover:bg-gray-50"
                  >
                    <div className="text-xs font-medium text-gray-800">{p.name}</div>
                    <div className="text-[10px] text-gray-400">
                      {new Date(p.updatedAt).toLocaleString("zh-CN")}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            if (confirm("确认新建项目？未保存的更改将丢失。")) {
              newProject();
            }
          }}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-all hover:bg-gray-100/80 hover:text-gray-700"
        >
          新建
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm shadow-brand-200 transition-all hover:bg-brand-600 hover:shadow active:scale-[0.97]"
        >
          {saved ? "已保存 ✓" : "保存"}
        </button>
      </div>
    </header>
  );
}
