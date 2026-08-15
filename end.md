# 开发完成检查清单

> 每次代码开发结束后必读，逐项核对。
> 开发前请阅读 `start.md` 行为规范。

---

## 检查 1：UI 控件数据源一致性

- [ ] 所有下拉框/选择框的选项是否从统一数据源动态读取？
- [ ] 是否存在硬编码的 `<option>` 列表？（禁止）
- [ ] 画布浮动面板（`MindMapCanvas.tsx`）与侧边栏（`ProductInfoEditor.tsx`）是否存在重复的同类控件？
- [ ] 若存在重复控件，它们的数据源是否一致？

> 背景：曾发现 `MindMapCanvas.tsx` 有硬编码的产品类目下拉框，导致 `product-categories.ts` 的更新不生效。

---

## 检查 2：新增模块的 6 处同步

新增/修改模块后，确认以下 6 处都已更新：

- [ ] `src/data/parameters/<module>.ts` — 参数定义
- [ ] `src/data/parameters/index.ts` — 注册参数
- [ ] `src/data/categories/index.ts` — 注册分类
- [ ] `src/data/templates/index.ts` — 声明 section（最易漏）
- [ ] `src/data/visual-mappings/generic.ts` 或对应模块文件 — 映射函数
- [ ] `src/data/visual-mappings/index.ts` — 注册映射

### 排查"参数没出现在 spec"

1. `generateParameterFragments` 是否生成了 fragment？
2. template 是否声明了对应 section？
3. 冲突/约束是否过滤了参数？

---

## 检查 3：冲突规则策略

- [ ] 所有冲突规则是否使用 `strategy: "warn_only"`？
- [ ] 是否存在 `higher_priority_wins` + `override`？（禁止，除非用户明确要求自动解决）

---

## 检查 4：画面感映射

- [ ] `registerVisualPhrase` 的参数 ID 是否与 `ParameterDefinition.id` 完全一致？
- [ ] model 模块的映射是否只在 `model.ts` 中定义（不在 `generic.ts` 重复）？
- [ ] 所有画面感短语是否为英文？
- [ ] range 参数分段是否 5-6 段，且阈值与 UI slider 刻度对齐？

---

## 检查 5：产品子品类

- [ ] `product-categories.ts` 的子品类 ID 是否与 `model.ts` 的 key 完全一致？
- [ ] `HIGH_INTERACTION_ACTIONS` 的描述是否有明确动作（-ing）？
- [ ] `HOLDING_ACTIONS` 的描述是否有握持细节？
- [ ] 主语是否统一为 `model`？
- [ ] 删除/替换子品类时，`model.ts` 中旧 key 是否已清理？

### 动作描述合规判断

| 类型 | 合规 | 违规 |
|---|---|---|
| HIGH | `"model applying lipstick to her lips"` | `"model with lipstick"`（无动作） |
| HOLDING | `"model holding lipstick in hand near face"` | `"model and lipstick"`（无握持细节） |

---
