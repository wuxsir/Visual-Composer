import type { Preset } from "@/types";

/**
 * 内置预设
 *
 * Preset 保存参数状态，而不是最终 Prompt。
 * 新增视觉风格只需追加预设，不修改 React 组件。
 *
 * 原 style/mood 模块已移除，预设仅保留可量化参数。
 */
export const builtinPresets: Preset[] = [
  {
    id: "luxury-minimal",
    name: "高级极简",
    description: "克制色彩、大留白、柔和光线，适合美妆与香水主视觉。",
    source: "builtin",
    tags: ["luxury", "minimal", "ecommerce"],
    parameters: {
      "color.saturation": 0.3,
      "color.dominant": "warm-neutral",
      "color.count": "limited",
      "composition.negativeSpace": 0.8,
      "composition.productScale": 0.65,
      "composition.visualWeight": "product-dominant",
      "props.density": 0.15,
      "lighting.softness": 0.85,
      "lighting.contrast": 0.3,
      "lighting.shadow": "soft",
      "environment.background": "warm-off-white",
      "environment.surface": "matte-stone",
    },
  },
  {
    id: "tech-cold",
    name: "科技冷峻",
    description: "冷色调、金属材质、强对比，适合消费电子产品。",
    source: "builtin",
    tags: ["tech", "cold", "electronics"],
    parameters: {
      "color.warmth": 0.2,
      "color.dominant": "cool-neutral",
      "color.saturation": 0.4,
      "color.brightness": 0.55,
      "material.metallic": 0.7,
      "material.glossiness": 0.7,
      "lighting.contrast": 0.7,
      "lighting.intensity": 0.7,
      "lighting.rimLight": true,
      "environment.type": "abstract",
      "environment.background": "dark",
      "composition.productScale": 0.8,
    },
  },
  {
    id: "natural-warm",
    name: "自然温暖",
    description: "暖色、木质台面、植物道具，适合食品与生活类产品。",
    source: "builtin",
    tags: ["natural", "warm", "lifestyle"],
    parameters: {
      "color.warmth": 0.75,
      "color.dominant": "earth",
      "color.saturation": 0.5,
      "environment.surface": "wood",
      "environment.type": "indoor",
      "props.density": 0.4,
      "props.type": ["botanical"],
      "lighting.softness": 0.7,
    },
  },
  {
    id: "dramatic-editorial",
    name: "戏剧杂志",
    description: "强光比、硬阴影、神秘氛围，适合杂志感主视觉。",
    source: "builtin",
    tags: ["dramatic", "editorial"],
    parameters: {
      "lighting.contrast": 0.85,
      "lighting.intensity": 0.75,
      "lighting.shadow": "hard",
      "color.brightness": 0.4,
      "environment.atmosphere": "dramatic",
      "environment.background": "dark",
      "composition.symmetry": 0.7,
      "props.density": 0.2,
    },
  },
  {
    id: "playful-vibrant",
    name: "活泼鲜亮",
    description: "高饱和、丰富色彩、活力氛围，适合年轻消费品牌。",
    source: "builtin",
    tags: ["playful", "vibrant"],
    parameters: {
      "color.saturation": 0.8,
      "color.count": "rich",
      "color.brightness": 0.7,
      "composition.symmetry": 0.3,
      "props.density": 0.5,
      "lighting.intensity": 0.7,
      "lighting.softness": 0.5,
    },
  },
];
