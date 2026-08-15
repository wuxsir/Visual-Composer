/**
 * 通用参数画面感映射
 *
 * 覆盖：canvas / composition / camera / lighting / environment / props / color / material
 * 这些参数不依赖产品子品类，只做值 → 画面感短语的转译。
 */

import type { VisualPhraseFn } from "./types";

// ========== Canvas ==========
export const canvasAspectRatioVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    "1:1": "square aspect ratio",
    "4:5": "vertical 4:5 aspect ratio",
    "3:4": "vertical 3:4 aspect ratio",
    "9:16": "vertical 9:16 aspect ratio (story format)",
    "4:3": "horizontal 4:3 aspect ratio",
    "16:9": "horizontal 16:9 aspect ratio",
    "3:2": "horizontal 3:2 aspect ratio",
  };
  return map[v] ?? `${v} aspect ratio`;
};

export const canvasOrientationVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    landscape: "landscape orientation",
    portrait: "portrait orientation",
    square: "square orientation",
  };
  return map[v] ?? "";
};

export const canvasResolutionVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    standard: "standard resolution",
    high: "high resolution, sharp detail",
    ultra: "ultra-high resolution, finest detail capture",
  };
  return map[v] ?? "";
};

export const canvasCropVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    "no-crop": "full frame, no cropping",
    tight: "tight crop for intimate framing",
    artistic: "artistic crop for creative composition",
  };
  return map[v] ?? "";
};

export const canvasSafeAreaVisual: VisualPhraseFn = (value) => {
  return value ? "safe area margins maintained" : "";
};

// ========== Composition ==========
export const compositionProductScaleVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.25) return "product very small in frame, lots of surrounding space";
  if (v <= 0.45) return "product at modest scale, balanced with environment";
  if (v <= 0.65) return "product at prominent medium-large scale";
  if (v <= 0.8) return "product large and dominant in frame";
  return "product filling nearly entire frame";
};

export const compositionProductPositionVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    center: "product centered in frame",
    left: "product positioned left",
    right: "product positioned right",
    top: "product positioned upper area",
    bottom: "product positioned lower area",
    "upper-left": "product in upper-left",
    "upper-right": "product in upper-right",
    "lower-left": "product in lower-left",
    "lower-right": "product in lower-right",
  };
  return map[v] ?? "";
};

export const compositionProductOrientationVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    front: "product shown front-facing",
    "three-quarter": "product shown at three-quarter angle",
    side: "product shown from the side",
    back: "product shown from the back",
    "top-down": "product shown from top-down view",
  };
  return map[v] ?? "";
};

export const compositionNegativeSpaceVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "minimal negative space, frame densely filled";
  if (v <= 0.4) return "limited negative space around product";
  if (v <= 0.6) return "moderate negative space, balanced breathing room";
  if (v <= 0.8) return "generous negative space surrounding product";
  return "vast negative space, product isolated in emptiness";
};

export const compositionSymmetryVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "asymmetric, deliberately off-balance composition";
  if (v <= 0.4) return "loosely balanced composition";
  if (v <= 0.6) return "moderately symmetrical composition";
  if (v <= 0.8) return "strongly symmetrical composition";
  return "perfectly symmetrical, mirror-like composition";
};

export const compositionVisualWeightVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    "product-dominant": "visual weight concentrated on product",
    balanced: "balanced visual weight between product and atmosphere",
    "atmosphere-dominant": "visual weight leaning toward atmosphere and mood",
  };
  return map[v] ?? "";
};

export const compositionLayoutVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    minimal: "minimalist layout, sparse elements",
    low: "low-density layout, few elements",
    medium: "medium-density layout, moderate elements",
    high: "high-density layout, rich visual layering",
  };
  return map[v] ?? "";
};

export const compositionBalanceVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    symmetric: "symmetric balance",
    asymmetric: "asymmetric balance with dynamic tension",
    radial: "radial balance emanating from center",
    "rule-of-thirds": "rule-of-thirds balance composition",
  };
  return map[v] ?? "";
};

// ========== Camera ==========
export const cameraAngleVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    "eye-level": "shot at eye level",
    "low-angle": "low-angle shot looking up at product",
    "high-angle": "high-angle shot looking down at product",
    "top-down": "flat lay top-down view",
    dutch: "dutch angle, tilted camera for dynamic feel",
  };
  return map[v] ?? "";
};

export const cameraPerspectiveVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    natural: "natural perspective, true-to-eye proportions",
    wide: "wide-angle perspective with spatial expansion",
    telephoto: "telephoto perspective, compressed depth",
    isometric: "isometric perspective",
    orthographic: "orthographic, flat projection",
  };
  return map[v] ?? "";
};

export const cameraFocalLengthVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 24) return "ultra-wide lens, expansive view with slight distortion";
  if (v <= 35) return "wide-angle lens, broad scene capture";
  if (v <= 50) return "standard 50mm lens, natural field of view";
  if (v <= 85) return "short telephoto lens, flattering compression";
  if (v <= 135) return "telephoto lens, strong depth compression";
  return "long telephoto lens, extreme compression and shallow depth";
};

export const cameraDepthOfFieldVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "deep focus, everything sharp front to back";
  if (v <= 0.4) return "moderate depth of field, background mostly sharp";
  if (v <= 0.6) return "medium depth of field, background beginning to blur";
  if (v <= 0.8) return "shallow depth of field, creamy background blur";
  return "extremely shallow depth of field, razor-thin focus plane, heavy bokeh";
};

export const cameraFocusVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    product: "focus locked sharply on product",
    front: "focus on foreground elements",
    background: "focus on background, product softly blurred",
    environment: "focus distributed across environment",
  };
  return map[v] ?? "";
};

export const cameraDistanceVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    "close-up": "extreme close-up, fine surface detail visible",
    near: "near shot, product fills most of frame",
    medium: "medium shot, product with surrounding context",
    far: "wide shot, product small in environment",
  };
  return map[v] ?? "";
};

// ========== Lighting ==========
export const lightingDirectionVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    front: "front lighting, even illumination on product",
    back: "backlighting, rim glow around product silhouette",
    side: "side lighting, strong directional shadows",
    "upper-left": "light from upper-left, natural studio positioning",
    "upper-right": "light from upper-right, natural studio positioning",
    top: "top lighting, overhead illumination",
    bottom: "bottom lighting, dramatic upward glow",
  };
  return map[v] ?? "";
};

export const lightingSourceSizeVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    small: "small hard light source, sharp-edged shadows",
    medium: "medium-sized light source, naturally soft shadows",
    large: "large softbox light, diffuse wrap-around shadows",
  };
  return map[v] ?? "";
};

export const lightingSoftnessVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "hard light, razor-sharp shadow edges";
  if (v <= 0.4) return "semi-hard light, defined shadows";
  if (v <= 0.6) return "balanced light quality, natural shadow transition";
  if (v <= 0.8) return "soft light, gentle gradient shadows";
  return "very soft diffused light, shadowless wrap-around illumination";
};

export const lightingIntensityVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "very dim lighting, moody and dark";
  if (v <= 0.4) return "low-key lighting, dramatic shadows";
  if (v <= 0.6) return "moderate lighting intensity";
  if (v <= 0.8) return "bright, well-lit scene";
  return "very bright, high-key illumination";
};

export const lightingContrastVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "low contrast, flat even tones";
  if (v <= 0.4) return "gentle contrast, soft tonal range";
  if (v <= 0.6) return "moderate contrast, natural tonal separation";
  if (v <= 0.8) return "strong contrast, bold light and shadow";
  return "extreme contrast, stark chiaroscuro effect";
};

export const lightingShadowVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    none: "no visible shadows, shadowless setup",
    soft: "soft diffused shadows beneath product",
    hard: "hard-edged defined shadows",
    long: "long stretched shadows for dramatic effect",
  };
  return map[v] ?? "";
};

export const lightingHighlightVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    controlled: "controlled highlights, no blown-out areas",
    balanced: "balanced highlights with natural specular reflection",
    strong: "strong bright highlights for glossy appeal",
    metallic: "metallic specular highlights, sharp reflective glints",
  };
  return map[v] ?? "";
};

export const lightingRimLightVisual: VisualPhraseFn = (value) => {
  return value ? "rim light outlining product edge for separation" : "";
};

export const lightingAmbientLightVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "minimal ambient fill, deep shadow areas";
  if (v <= 0.4) return "low ambient fill, shadows retain depth";
  if (v <= 0.6) return "moderate ambient fill, balanced shadow detail";
  if (v <= 0.8) return "high ambient fill, shadows largely lifted";
  return "very high ambient fill, nearly shadowless environment";
};

// ========== Environment ==========
export const environmentBackgroundVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    "pure-white": "pure white background",
    "warm-off-white": "warm off-white background",
    "cool-gray": "cool gray background",
    gradient: "gradient background with smooth color transition",
    studio: "professional studio backdrop",
    "natural-scene": "natural scene background with real environment",
    abstract: "abstract background with artistic elements",
    dark: "dark background for dramatic contrast",
  };
  return map[v] ?? "";
};

export const environmentSurfaceVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    "matte-stone": "matte stone surface",
    wood: "wooden surface with natural grain",
    marble: "marble surface with elegant veining",
    glass: "glass surface with reflective sheen",
    fabric: "fabric surface with soft texture",
    metal: "metallic surface",
    concrete: "concrete surface, industrial texture",
    none: "no visible surface, product floating",
  };
  return map[v] ?? "";
};

export const environmentTypeVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    studio: "studio environment",
    indoor: "indoor environment with interior setting",
    outdoor: "outdoor environment with natural setting",
    abstract: "abstract environment with surreal elements",
    "minimal-void": "minimal void, product in empty space",
  };
  return map[v] ?? "";
};

export const environmentDepthVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    flat: "flat backdrop, no depth",
    shallow: "shallow environment depth",
    medium: "medium environment depth with visible layers",
    deep: "deep environment with expansive spatial feel",
  };
  return map[v] ?? "";
};

export const environmentAtmosphereVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    clean: "clean, clear atmosphere",
    hazy: "hazy atmosphere with soft diffusion",
    dreamy: "dreamy atmosphere with ethereal glow",
    dramatic: "dramatic atmosphere with intense mood",
    foggy: "foggy atmosphere with visible mist",
  };
  return map[v] ?? "";
};

// ========== Props ==========
export const propsDensityVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "no props, product alone";
  if (v <= 0.4) return "sparse props, one or two accent items";
  if (v <= 0.6) return "moderate props complementing product";
  if (v <= 0.8) return "abundant props enriching the scene";
  return "dense prop arrangement, rich visual layering around product";
};

export const propsTypeVisual: VisualPhraseFn = (value) => {
  if (!Array.isArray(value) || value.length === 0) return "";
  const map: Record<string, string> = {
    botanical: "botanical elements like leaves and flowers",
    fabric: "fabric drapes and textiles",
    geometric: "geometric shapes and forms",
    liquid: "liquid splashes and droplets",
    smoke: "smoke and vapor effects",
    stone: "stone and rock textures",
    metal: "metallic objects",
    paper: "paper and cardboard elements",
    glass: "glass objects and shards",
  };
  const labels = value.map((v) => map[String(v)] ?? String(v)).filter(Boolean);
  return labels.length > 0 ? `props including ${labels.join(", ")}` : "";
};

export const propsSizeVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    tiny: "tiny props, subtle accents",
    small: "small props beside product",
    medium: "medium-sized props",
    large: "large props as prominent scene elements",
  };
  return map[v] ?? "";
};

export const propsPositionVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    foreground: "props in foreground, in front of product",
    beside: "props placed beside product",
    background: "props in background behind product",
    scattered: "props scattered throughout the scene",
  };
  return map[v] ?? "";
};

export const propsComplexityVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    minimal: "minimal prop complexity, clean and simple",
    simple: "simple prop arrangement",
    moderate: "moderate prop complexity with varied elements",
    complex: "complex prop arrangement with intricate details",
  };
  return map[v] ?? "";
};

// ========== Color ==========
export const colorDominantVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    "warm-neutral": "warm neutral dominant tones",
    "cool-neutral": "cool neutral dominant tones",
    white: "white dominant palette",
    black: "black dominant palette",
    earth: "earth tone dominant palette",
    pastel: "pastel dominant palette, soft and muted",
    jewel: "jewel tone dominant palette, rich and saturated",
    neon: "neon dominant palette, vibrant and electric",
    monochrome: "monochrome palette",
  };
  return map[v] ?? "";
};

export const colorSecondaryVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  if (v === "none") return "";
  const map: Record<string, string> = {
    "warm-neutral": "warm neutral secondary tones",
    "cool-neutral": "cool neutral secondary tones",
    earth: "earth tone secondary accents",
    pastel: "pastel secondary accents",
    jewel: "jewel tone secondary accents",
  };
  return map[v] ?? "";
};

export const colorAccentVisual: VisualPhraseFn = (value) => {
  if (typeof value !== "string") return "";
  return `accent color ${value}`;
};

export const colorSaturationVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "desaturated, near-monochrome tones";
  if (v <= 0.4) return "low saturation, muted colors";
  if (v <= 0.6) return "moderate saturation, natural color intensity";
  if (v <= 0.8) return "vivid saturation, bold colors";
  return "extreme saturation, hyper-vibrant colors";
};

export const colorBrightnessVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "very dark overall brightness, low-key";
  if (v <= 0.4) return "dim brightness, moody tones";
  if (v <= 0.6) return "moderate brightness, balanced exposure";
  if (v <= 0.8) return "bright overall illumination";
  return "very bright, high-key luminance";
};

export const colorContrastVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "low color contrast, flat tonal range";
  if (v <= 0.4) return "gentle color contrast";
  if (v <= 0.6) return "moderate color contrast";
  if (v <= 0.8) return "strong color contrast";
  return "extreme color contrast, stark tonal separation";
};

export const colorWarmthVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "very cool color temperature, blue-tinted";
  if (v <= 0.4) return "cool color temperature";
  if (v <= 0.6) return "neutral color temperature";
  if (v <= 0.8) return "warm color temperature, golden tint";
  return "very warm color temperature, amber tones";
};

export const colorHarmonyVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    monochromatic: "monochromatic color harmony",
    analogous: "analogous color harmony, adjacent hues",
    complementary: "complementary color harmony, contrasting hues",
    triadic: "triadic color harmony, three-point balance",
    "split-complementary": "split-complementary color harmony",
  };
  return map[v] ?? "";
};

export const colorCountVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    single: "single color throughout",
    limited: "limited color palette, two to three hues",
    moderate: "moderate color palette, four to five hues",
    rich: "rich color palette, multiple hues",
  };
  return map[v] ?? "";
};

// ========== Material ==========
export const materialRoughnessVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "mirror-smooth surface, glossy reflection";
  if (v <= 0.4) return "smooth surface with slight sheen";
  if (v <= 0.6) return "moderately textured surface";
  if (v <= 0.8) return "rough surface with visible grain";
  return "very rough, heavily textured surface";
};

export const materialGlossinessVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "matte finish, no gloss";
  if (v <= 0.4) return "low-gloss satin finish";
  if (v <= 0.6) return "medium gloss, semi-reflective";
  if (v <= 0.8) return "high gloss, reflective shine";
  return "mirror-like gloss, pristine reflective surface";
};

export const materialReflectionVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "no reflection, light absorbed by surface";
  if (v <= 0.4) return "subtle reflection, faint environment bounce";
  if (v <= 0.6) return "moderate reflection, environment partially visible";
  if (v <= 0.8) return "strong reflection, clear mirror-like bounce";
  return "perfect mirror reflection, environment sharply reflected";
};

export const materialTransparencyVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "fully opaque material";
  if (v <= 0.4) return "slightly translucent, faint light passage";
  if (v <= 0.6) return "semi-transparent, light passing through";
  if (v <= 0.8) return "highly transparent, clearly see-through";
  return "fully transparent, glass-like clarity";
};

export const materialMetallicVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.2) return "non-metallic surface, dielectric appearance";
  if (v <= 0.4) return "subtle metallic hints";
  if (v <= 0.6) return "semi-metallic surface with reflective sheen";
  if (v <= 0.8) return "strongly metallic, chrome-like reflection";
  return "fully metallic, polished metal surface";
};

export const materialTextureVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  const map: Record<string, string> = {
    smooth: "smooth surface texture",
    matte: "matte surface texture",
    brushed: "brushed metal texture",
    textured: "visible textured surface pattern",
    patterned: "patterned surface with decorative texture",
  };
  return map[v] ?? "";
};
