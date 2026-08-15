# Visual Composer 软件开发架构

> 版本：v1.0  
> 状态：MVP Architecture  
> 定位：无 LLM、无 Token 消耗的视觉需求规格生成器

---

# 1. 项目定位

## 1.1 核心定义

Visual Composer 是一个运行在浏览器中的视觉设计参数化工具。

它不是传统意义上的 AI Prompt Generator，也不是 AI 图片生成平台。

它的核心任务是：

> 将普通用户模糊的视觉需求，拆解成大量可理解、可选择、可组合的视觉参数，并通过纯规则、纯数据、纯程序逻辑，生成一份详细、死板、结构化、可供其他大模型进一步处理的 Visual Specification。

核心理念：

> 用户不是没有审美，而是不知道有哪些视觉变量可以改变。

---

# 2. 核心产品链路

Visual Composer 只负责前半段：

```text
用户视觉意图
    ↓
视觉参数选择
    ↓
DesignState
    ↓
Semantic Engine
    ↓
Constraint Engine
    ↓
Specification Compiler
    ↓
Visual Specification
    ↓
用户复制
```

后半段交给外部大模型：

```text
Visual Specification
    ↓
ChatGPT / Claude / Gemini / Qwen / 其他 LLM
    ↓
最终自然语言 Prompt
    ↓
图片生成模型
```

因此：

> Visual Composer 本身不依赖 LLM。

---

# 3. 产品边界

## 3.1 Visual Composer 负责

- 视觉参数定义
- 参数 UI
- 参数组合
- 参数标准化
- 高层视觉概念拆解
- 参数关系处理
- 冲突检测
- 设计规则
- Visual Specification 生成
- Specification 模板
- 本地项目保存
- 历史版本
- 导出与复制

## 3.2 Visual Composer 第一阶段不负责

- LLM 调用
- Prompt 最终润色
- 图片生成
- Vision Model 分析
- 云端数据库
- 用户账号
- Token 计费
- AI Agent

---

# 4. 核心产品理念

整个软件围绕三个层次设计：

```text
Layer 1：Human Intent
        ↓
Layer 2：Visual Specification
        ↓
Layer 3：Final Model Prompt
```

其中：

```text
Human Intent → Visual Specification
```

属于 Visual Composer。

而：

```text
Visual Specification → Final Prompt
```

交给外部 LLM。

---

# 5. 为什么采用两阶段架构

普通用户通常会说：

> “我想要高级一点。”

但“高级”不是一个具体参数。

它可能意味着：

- 更高的留白
- 更少的道具
- 更低的饱和度
- 更克制的色彩
- 更精确的光影
- 更干净的构图
- 更精致的材质
- 更低的视觉噪声

因此软件需要将：

```text
高级感
```

拆解为：

```text
luxury
minimalism
negativeSpace
propDensity
saturation
colorCount
lightingControl
materialQuality
visualNoise
...
```

软件输出的是这些参数的详细规格。

---

# 6. 最终产品形态

用户打开网页：

```text
Create Project
    ↓
Upload Product
    ↓
选择视觉方向
    ↓
调整详细参数
    ↓
系统自动检测关系
    ↓
生成 Visual Specification
    ↓
Copy
    ↓
粘贴给任意 LLM
```

第一版甚至可以完全离线运行。

---

# 7. 总体系统架构

```text
┌──────────────────────────────────────────────┐
│                    User                      │
└──────────────────────┬───────────────────────┘
                       ↓
┌──────────────────────────────────────────────┐
│              Visual Interface                │
│                                              │
│ Parameter Panel / Preview / Prompt Preview   │
└──────────────────────┬───────────────────────┘
                       ↓
┌──────────────────────────────────────────────┐
│                 DesignState                  │
│              Zustand Store                  │
└──────────────────────┬───────────────────────┘
                       ↓
┌──────────────────────────────────────────────┐
│               Design Engine                  │
│                                              │
│ Parameter Engine                             │
│ Semantic Engine                              │
│ Knowledge Base                               │
│ Constraint Engine                            │
│ Specification Compiler                       │
└──────────────────────┬───────────────────────┘
                       ↓
┌──────────────────────────────────────────────┐
│            Visual Specification              │
│                                              │
│ Structured / Detailed / Deterministic        │
└──────────────────────┬───────────────────────┘
                       ↓
                 Copy / Export
                       ↓
┌──────────────────────────────────────────────┐
│                 External LLM                 │
│ ChatGPT / Claude / Gemini / Qwen / etc.      │
└──────────────────────────────────────────────┘
```

---

# 8. 技术栈

## 8.1 Frontend

- React
- TypeScript
- Vite

## 8.2 UI

推荐：

- Tailwind CSS

可以使用成熟 UI Component Library。

但：

> UI 组件库不得决定业务架构。

## 8.3 State

- Zustand

## 8.4 数据

第一阶段：

- TypeScript
- JSON
- localStorage / IndexedDB

不需要后端。

---

# 9. 总体代码架构

```text
src/
│
├── app/
│
├── components/
│   ├── common/
│   ├── editor/
│   ├── parameter/
│   ├── preview/
│   └── specification/
│
├── features/
│   ├── project/
│   ├── product/
│   ├── design/
│   ├── history/
│   └── export/
│
├── engine/
│   ├── parameter-engine/
│   ├── knowledge-engine/
│   ├── semantic-engine/
│   ├── constraint-engine/
│   └── specification-compiler/
│
├── data/
│   ├── parameters/
│   ├── categories/
│   ├── presets/
│   ├── semantic-rules/
│   ├── constraints/
│   └── templates/
│
├── store/
│
├── services/
│
├── types/
│
├── utils/
│
└── assets/
```

---

# 10. 模块职责

## 10.1 components

负责：

- UI 展示
- 用户交互
- 参数控件渲染
- Specification 展示

不负责：

- 业务规则
- 参数关系
- Prompt/Specification 编译
- 冲突判断

---

# 11. features

负责完整业务功能。

例如：

```text
features/project
features/product
features/design
features/history
features/export
```

每个 Feature 应保持独立。

---

# 12. engine

Engine 是整个项目的核心业务层。

包含：

```text
Parameter Engine
Knowledge Engine
Semantic Engine
Constraint Engine
Specification Compiler
```

核心 Engine 必须尽量与 React 解耦。

理想状态：

> 即使删除整个 UI，Engine 依然可以独立执行。

---

# 13. Parameter Engine

负责：

- 参数定义
- 参数默认值
- 参数类型
- 参数选项
- 参数校验
- 参数标准化
- 参数读取
- 参数状态更新

---

# 14. Parameter Definition

核心类型：

```ts
interface ParameterDefinition {
  id: string;

  name: string;

  category: string;

  type:
    | "boolean"
    | "enum"
    | "range"
    | "color"
    | "multi-select"
    | "position";

  defaultValue: unknown;

  options?: ParameterOption[];

  description?: string;

  unit?: string;

  min?: number;

  max?: number;

  step?: number;

  semanticTags?: string[];

  promptMapping?: PromptMapping;

  dependencies?: ParameterDependency[];

  conflicts?: ParameterConflict[];
}
```

---

# 15. 参数 ID 规范

所有内部参数 ID 使用英文。

例如：

```text
canvas.aspectRatio

composition.productScale
composition.productPosition
composition.negativeSpace

camera.angle
camera.perspective
camera.focalLength
camera.depthOfField

lighting.direction
lighting.softness
lighting.intensity
lighting.contrast

environment.background
environment.surface
environment.depth

props.density
props.type

color.dominant
color.saturation
color.brightness
color.warmth

material.roughness
material.glossiness
material.reflection

style.luxury
style.minimalism
style.commercial

mood.calm
mood.energetic
mood.premium
```

不要使用中文作为内部 ID。

---

# 16. 参数分层

参数系统必须支持：

## 16.1 Beginner Layer

面向没有专业设计知识的用户：

```text
高级感
简洁程度
商业感
产品突出程度
背景复杂程度
光线柔和程度
画面留白
色彩浓度
氛围
```

## 16.2 Advanced Layer

面向有一定设计经验的用户：

```text
Composition
Camera
Lighting
Environment
Color
Material
Style
```

## 16.3 Professional Layer

面向专业用户：

```text
Focal Length
Depth of Field
Light Source Size
Contrast
Roughness
Reflection
Camera Distance
Light Direction
```

Beginner 参数必须可以映射到多个底层参数。

---

# 17. 一级参数分类

第一阶段至少包含：

```text
Canvas
Composition
Camera
Lighting
Environment
Props
Color
Material
Style
Mood
```

---

# 18. Canvas 参数

包括：

```text
aspectRatio
orientation
resolution
crop
safeArea
```

---

# 19. Composition 参数

包括：

```text
productScale
productPosition
productOrientation
negativeSpace
symmetry
visualWeight
layout
balance
```

---

# 20. Camera 参数

包括：

```text
cameraAngle
perspective
focalLength
depthOfField
focus
cameraDistance
```

---

# 21. Lighting 参数

包括：

```text
direction
sourceSize
softness
intensity
contrast
shadow
highlight
rimLight
ambientLight
```

---

# 22. Environment 参数

包括：

```text
background
surface
environmentType
environmentDepth
atmosphere
```

---

# 23. Props 参数

包括：

```text
propDensity
propType
propSize
propPosition
propComplexity
```

---

# 24. Color 参数

包括：

```text
dominantColor
secondaryColor
accentColor
saturation
brightness
contrast
warmth
colorHarmony
colorCount
```

---

# 25. Material 参数

包括：

```text
roughness
glossiness
reflection
transparency
metallic
texture
```

---

# 26. Style 参数

包括：

```text
minimalism
luxury
commercial
editorial
lifestyle
futuristic
natural
playful
dramatic
```

---

# 27. Mood 参数

包括：

```text
calm
energetic
premium
warm
cold
elegant
playful
mysterious
```

---

# 28. DesignState

DesignState 是整个系统唯一的设计状态来源。

示例：

```ts
interface DesignState {
  projectId: string;

  product: ProductState;

  canvas: CanvasState;

  composition: CompositionState;

  camera: CameraState;

  lighting: LightingState;

  environment: EnvironmentState;

  props: PropsState;

  color: ColorState;

  material: MaterialState;

  style: StyleState;

  mood: MoodState;
}
```

---

# 29. DesignState 原则

所有系统输出都应该来自 DesignState：

```text
DesignState
    │
    ├── UI
    ├── Preview
    ├── Validation
    ├── Specification
    └── Export
```

禁止：

```text
UI 自己保存一套业务状态
Specification 再作为主要状态
```

DesignState 必须是 Source of Truth。

---

# 30. Knowledge Base

Knowledge Base 是项目最重要的长期资产之一。

它负责描述：

> 视觉设计概念之间的知识关系。

例如：

```text
Luxury
↓
minimalism ↑
saturation ↓
propDensity ↓
negativeSpace ↑
materialQuality ↑
lightingControl ↑
visualNoise ↓
```

Knowledge Base 不负责 UI。

---

# 31. Semantic Engine

Semantic Engine 负责：

```text
高层视觉概念
        ↓
底层参数变化
```

例如：

```text
用户选择：

高级感 = 0.85
```

系统可能转换为：

```text
style.luxury += 0.85
style.minimalism += 0.15
color.saturation -= 0.15
props.density -= 0.20
composition.negativeSpace += 0.20
lighting.softness += 0.10
```

具体规则由 Knowledge Base 决定。

---

# 32. Semantic Rule

建议结构：

```ts
interface SemanticRule {
  id: string;

  sourceParameter: string;

  sourceRange?: {
    min: number;
    max: number;
  };

  effects: SemanticEffect[];

  priority?: number;

  description?: string;
}
```

---

# 33. Preset

Preset 保存参数状态，而不是保存最终 Prompt。

例如：

```ts
interface Preset {
  id: string;

  name: string;

  description?: string;

  parameters: Record<string, unknown>;

  tags?: string[];
}
```

---

# 34. Preset 示例

```json
{
  "id": "luxury-minimal",
  "name": "高级极简",
  "parameters": {
    "style.luxury": 0.9,
    "style.minimalism": 0.85,
    "color.saturation": 0.3,
    "composition.negativeSpace": 0.8,
    "props.density": 0.15,
    "lighting.softness": 0.85
  }
}
```

---

# 35. Constraint Engine

Constraint Engine 负责：

- 参数冲突
- 参数依赖
- 不合理组合
- 设计建议
- 自动平衡
- 严格限制

---

# 36. Constraint 类型

支持：

```text
suggestion
warning
auto-balance
hard-restriction
```

优先级：

```text
Suggestion
    ↓
Warning
    ↓
Auto Balance
    ↓
Hard Restriction
```

不要过度限制用户。

视觉设计允许非典型组合。

---

# 37. Constraint 示例

例如：

```text
composition.negativeSpace = high

+

props.density = high
```

可以产生：

```text
WARNING

当前配置可能造成画面视觉拥挤。

建议：
降低道具密度
或
降低留白要求
```

---

# 38. Constraint Rule

建议结构：

```ts
interface ConstraintRule {
  id: string;

  conditions: ConstraintCondition[];

  type:
    | "suggestion"
    | "warning"
    | "auto-balance"
    | "hard-restriction";

  message: string;

  suggestions?: ConstraintSuggestion[];

  priority?: number;
}
```

---

# 39. Specification Compiler

这是 Visual Composer 的核心输出模块。

注意：

> 它不是 Final Prompt Compiler。

它的任务是：

> DesignState → Visual Specification

---

# 40. Specification Compiler 流程

```text
DesignState
    ↓
Normalize
    ↓
Resolve Semantic Rules
    ↓
Resolve Constraints
    ↓
Generate Specification Fields
    ↓
Order Sections
    ↓
Apply Specification Template
    ↓
Visual Specification
```

---

# 41. Visual Specification 定义

Visual Specification 是：

> 一份结构化、详细、机械化、低歧义的视觉需求说明。

它不是追求文采。

也不是追求自然语言优雅。

核心目标：

> 信息完整、结构稳定、参数明确、可被其他 LLM 理解。

---

# 42. Visual Specification 示例

```text
[VISUAL SPECIFICATION]

PROJECT TYPE
- Image purpose: e-commerce product display
- Visual priority: product-first

SUBJECT
- Product category: perfume
- Product count: 1
- Product identity preservation: strict
- Product deformation: prohibited
- Product should remain the primary visual subject.

CANVAS
- Aspect ratio: 1:1
- Orientation: square
- Composition area: full canvas

COMPOSITION
- Product position: center
- Product scale: approximately 65% of canvas height
- Negative space: high
- Symmetry: high
- Visual weight: product dominant
- Layout complexity: low

BACKGROUND
- Background color: warm off-white
- Background complexity: low
- Surface: matte stone
- Texture intensity: low
- Decorative elements: minimal

LIGHTING
- Direction: upper-left
- Softness: high
- Intensity: medium
- Contrast: low
- Shadow: soft
- Shadow intensity: low
- Highlights: controlled
- Rim light: subtle

COLOR
- Dominant color: warm neutral
- Saturation: low
- Brightness: medium-high
- Color count: limited
- Color harmony: analogous

STYLE
- Luxury: high
- Minimalism: high
- Commercial photography: high
- Editorial influence: low

MOOD
- Premium: high
- Calm: medium
- Elegant: high

RESTRICTIONS
- Do not add unnecessary objects.
- Do not introduce visual clutter.
- Do not change product identity.
- Do not use excessive saturation.
- Do not use hard dramatic shadows.

OUTPUT
- Image type: commercial product photography
- Priority: product clarity > composition > atmosphere
```

---

# 43. Specification 的核心特征

Visual Specification 必须：

1. 详细
2. 结构化
3. 可重复生成
4. 参数明确
5. 尽可能低歧义
6. 不依赖 LLM
7. 不依赖网络
8. 不依赖图片模型
9. 不追求自然语言文学性

---

# 44. Specification 模板

Specification Template 决定最终输出结构。

推荐：

```text
PROJECT
SUBJECT
PRODUCT
CANVAS
COMPOSITION
CAMERA
LIGHTING
ENVIRONMENT
PROPS
COLOR
MATERIAL
STYLE
MOOD
QUALITY
RESTRICTIONS
PRIORITIES
OUTPUT
```

模板应该数据驱动。

---

# 45. Specification Fragment

每个参数应该生成独立 Fragment。

例如：

```text
lighting.softness = 0.9
```

生成：

```text
Lighting softness: very high.
```

另一个：

```text
lighting.direction = upper_left
```

生成：

```text
Lighting direction: upper-left.
```

最后由 Compiler 组合。

---

# 46. Specification Traceability

每一条 Specification 都必须可以追溯到参数。

例如：

```text
Lighting softness: very high.
```

来源：

```text
lighting.softness = 0.9
```

系统内部必须保留：

```text
Parameter
→ Value
→ Rule
→ Specification Fragment
```

这样未来可以实现：

> 点击 Specification 某一句 → 自动定位对应参数。

---

# 47. Specification 不直接生成 Final Prompt

禁止：

```text
DesignState
↓
漂亮的自然语言 Prompt
```

必须：

```text
DesignState
↓
机械化 Visual Specification
```

Visual Composer 的核心价值就是这一层。

---

# 48. External LLM 使用方式

用户将：

```text
Visual Specification
```

复制给任意大模型。

可以附带一个固定转换指令：

```text
Convert the following visual specification
into a high-quality image-generation prompt.

Preserve all explicit requirements.

Do not remove important constraints.

Do not introduce contradictory visual elements.

Do not change the intended composition,
lighting, color, material, style, or mood.

Target model:
[USER SELECTED MODEL]
```

该指令可以由软件自动附加。

---

# 49. 模型适配

Visual Composer 第一阶段不直接调用模型。

但是 Specification 可以提供：

```text
Target Model:
- generic
- Flux
- SDXL
- Midjourney
- Imagen
- other
```

目标模型信息只是给外部 LLM 的参考。

---

# 50. Model Profile

未来可以建立：

```ts
interface ModelProfile {
  id: string;

  name: string;

  promptLanguage?: string;

  recommendedStructure?: string;

  notes?: string;
}
```

例如：

```text
Flux
SDXL
Midjourney
Imagen
```

但 Model Profile 不应该污染核心参数系统。

---

# 51. UI 架构

桌面端推荐：

```text
┌──────────────────────────────────────────────┐
│ Logo       Project       Save      Export    │
├─────────────────┬────────────────────────────┤
│                 │                            │
│ Parameter       │                            │
│ Panel           │       Visual Preview       │
│                 │                            │
│ Composition     │                            │
│ Camera          │                            │
│ Lighting        │                            │
│ Environment     │                            │
│ Color           │                            │
│ Material        │                            │
│ Style           │                            │
│ Mood            │                            │
│                 │                            │
├─────────────────┴────────────────────────────┤
│ Visual Specification                         │
│                                              │
│ [Copy Specification] [Export]                │
└──────────────────────────────────────────────┘
```

---

# 52. Parameter UI 原则

不同参数使用不同控件。

```text
Boolean
→ Toggle

Enum
→ Card / Segmented Control

Range
→ Slider

Color
→ Color Picker

Multi Select
→ Chips

Position
→ 2D Selector

Scale
→ Visual Scale Selector
```

不要所有参数都使用下拉菜单。

---

# 53. Visual Choice

普通用户优先看到视觉化选择。

例如：

错误：

```text
Product Scale:
0.65
```

推荐：

```text
小
中
大
突出
铺满
```

内部再映射为：

```text
0.25
0.45
0.65
0.80
0.95
```

---

# 54. 实时状态流

用户修改参数：

```text
UI
↓
Zustand
↓
DesignState
↓
Semantic Engine
↓
Constraint Engine
↓
Specification Compiler
↓
Specification Preview
```

整个过程应该实时执行。

---

# 55. Project System

Project 是用户工作的基本单位。

支持：

```text
Create
Open
Save
Duplicate
Delete
Import
Export
```

---

# 56. Project 数据结构

逻辑结构：

```text
Project
│
├── Product
├── DesignState
├── Presets
├── Snapshots
└── Specifications
```

如果采用文件导出：

```text
project/
│
├── project.json
├── assets/
├── snapshots/
└── specifications/
```

---

# 57. History

系统支持 Design Snapshot。

例如：

```text
design_001
design_002
design_003
```

每个 Snapshot 保存完整 DesignState。

支持：

```text
Restore
Duplicate
Compare
Delete
```

---

# 58. 数据持久化

第一阶段优先：

```text
localStorage
```

如果需要存储大量图片或项目数据：

```text
IndexedDB
```

不需要后端数据库。

---

# 59. Export

支持：

```text
Copy Specification
Export TXT
Export JSON
Export Markdown
```

JSON 用于：

> 保存完整 DesignState。

TXT / Markdown 用于：

> 直接复制给外部 LLM。

---

# 60. JSON 导出

推荐结构：

```json
{
  "version": "1.0",
  "project": {
    "id": "project_001",
    "name": "Perfume Campaign"
  },
  "designState": {},
  "specification": {},
  "metadata": {
    "createdAt": "",
    "updatedAt": ""
  }
}
```

---

# 61. LLM 架构原则

第一阶段：

> 完全不接入 LLM。

后续如果增加 LLM，只能作为辅助模块。

正确：

```text
Natural Language
↓
LLM
↓
Structured Parameters
↓
DesignState
```

或者：

```text
Reference Image
↓
Vision Model
↓
Parameter Mapping
↓
DesignState
```

错误：

```text
User
↓
LLM
↓
Final Prompt
```

LLM 不能取代 Design Engine。

---

# 62. Reference Image

未来支持：

```text
Reference Image
↓
Visual Analysis
↓
Parameter Mapping
↓
DesignState
↓
User Correction
↓
Specification
```

不要直接：

```text
Reference Image
↓
Prompt
```

因为系统核心资产仍然应该是：

> DesignState。

---

# 63. Image Generation

图片生成不是 V1 核心。

未来可以作为独立 Adapter：

```text
ImageGenerator
    │
    ├── ComfyUIAdapter
    ├── FluxAdapter
    ├── SDXLAdapter
    └── ExternalAPIAdapter
```

但这些模块不得影响核心 Specification Engine。

---

# 64. 第一阶段禁止引入

除非有实际需求，否则不引入：

- LLM API
- Backend
- PostgreSQL
- Redis
- GraphQL
- Microservices
- Kubernetes
- Message Queue
- Docker
- 用户账号系统
- 云端项目同步

第一阶段：

```text
React
TypeScript
Vite
Zustand
JSON
localStorage / IndexedDB
```

足够完成 MVP。

---

# 65. 数据驱动原则

参数、Preset、Semantic Rule、Constraint Rule、Specification Template 都应该尽可能数据驱动。

错误：

```ts
if (style === "luxury") {
  ...
}
```

推荐：

```text
data/semantic-rules/
```

通过规则配置实现。

---

# 66. 新增参数流程

新增参数必须经过：

```text
Parameter Definition
        ↓
User-facing Mapping
        ↓
Semantic Mapping
        ↓
Specification Mapping
        ↓
Constraint Mapping
        ↓
UI Render
        ↓
Test
```

UI 不应该因为增加参数而新增大量业务代码。

---

# 67. 新增视觉风格流程

例如新增：

```text
Japanese Minimal
```

主要新增：

```text
Preset
Semantic Rules
Specification Mapping
```

不应该修改大量 React Component。

---

# 68. TypeScript 原则

核心对象必须定义 TypeScript 类型。

至少包括：

```text
DesignState
ParameterDefinition
ParameterOption
Preset
SemanticRule
ConstraintRule
SpecificationFragment
SpecificationTemplate
Project
DesignSnapshot
ModelProfile
```

禁止核心业务大量使用：

```ts
any
```

---

# 69. 测试策略

优先测试 Engine。

重点：

```text
Parameter Engine
Semantic Engine
Constraint Engine
Specification Compiler
```

---

# 70. Specification Compiler 测试

必须满足：

```text
相同 DesignState
→
相同 Specification
```

以及：

```text
修改单个参数
→
只影响相关 Specification Fragment
```

---

# 71. Constraint 测试

至少测试：

```text
合法组合
冲突组合
边界值
自动平衡
Hard Restriction
```

---

# 72. 架构原则

整个项目必须遵循：

- Single Responsibility
- Separation of Concerns
- Data-driven Architecture
- Loose Coupling
- High Cohesion
- Composition over Inheritance
- Type Safety
- Testability

---

# 73. 文件管理原则

禁止：

```text
utils-final.ts
utils-new.ts
utils-new2.ts
```

禁止重复创建相同职责的文件。

修改代码之前：

1. 先搜索已有模块。
2. 判断是否可以扩展。
3. 如果可以，优先修改已有模块。
4. 只有不存在合适模块时才创建新文件。

---

# 74. MVP 开发阶段

## Phase 1：项目初始化

完成：

```text
React
TypeScript
Vite
Zustand
Tailwind CSS
```

建立基础目录。

---

## Phase 2：核心数据模型

建立：

```text
DesignState
ParameterDefinition
ParameterOption
Preset
SemanticRule
ConstraintRule
SpecificationFragment
SpecificationTemplate
Project
Snapshot
```

---

## Phase 3：Parameter Engine

完成：

```text
Parameter Definition
Parameter Validation
Parameter State
Default Value
Parameter UI Schema
```

---

## Phase 4：Knowledge Base

建立第一版视觉知识库：

```text
Canvas
Composition
Camera
Lighting
Environment
Props
Color
Material
Style
Mood
```

---

## Phase 5：Semantic Engine

至少实现：

```text
高级感
极简
商业感
自然
科技
温暖
冷峻
优雅
活泼
戏剧性
```

---

## Phase 6：Constraint Engine

实现：

```text
Suggestion
Warning
Auto Balance
Hard Restriction
```

---

## Phase 7：Specification Compiler

实现：

```text
DesignState
↓
Visual Specification
```

---

## Phase 8：Editor UI

实现：

```text
Parameter Panel
Preview
Specification Panel
Warning
Preset
```

---

## Phase 9：Project / History

实现：

```text
Save
Load
Duplicate
Snapshot
Restore
Compare
```

---

## Phase 10：Export

实现：

```text
Copy
TXT
Markdown
JSON
```

---

# 75. MVP 最小闭环

必须优先完成：

```text
Create Project
↓
Upload Product
↓
Choose Parameters
↓
DesignState
↓
Semantic Resolution
↓
Constraint Check
↓
Specification Compiler
↓
Visual Specification
↓
Copy
```

只要这个闭环成立：

> MVP 即成立。

---

# 76. MVP 聚焦场景

第一版聚焦：

> 单产品电商主视觉图。

例如：

- 护肤品
- 香水
- 手机
- 耳机
- 水杯
- 鞋
- 食品包装
- 小型消费电子

暂时不重点覆盖：

- 多人物复杂场景
- 长视频
- 复杂角色
- 建筑效果图
- 游戏概念设计

---

# 77. 第一阶段核心资产

按重要程度：

```text
1. Visual Parameter System
2. Knowledge Base
3. Semantic Rules
4. Constraint Rules
5. Specification Compiler
6. Specification Templates
7. UI
8. Project System
```

不要本末倒置。

UI 漂亮并不能替代视觉参数知识库。

---

# 78. 最终产品演化

未来可以形成：

```text
                    Visual Composer
                           │
              Visual Design Language
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   E-commerce          Advertising        Social Media
      Visual              Visual             Visual
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                    Design Engine
                           │
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
      Image              Video             Layout
      Design             Design            Design
```

最终目标不是一个 Prompt 网站。

而是一套：

> 可参数化、可解释、可扩展的视觉设计语言系统。

---

# 79. 开发纪律

开发过程中必须遵守：

1. 不破坏已有模块职责。
2. 不把业务逻辑塞入 UI。
3. 不把最终 Prompt 作为核心数据。
4. 不让 LLM 成为核心依赖。
5. 不重复创建功能相同的文件。
6. 新功能优先扩展已有模块。
7. 核心 Engine 必须可以独立测试。
8. 所有核心数据结构必须类型安全。
9. 新增视觉概念优先通过数据和规则实现。
10. 不为了快速开发而破坏长期架构。
11. 不擅自增加不必要的技术栈。
12. 每完成一个 Phase 必须检查架构是否仍然符合本文档。

---

# 80. Phase 完成汇报规范

每完成一个开发阶段，必须报告：

```text
## 本阶段完成

- xxx
- xxx
- xxx

## 修改文件

- xxx
- xxx

## 当前目录结构

xxx

## 当前可运行功能

xxx

## 运行方式

xxx

## 已知问题

xxx

## 架构债务

xxx

## 下一阶段

xxx
```

禁止只回复：

> 完成了。

---

# 81. 最终核心架构

```text
                       USER
                        │
                        ▼
              ┌─────────────────┐
              │  Visual UI      │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  DesignState    │
              └────────┬────────┘
                       │
             ┌─────────┴─────────┐
             ▼                   ▼
      Semantic Engine      Knowledge Base
             │                   │
             └─────────┬─────────┘
                       ▼
              ┌─────────────────┐
              │ Constraint      │
              │ Engine          │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ Specification   │
              │ Compiler        │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ Visual          │
              │ Specification   │
              └────────┬────────┘
                       │
                 COPY / EXPORT
                       │
                       ▼
              ┌─────────────────┐
              │ External LLM    │
              └────────┬────────┘
                       │
                       ▼
                 FINAL PROMPT
                       │
                       ▼
                 IMAGE MODEL
```

---

# 82. 最核心原则

Visual Composer 必须始终遵循：

> **Don't make users learn prompts.**
>
> **Make visual design understandable.**

中文：

> 不要让用户学习 Prompt。
>
> 要让用户能够理解、选择和控制视觉设计。

软件真正要解决的是：

```text
模糊审美
    ↓
可操作参数
    ↓
结构化视觉规格
    ↓
外部 AI
```

而不是：

```text
模糊需求
    ↓
软件自己猜
    ↓
最终 Prompt
```

---

# 83. 一句话定义

Visual Composer：

> **一个不依赖大模型的视觉需求规格生成器，将普通人的审美意图转换为详细、结构化、低歧义的 Visual Specification，再交由用户选择的外部大模型生成最终 Prompt。**
