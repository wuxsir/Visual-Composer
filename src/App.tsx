/**
 * App
 * 对应 ARCHITECTURE.md 第 81 节
 *
 * 应用根组件：
 * 1. 初始化 Knowledge Base（注册参数 / 规则 / 预设 / 模板）
 * 2. 首次编译 Specification
 * 3. 渲染 EditorLayout
 */

import { useEffect, useState } from "react";
import { EditorLayout } from "@/components/editor";
import { initKnowledgeBase } from "@/engine/knowledge-engine";
import { useDesignStore } from "@/store";

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // 1. 注册所有内置参数 / 语义规则 / 约束规则 / 预设 / 模板
    initKnowledgeBase();

    // 2. 重置参数为默认值并触发首次编译。
    //    注意：store 在模块加载时就创建了，那时 parameterRegistry 尚未注册，
    //    导致 parameters 为空对象。此处用默认值重新填充并编译。
    useDesignStore.getState().resetAll();

    // 3. 尝试加载上次活跃项目
    // （MVP 暂不自动加载，避免覆盖初始状态；用户可通过 Header "打开" 加载）

    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center text-neutral-500">
        正在初始化 Visual Composer...
      </div>
    );
  }

  return <EditorLayout />;
}
