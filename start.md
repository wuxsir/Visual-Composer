# 开发行为规范

> 每次执行代码开发前必读。本文件是行为规范，不是错题记录。
> 开发前请阅读 `start.md`，开发后请阅读 `end.md` 检查清单。

---

## 规范 1：新增模块必须同步更新 6 处

新增一个模块（含参数）时，必须同步更新以下 6 个位置，缺一不可：

| # | 文件 | 作用 |
|---|---|---|
| 1 | `src/data/parameters/<module>.ts` | 参数定义（含 `promptMapping.section`） |
| 2 | `src/data/parameters/index.ts` | 注册参数 |
| 3 | `src/data/categories/index.ts` | 注册分类 |
| 4 | `src/data/templates/index.ts` | 声明 section（**最易漏**） |
| 5 | `src/data/visual-mappings/generic.ts` 或对应模块文件 | 添加 `VisualPhraseFn` 映射函数 |
| 6 | `src/data/visual-mappings/index.ts` | `registerVisualPhrase(id, fn)` 注册映射 |

**规则**：
- `promptMapping.section` 的值必须与 template 里的 `section.name` 完全一致。
- 漏第 4 处 → 参数不出现在任何 specification 视图。
- 漏第 5/6 处 → 参数出现在 TXT/Markdown 视图，但不出现在 AI Prompt 视图。

---

## 规范 2：冲突解决策略统一为 warn_only

**规则**：
- 所有冲突规则必须使用 `strategy: "warn_only"`。
- **禁止**使用 `higher_priority_wins` + `override`（会静默覆盖用户参数值）。
- 冲突只在 ConflictPanel 标红提示，由用户决定如何调整，不自动改值。
- 例外：用户明确要求"自动解决冲突"时才可用 override。

---

## 规范 3：画面感映射系统

### 架构

```
UI 参数（量化值）
  ↓ Specification Compiler
  ├── renderText      → key:value（保留）
  ├── renderMarkdown  → markdown（保留）
  └── renderPrompt    → 自然语言段落（给 AI 生图模型）
       ↓ formatVisual(value, parameterId, ctx)
       ↓ visual-mappings 注册中心
       → 画面感短语（如 "model applying lipstick to lips"）
```

### 文件职责

| 文件 | 职责 |
|---|---|
| `src/data/visual-mappings/types.ts` | `VisualPhraseFn`、`VisualMappingContext` 类型 |
| `src/data/visual-mappings/model.ts` | 模特模块映射（品类感知） |
| `src/data/visual-mappings/text-layout.ts` | 文字版式映射 |
| `src/data/visual-mappings/generic.ts` | 通用参数映射（canvas/composition/camera/lighting/environment/props/color/material） |
| `src/data/visual-mappings/index.ts` | 注册中心 + `formatVisual` |
| `src/data/product-categories.ts` | 产品品类细分表 |

### 规则

1. **参数 ID 必须一致**：`registerVisualPhrase` 的第一个参数必须与 `ParameterDefinition.id` 完全一致。注意有些参数 ID 与 design-state 字段名不同（如 `environment.environmentType` vs `environmentType`）。
2. **空字符串即跳过**：`VisualPhraseFn` 返回 `""` 时，`renderPrompt` 自动跳过该参数。利用此机制处理 `model.count=0` 等场景。
3. **品类感知不重复定义**：model 模块的映射在 `model.ts` 中定义，不要在 `generic.ts` 中重复定义。
4. **prompt 输出语言为英文**：所有画面感短语用英文。
5. **range 参数分段**：5-6 段足够，分段阈值应与 UI slider 刻度对齐。

---

## 规范 4：产品子品类细分

### 细分依据

子品类按 **「模特与产品互动动作的差异」** 划分，不按外观/颜色/容量/材质差异划分。

| 划分依据 | 是否单独成子品类 |
|---|---|
| 互动动作不同 | 是（如口红涂抹嘴唇 vs 睫毛膏刷睫毛） |
| 使用方式不同 | 是（如喷雾香水喷 vs 滚珠香水滚） |
| 颜色不同 | 否 |
| 容量不同 | 否 |
| 材质不同 | 否 |

### 维护规则

新增/修改子品类时，**只改 2 个文件**：

1. `src/data/product-categories.ts` — 在对应主类目下加 `{ id, label }`
2. `src/data/visual-mappings/model.ts` — 在 `HIGH_INTERACTION_ACTIONS` 和 `HOLDING_ACTIONS` 中追加该子品类的两条动作描述

**不需要改**：`ProductInfoEditor.tsx`（自动读取）、`design-state.ts`/`types/`（`subcategory` 是 string）、`specification-compiler.ts`（通过 ctx 传递）。

### 动作描述撰写规范

1. **子品类 ID 必须与 product-categories.ts 完全一致**，否则 fallback 到通用描述（不报错但画面感丢失）。
2. **HIGH_INTERACTION_ACTIONS**：模特「使用」产品的动作（涂抹/饮用/佩戴/操作），动词明确。
3. **HOLDING_ACTIONS**：模特「手持展示」产品的动作，描述手与产品的接触方式。
4. **主语统一为 `model`，时态统一为现在进行时（-ing）**。

---
