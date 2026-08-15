/**
 * 参数分类元数据
 *
 * 用于 UI 渲染时的分类标题、图标、显示顺序。
 * 数据驱动：新增分类只需追加一项。
 *
 * required 字段标记必需模块（用户不可禁用）。
 */

export interface CategoryMeta {
  id: string;
  name: string;
  description: string;
  order: number;
  /** 默认是否折叠 */
  defaultCollapsed?: boolean;
  /** 是否为必需模块（用户不可禁用，始终在画布上显示） */
  required?: boolean;
}

export const categoryMetadata: CategoryMeta[] = [
  // ========== 基础视觉层 ==========
  {
    id: "canvas",
    name: "画布",
    description: "画幅、方向、分辨率等基础设置。",
    order: 10,
    required: true,
  },
  {
    id: "composition",
    name: "构图",
    description: "产品占比、位置、留白、对称等。",
    order: 20,
  },
  {
    id: "camera",
    name: "相机",
    description: "相机角度、焦距、景深等。",
    order: 30,
    defaultCollapsed: true,
  },
  {
    id: "lighting",
    name: "光影",
    description: "光线方向、柔和度、强度、阴影等。",
    order: 40,
  },
  {
    id: "environment",
    name: "环境",
    description: "背景、台面、空间类型、氛围等。",
    order: 50,
  },
  {
    id: "props",
    name: "道具",
    description: "道具密度、类型、位置等。",
    order: 60,
    defaultCollapsed: true,
  },
  {
    id: "color",
    name: "色彩",
    description: "主色、饱和度、亮度、和谐方案等。",
    order: 70,
  },
  {
    id: "material",
    name: "材质",
    description: "粗糙度、光泽、反射、金属感等。",
    order: 80,
    defaultCollapsed: true,
  },

  // ========== 商业语义层 ==========
  {
    id: "model",
    name: "模特",
    description: "模特数量、露脸程度、互动强度等。",
    order: 90,
    defaultCollapsed: true,
  },
  {
    id: "text-layout",
    name: "文字版式",
    description: "文字区域、Logo 位、卖点标签、安全区等。",
    order: 100,
    defaultCollapsed: true,
  },
];

export function getCategoryMeta(id: string): CategoryMeta | undefined {
  return categoryMetadata.find((c) => c.id === id);
}
