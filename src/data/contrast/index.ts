/**
 * 对比图配置
 *
 * 数据驱动：每个参数可自定义梯度档位（数量与名称均可变）。
 * 图片路径自动推导：src/assets/参数效果对比图/{imageCategory}/{imageKey}.{ext}
 *
 * imageCategory: 中文分类目录名（与用户图片目录一致）
 * imageKey:      中文图片文件名（不含扩展名，与用户图片文件名一致）
 *
 * 用户只需：
 * 1. 在此配置中定义参数的档位（imageCategory + imageKey 对应实际图片）
 * 2. 将图片放入 src/assets/参数效果对比图/{imageCategory}/ 目录
 * 3. 图片命名与 imageKey 一致，如 极低.webp / 高.webp / 极高.webp
 *
 * 若图片不存在，组件会显示占位符提示。
 */

export interface ContrastLevel {
  /** 档位 ID（英文，用于内部标识） */
  id: string;
  /** 档位显示名称 */
  label: string;
  /** 该档位对应的参数值 */
  value: unknown;
  /** 图片文件名（不含扩展名），对应 src/assets/参数效果对比图/{imageCategory}/{imageKey}.webp */
  imageKey: string;
  /** 档位说明（可选） */
  description?: string;
}

export interface ContrastConfig {
  /** 对应的参数 ID */
  parameterId: string;
  /** 图片分类目录名（中文，与 assets/参数效果对比图/ 下的子目录名一致） */
  imageCategory: string;
  /** 梯度档位列表 */
  levels: ContrastLevel[];
}

/**
 * 内置对比图配置
 *
 * 对应用户提供的图片：src/assets/参数效果对比图/{分类}/{档位}.webp
 * 档位数量灵活：可 2 档、3 档、4 档、5 档或任意数量。
 */
export const builtinContrastConfigs: ContrastConfig[] = [
  // ========== 光影 ==========
  {
    parameterId: "lighting.softness",
    imageCategory: "光线柔和度",
    levels: [
      { id: "low", label: "极低", value: 0.1, imageKey: "极低", description: "硬光，阴影锐利" },
      { id: "high", label: "高", value: 0.7, imageKey: "高", description: "自然柔和" },
      { id: "max", label: "极高", value: 0.95, imageKey: "极高", description: "柔光，阴影弥散" },
    ],
  },
  {
    parameterId: "lighting.direction",
    imageCategory: "光线方向",
    levels: [
      { id: "front", label: "正面光", value: "front", imageKey: "正面光" },
      { id: "side", label: "侧光", value: "side", imageKey: "侧光" },
      { id: "back", label: "背光", value: "back", imageKey: "背光" },
      { id: "upper-left", label: "左上", value: "upper-left", imageKey: "左上" },
      { id: "upper-right", label: "右上", value: "upper-right", imageKey: "右上" },
      { id: "top", label: "顶光", value: "top", imageKey: "顶光" },
      { id: "bottom", label: "底光", value: "bottom", imageKey: "底光" },
    ],
  },
  {
    parameterId: "lighting.sourceSize",
    imageCategory: "光源大小",
    levels: [
      { id: "small", label: "小", value: "small", imageKey: "小", description: "点光源，阴影硬" },
      { id: "medium", label: "中", value: "medium", imageKey: "中" },
      { id: "large", label: "大", value: "large", imageKey: "大", description: "面光源，阴影柔" },
    ],
  },
  {
    parameterId: "lighting.shadow",
    imageCategory: "阴影类型",
    levels: [
      { id: "none", label: "无阴影", value: "none", imageKey: "无阴影" },
      { id: "soft", label: "柔阴影", value: "soft", imageKey: "柔阴影" },
      { id: "hard", label: "硬阴影", value: "hard", imageKey: "硬阴影" },
      { id: "long", label: "长投影", value: "long", imageKey: "长阴影" },
    ],
  },
  {
    parameterId: "lighting.highlight",
    imageCategory: "高光",
    levels: [
      { id: "controlled", label: "克制", value: "controlled", imageKey: "克制" },
      { id: "balanced", label: "平衡", value: "balanced", imageKey: "平衡" },
      { id: "strong", label: "强烈", value: "strong", imageKey: "强烈" },
      { id: "metallic", label: "金属高光", value: "metallic", imageKey: "金属高光" },
    ],
  },
  {
    parameterId: "lighting.rimLight",
    imageCategory: "轮廓光",
    levels: [
      { id: "off", label: "关闭", value: false, imageKey: "关闭" },
      { id: "on", label: "开启", value: true, imageKey: "开启" },
    ],
  },

  // ========== 材质 ==========
  {
    parameterId: "material.roughness",
    imageCategory: "粗糙度",
    levels: [
      { id: "low", label: "极低", value: 0.1, imageKey: "极低", description: "镜面光滑" },
      { id: "mid", label: "中", value: 0.5, imageKey: "中" },
      { id: "high", label: "极高", value: 0.9, imageKey: "极高", description: "磨砂粗糙" },
    ],
  },

  // ========== 构图 ==========
  {
    parameterId: "composition.productScale",
    imageCategory: "产品占比",
    levels: [
      { id: "xs", label: "小", value: 0.25, imageKey: "小" },
      { id: "s", label: "中", value: 0.45, imageKey: "中" },
      { id: "m", label: "大", value: 0.65, imageKey: "大" },
      { id: "l", label: "突出", value: 0.8, imageKey: "突出" },
      { id: "xl", label: "铺满", value: 0.95, imageKey: "铺满" },
    ],
  },
  {
    parameterId: "composition.productPosition",
    imageCategory: "产品位置",
    levels: [
      { id: "center", label: "中心", value: "center", imageKey: "中心" },
      { id: "left", label: "左侧", value: "left", imageKey: "左侧" },
      { id: "right", label: "右侧", value: "right", imageKey: "右侧" },
      { id: "top", label: "顶部", value: "top", imageKey: "顶部" },
      { id: "bottom", label: "底部", value: "bottom", imageKey: "底部" },
      { id: "upper-left", label: "左上", value: "upper-left", imageKey: "左上" },
      { id: "upper-right", label: "右上", value: "upper-right", imageKey: "右上" },
      { id: "lower-left", label: "左下", value: "lower-left", imageKey: "左下" },
      { id: "lower-right", label: "右下", value: "lower-right", imageKey: "右下" },
    ],
  },
  {
    parameterId: "composition.negativeSpace",
    imageCategory: "画面留白",
    levels: [
      { id: "low", label: "极低", value: 0.1, imageKey: "极低", description: "画面饱满" },
      { id: "mid", label: "中上", value: 0.6, imageKey: "中上" },
      { id: "high", label: "极高", value: 0.9, imageKey: "极高", description: "大量留白" },
    ],
  },
  {
    parameterId: "composition.symmetry",
    imageCategory: "对称性",
    levels: [
      { id: "low", label: "极低", value: 0.1, imageKey: "极低", description: "自由不对称" },
      { id: "mid", label: "中下", value: 0.4, imageKey: "中下" },
      { id: "high", label: "极高", value: 0.9, imageKey: "极高", description: "严格对称" },
    ],
  },
  {
    parameterId: "composition.layout",
    imageCategory: "布局复杂度",
    levels: [
      { id: "minimal", label: "极简", value: "minimal", imageKey: "极简" },
      { id: "low", label: "简单", value: "low", imageKey: "简单" },
      { id: "medium", label: "中等", value: "medium", imageKey: "中等" },
      { id: "high", label: "复杂", value: "high", imageKey: "复杂" },
    ],
  },
  {
    parameterId: "composition.balance",
    imageCategory: "平衡方式",
    levels: [
      { id: "symmetric", label: "对称", value: "symmetric", imageKey: "对称" },
      { id: "asymmetric", label: "非对称", value: "asymmetric", imageKey: "非对称" },
      { id: "rule-of-thirds", label: "三分法", value: "rule-of-thirds", imageKey: "三分法" },
      { id: "radial", label: "发射", value: "radial", imageKey: "发射" },
    ],
  },
  {
    parameterId: "composition.visualWeight",
    imageCategory: "视觉重心",
    levels: [
      { id: "product-dominant", label: "产品主导", value: "product-dominant", imageKey: "产品主导" },
      { id: "balanced", label: "平衡", value: "balanced", imageKey: "平衡" },
      { id: "atmosphere-dominant", label: "氛围主导", value: "atmosphere-dominant", imageKey: "氛围主导" },
    ],
  },

  // ========== 相机 ==========
  {
    parameterId: "camera.angle",
    imageCategory: "相机角度",
    levels: [
      { id: "eye-level", label: "平视", value: "eye-level", imageKey: "平视" },
      { id: "low-angle", label: "仰视", value: "low-angle", imageKey: "仰视" },
      { id: "high-angle", label: "俯视", value: "high-angle", imageKey: "俯视" },
      { id: "top-down", label: "顶视", value: "top-down", imageKey: "顶视" },
      { id: "dutch", label: "荷兰角", value: "dutch", imageKey: "荷兰角" },
    ],
  },
];

/** 对比图配置注册表 */
const configMap = new Map<string, ContrastConfig>(
  builtinContrastConfigs.map((c) => [c.parameterId, c])
);

export function getContrastConfig(parameterId: string): ContrastConfig | undefined {
  return configMap.get(parameterId);
}

export function getContrastableParameterIds(): string[] {
  return Array.from(configMap.keys());
}

export function registerContrastConfig(config: ContrastConfig): void {
  configMap.set(config.parameterId, config);
}
