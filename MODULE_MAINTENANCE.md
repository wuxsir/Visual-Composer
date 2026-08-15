# MODULE\_MAINTENANCE.md

# Visual Prompt System —— Module Maintenance Specification

> 本文档是本项目的模块开发、参数维护、冲突规则维护、Prompt 映射维护规范。
>
> 所有新增、修改、废弃模块的开发工作都必须遵循本文档。
>
> 本文档的目标不是规定 UI 怎么写，而是规定：
>
> **一个视觉模块从定义 → 参数 → 视觉语义 → 冲突 → 冲突解决 → Prompt 编译的完整生命周期。**

***

# 1. 项目核心理念

本项目不是一个简单的 Prompt 拼接器。

本项目的核心结构是：

```text
User Intent
    ↓
Visual Parameters
    ↓
Visual Constraints
    ↓
Conflict Detection
    ↓
Conflict Resolution
    ↓
Resolved Visual Specification
    ↓
Prompt Compilation
    ↓
Final Prompt
```

