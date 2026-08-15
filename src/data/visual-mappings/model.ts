/**
 * 模特模块画面感映射
 *
 * 品类感知映射：模特与产品的互动动作根据产品子品类变化。
 *
 * 例：interactionStrength=0.9
 *   - cosmetics-lipstick → "model applying lipstick to lips"
 *   - cup-mug            → "model gripping mug with both hands"
 *   - perfume-spray      → "model spritzing perfume onto wrist"
 *
 * 维护说明：
 *   新增子品类时，在 HIGH_INTERACTION_ACTIONS / HOLDING_ACTIONS 中追加对应动作。
 *   缺失子品类会 fallback 到通用描述（不会报错）。
 *
 * 细分原则（mistake.md #4）：
 *   - 动作描述按「使用方式差异」区分，而非外观差异
 *   - 高互动 = 模特正在使用产品（涂抹/饮用/佩戴等）
 *   - 握持   = 模特手持产品展示（未使用）
 */

import type { VisualPhraseFn } from "./types";

/**
 * 高互动强度（0.7-1.0）时，各子品类的具体动作描述。
 * key = productSubcategory, value = 画面动作短语
 */
const HIGH_INTERACTION_ACTIONS: Record<string, string> = {
  // ========== 香水 ==========
  "perfume-spray": "model spritzing perfume onto wrist",
  "perfume-bottle": "model dabbing perfume onto neck",
  "perfume-rollerball": "model rolling perfume onto wrists",
  "perfume-solid": "model dabbing solid perfume onto pulse points",

  // ========== 护肤品 ==========
  "skincare-cream": "model massaging face cream into skin with fingertips",
  "skincare-serum": "model pressing serum onto face with palms",
  "skincare-mask": "model holding sheet mask against face",
  "skincare-toner": "model patting toner into skin with hands",
  "skincare-lotion": "model smoothing lotion onto hand and forearm",
  "skincare-cleanser": "model massaging cleanser onto face in circular motion",
  "skincare-eye-cream": "model tapping eye cream around eye with ring finger",
  "skincare-sunscreen": "model spreading sunscreen across cheek with fingers",
  "skincare-primer": "model smoothing primer across face with fingertips",
  "skincare-essence": "model pressing essence into skin with palms",
  "skincare-oil": "model massaging facial oil between palms and pressing onto face",
  "skincare-spray": "model spritzing facial mist over face with eyes closed",

  // ========== 彩妆 ==========
  "cosmetics-lipstick": "model applying lipstick to her lips",
  "cosmetics-foundation": "model blending foundation onto cheek with sponge",
  "cosmetics-eyeshadow": "model applying eyeshadow with brush to eyelid",
  "cosmetics-mascara": "model brushing mascara onto eyelashes",
  "cosmetics-blush": "model sweeping blush onto cheek with brush",
  "cosmetics-eyeliner": "model drawing eyeliner along lash line",
  "cosmetics-powder": "model dusting loose powder over face with puff",
  "cosmetics-concealer": "model dabbing concealer under eye with fingertip",
  "cosmetics-highlighter": "model sweeping highlighter onto cheekbone with brush",
  "cosmetics-bronzer": "model contouring cheekbone with bronzer using brush",
  "cosmetics-lipgloss": "model applying lip gloss to lips with applicator",
  "cosmetics-brow": "model filling in eyebrow with brow pencil",
  "cosmetics-setting-spray": "model spritzing setting spray over face with eyes closed",
  "cosmetics-primer": "model smoothing makeup primer across face",
  "cosmetics-lip-liner": "model outlining lips with lip liner pencil",

  // ========== 美发用品 ==========
  "haircare-comb": "model combing hair with product in hand",
  "haircare-shampoo": "model massaging shampoo into hair",
  "haircare-conditioner": "model working conditioner through hair strands",
  "haircare-wax": "model sculpting hair with wax on fingertips",
  "haircare-gel": "model smoothing hair gel through hair with palms",
  "haircare-clay": "model texturizing hair with clay between fingertips",
  "haircare-spray": "model spraying hairspray over styled hair",
  "haircare-dye": "model applying hair dye to strands with brush",
  "haircare-oil": "model working hair oil through ends with fingertips",
  "haircare-scalp": "model massaging scalp treatment with fingertips",

  // ========== 电子产品 ==========
  "electronics-phone": "model holding phone up, actively scrolling screen",
  "electronics-headphones": "model wearing headphones, adjusting ear cup",
  "electronics-watch": "model fastening watch onto wrist",
  "electronics-speaker": "model pressing button on speaker",
  "electronics-charger": "model plugging charger into device",
  "electronics-camera": "model holding camera up to eye, framing shot",
  "electronics-tablet": "model holding tablet, swiping screen with finger",
  "electronics-laptop": "model typing on laptop keyboard",
  "electronics-keyboard": "model typing on mechanical keyboard",
  "electronics-mouse": "model gripping computer mouse, clicking",
  "electronics-powerbank": "model connecting power bank to phone",
  "electronics-ereader": "model holding e-reader, reading screen",
  "electronics-game": "model holding game controller, thumbs on buttons",
  "electronics-trimmer": "model shaving with electric trimmer along jawline",

  // ========== 水杯器皿 ==========
  "cup-tumbler": "model drinking from tumbler, lips at rim",
  "cup-glass": "model lifting glass to take a sip",
  "cup-mug": "model gripping mug with both hands, about to drink",
  "cup-bottle": "model tilting bottle to drink",
  "cup-vacuum-bottle": "model pouring from vacuum bottle into cup",
  "cup-tea-cup": "model lifting teacup to lips, sipping",

  // ========== 服饰配饰 ==========
  "fashion-tops": "model pulling on top, adjusting hem",
  "fashion-pants": "model adjusting waistband of pants",
  "fashion-outerwear": "model shrugging on coat, adjusting collar",
  "fashion-handbag": "model holding handbag on shoulder, adjusting strap",
  "fashion-backpack": "model wearing backpack, adjusting shoulder straps",
  "fashion-wallet": "model holding wallet open, slipping card inside",
  "fashion-crossbody": "model wearing crossbody bag, hand resting on bag",
  "fashion-clutch": "model holding clutch in hand against hip",
  "fashion-sneakers": "model lacing up sneakers, tying laces",
  "fashion-leather-shoes": "model slipping on leather shoes",
  "fashion-sandals": "model buckling sandal strap around ankle",
  "fashion-boots": "model pulling on boots, adjusting shaft",
  "fashion-necklace": "model clasping necklace around neck",
  "fashion-ring": "model slipping ring onto finger",
  "fashion-earrings": "model fastening earring to earlobe",
  "fashion-bracelet": "model clasping bracelet around wrist",
  "fashion-watch": "model fastening watch onto wrist",
  "fashion-sunglasses": "model putting on sunglasses, adjusting frame",

  // ========== 食品饮料 ==========
  "food-snack": "model holding snack, about to take a bite",
  "food-supplement": "model holding supplement bottle, pouring pills",
  "food-soda": "model opening soda can, about to drink",
  "food-juice": "model holding juice box, sipping from straw",
  "food-water": "model twisting cap off water bottle, about to drink",
  "food-coffee": "model holding coffee cup, taking a sip",
  "food-tea-drink": "model lifting tea bottle to drink",
  "food-milk": "model pouring milk from carton into glass",
  "food-chips": "model holding chips bag, reaching in for a chip",
  "food-chocolate": "model holding chocolate bar, breaking off a piece",
  "food-candy": "model unwrapping candy, about to eat",
  "food-nuts": "model holding handful of nuts, about to eat",

  // ========== 家居生活 ==========
  "home-furniture": "model sitting on furniture, hand resting on surface",
  "home-lighting": "model reaching to switch on lamp",
  "home-cookware": "model holding cookware, stirring with utensil",
  "home-cutlery": "model holding knife, cutting on board",
  "home-tableware": "model holding plate, arranging food",
  "home-appliance": "model pressing button on small appliance",
  "home-vase": "model holding vase, arranging flowers inside",
  "home-frame": "model holding picture frame, adjusting on wall",
  "home-ornament": "model holding decor piece, placing on shelf",
  "home-aroma": "model lighting candle, adjusting wick",
  "home-textile": "model unfolding blanket, draping over surface",
  "home-storage": "model opening storage box, placing item inside",
  "home-bath": "model holding towel, folding neatly",

  // ========== 母婴用品 ==========
  "baby-bottle": "model holding baby bottle, tilting to feed",
  "baby-toy": "model holding toy, presenting to baby",
  "baby-diaper": "model holding diaper package",
  "baby-stroller": "model pushing stroller, hand on handle",
  "baby-car-seat": "model adjusting car seat straps",
  "baby-clothing": "model holding baby garment, folding",
  "baby-feeding": "model holding baby food bowl, spooning food",
  "baby-skincare": "model applying baby cream to infant's skin",

  // ========== 宠物用品 ==========
  "pet-food": "model pouring pet food into bowl",
  "pet-toy": "model holding pet toy, presenting to pet",
  "pet-care": "model brushing pet's fur with care tool",
  "pet-accessory": "model fastening pet collar around pet's neck",

  // ========== 文具 ==========
  "stationery-pen": "model writing with pen on paper",
  "stationery-notebook": "model holding notebook open, turning page",
  "stationery-art": "model holding paintbrush, painting on canvas",
  "stationery-office": "model holding office tool, organizing desk",

  // ========== 运动户外 ==========
  "sports-fitness": "model gripping dumbbell, mid-lift",
  "sports-outdoor": "model holding camping gear, adjusting strap",
  "sports-ball": "model holding ball, about to throw",
  "sports-riding": "model wearing helmet, adjusting strap",

  // ========== 通用 ==========
  "other-generic": "model actively using product with focused engagement",
  "other-custom": "model actively using product with focused engagement",
};

/**
 * 中等互动强度（0.4-0.6）时，各子品类的握持动作。
 */
const HOLDING_ACTIONS: Record<string, string> = {
  // ========== 香水 ==========
  "perfume-spray": "model holding perfume bottle, finger on nozzle",
  "perfume-bottle": "model holding perfume bottle in palm",
  "perfume-rollerball": "model holding rollerball perfume",
  "perfume-solid": "model holding solid perfume compact open",

  // ========== 护肤品 ==========
  "skincare-cream": "model holding jar of cream with lid off",
  "skincare-serum": "model holding serum dropper",
  "skincare-mask": "model holding folded mask package",
  "skincare-toner": "model holding toner bottle",
  "skincare-lotion": "model holding lotion bottle",
  "skincare-cleanser": "model holding cleanser tube",
  "skincare-eye-cream": "model holding eye cream jar",
  "skincare-sunscreen": "model holding sunscreen tube",
  "skincare-primer": "model holding primer bottle",
  "skincare-essence": "model holding essence bottle",
  "skincare-oil": "model holding facial oil dropper bottle",
  "skincare-spray": "model holding facial mist spray bottle",

  // ========== 彩妆 ==========
  "cosmetics-lipstick": "model holding lipstick in hand near face",
  "cosmetics-foundation": "model holding foundation bottle",
  "cosmetics-eyeshadow": "model holding eyeshadow palette open",
  "cosmetics-mascara": "model holding mascara wand near eye",
  "cosmetics-blush": "model holding blush compact open",
  "cosmetics-eyeliner": "model holding eyeliner pen near eye",
  "cosmetics-powder": "model holding powder compact with puff",
  "cosmetics-concealer": "model holding concealer wand",
  "cosmetics-highlighter": "model holding highlighter compact open",
  "cosmetics-bronzer": "model holding bronzer palette open",
  "cosmetics-lipgloss": "model holding lip gloss applicator",
  "cosmetics-brow": "model holding brow pencil near brow",
  "cosmetics-setting-spray": "model holding setting spray bottle",
  "cosmetics-primer": "model holding makeup primer bottle",
  "cosmetics-lip-liner": "model holding lip liner pencil near lips",

  // ========== 美发用品 ==========
  "haircare-comb": "model holding comb near hair",
  "haircare-shampoo": "model holding shampoo bottle",
  "haircare-conditioner": "model holding conditioner bottle",
  "haircare-wax": "model holding hair wax jar",
  "haircare-gel": "model holding hair gel tube",
  "haircare-clay": "model holding hair clay jar",
  "haircare-spray": "model holding hairspray can",
  "haircare-dye": "model holding hair dye applicator bottle",
  "haircare-oil": "model holding hair oil dropper",
  "haircare-scalp": "model holding scalp treatment bottle",

  // ========== 电子产品 ==========
  "electronics-phone": "model holding phone in hand, screen visible",
  "electronics-headphones": "model holding headphones in hand",
  "electronics-watch": "model holding watch in palm",
  "electronics-speaker": "model holding speaker in hand",
  "electronics-charger": "model holding charger cable",
  "electronics-camera": "model holding camera in hands",
  "electronics-tablet": "model holding tablet in both hands",
  "electronics-laptop": "model resting hands on laptop",
  "electronics-keyboard": "model hovering hands over keyboard",
  "electronics-mouse": "model resting hand on mouse",
  "electronics-powerbank": "model holding power bank in hand",
  "electronics-ereader": "model holding e-reader in hand",
  "electronics-game": "model holding game controller",
  "electronics-trimmer": "model holding electric trimmer",

  // ========== 水杯器皿 ==========
  "cup-tumbler": "model holding tumbler in hand",
  "cup-glass": "model holding glass by stem",
  "cup-mug": "model holding mug by handle",
  "cup-bottle": "model holding bottle by neck",
  "cup-vacuum-bottle": "model holding vacuum bottle by body",
  "cup-tea-cup": "model holding teacup by handle",

  // ========== 服饰配饰 ==========
  "fashion-tops": "model holding top up for display",
  "fashion-pants": "model holding pants up by waistband",
  "fashion-outerwear": "model holding coat on hanger",
  "fashion-handbag": "model holding handbag by handle",
  "fashion-backpack": "model holding backpack by strap",
  "fashion-wallet": "model holding wallet in palm",
  "fashion-crossbody": "model holding crossbody bag",
  "fashion-clutch": "model holding clutch in hand",
  "fashion-sneakers": "model holding sneaker in hand",
  "fashion-leather-shoes": "model holding leather shoe in hand",
  "fashion-sandals": "model holding sandal by strap",
  "fashion-boots": "model holding boot by shaft",
  "fashion-necklace": "model holding necklace in palm",
  "fashion-ring": "model holding ring between fingers",
  "fashion-earrings": "model holding earring in palm",
  "fashion-bracelet": "model holding bracelet in palm",
  "fashion-watch": "model holding watch face-up in palm",
  "fashion-sunglasses": "model holding sunglasses by frame",

  // ========== 食品饮料 ==========
  "food-snack": "model holding snack package",
  "food-supplement": "model holding supplement bottle",
  "food-soda": "model holding soda can",
  "food-juice": "model holding juice box",
  "food-water": "model holding water bottle",
  "food-coffee": "model holding coffee cup",
  "food-tea-drink": "model holding tea bottle",
  "food-milk": "model holding milk carton",
  "food-chips": "model holding chips bag",
  "food-chocolate": "model holding chocolate bar",
  "food-candy": "model holding candy wrapper",
  "food-nuts": "model holding nuts pouch",

  // ========== 家居生活 ==========
  "home-furniture": "model resting hand on furniture surface",
  "home-lighting": "model holding lamp base",
  "home-cookware": "model holding cookware by handle",
  "home-cutlery": "model holding knife by handle",
  "home-tableware": "model holding plate by rim",
  "home-appliance": "model holding small appliance",
  "home-vase": "model holding vase in hands",
  "home-frame": "model holding picture frame by edge",
  "home-ornament": "model holding decor piece in hands",
  "home-aroma": "model holding candle jar",
  "home-textile": "model holding folded textile",
  "home-storage": "model holding storage box",
  "home-bath": "model holding towel",

  // ========== 母婴用品 ==========
  "baby-bottle": "model holding baby bottle upright",
  "baby-toy": "model holding toy in hand",
  "baby-diaper": "model holding diaper package",
  "baby-stroller": "model resting hand on stroller handle",
  "baby-car-seat": "model resting hand on car seat",
  "baby-clothing": "model holding baby garment up",
  "baby-feeding": "model holding feeding bowl",
  "baby-skincare": "model holding baby cream jar",

  // ========== 宠物用品 ==========
  "pet-food": "model holding pet food bag",
  "pet-toy": "model holding pet toy in hand",
  "pet-care": "model holding pet care tool",
  "pet-accessory": "model holding pet collar in hand",

  // ========== 文具 ==========
  "stationery-pen": "model holding pen between fingers",
  "stationery-notebook": "model holding notebook in hand",
  "stationery-art": "model holding paintbrush",
  "stationery-office": "model holding office tool",

  // ========== 运动户外 ==========
  "sports-fitness": "model holding dumbbell in hand",
  "sports-outdoor": "model holding outdoor gear",
  "sports-ball": "model holding ball in both hands",
  "sports-riding": "model holding helmet in hand",

  // ========== 通用 ==========
  "other-generic": "model holding product in hand",
  "other-custom": "model holding product in hand",
};

/** 获取高互动动作，fallback 到通用 */
function getHighInteractionAction(subcategory?: string): string {
  if (subcategory && HIGH_INTERACTION_ACTIONS[subcategory]) {
    return HIGH_INTERACTION_ACTIONS[subcategory];
  }
  return "model actively engaging with product in hands-on use";
}

/** 获取握持动作，fallback 到通用 */
function getHoldingAction(subcategory?: string): string {
  if (subcategory && HOLDING_ACTIONS[subcategory]) {
    return HOLDING_ACTIONS[subcategory];
  }
  return "model holding product in hand";
}

// ========== model.count ==========
export const modelCountVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  switch (v) {
    case "0": return "";
    case "1": return "a single model";
    case "2": return "two models";
    case "group": return "a group of models";
    default: return "a model";
  }
};

// ========== model.faceVisibility ==========
export const modelFaceVisibilityVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  switch (v) {
    case "full": return "face fully visible";
    case "half": return "half face visible";
    case "side": return "side profile of face visible";
    case "hands-only": return "only hands visible, face cropped out";
    case "body-only": return "body visible, face cropped out";
    default: return "";
  }
};

// ========== model.scale ==========
export const modelScaleVisual: VisualPhraseFn = (value) => {
  const v = Number(value);
  if (v <= 0.15) return "model very small in frame, product dominant";
  if (v <= 0.3) return "model small in frame, product prominent";
  if (v <= 0.5) return "model at medium scale in frame";
  if (v <= 0.7) return "model prominent, occupying significant frame area";
  if (v <= 0.85) return "model large in frame, dominating composition";
  return "model filling most of frame";
};

// ========== model.interactionDistance ==========
export const modelInteractionDistanceVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  switch (v) {
    case "touching": return "model in direct contact with product";
    case "close": return "model close to product, within arm's reach";
    case "medium": return "model at moderate distance from product";
    case "far": return "model distant from product in frame";
    default: return "";
  }
};

// ========== model.interactionStrength（品类感知核心）==========
export const modelInteractionStrengthVisual: VisualPhraseFn = (value, ctx) => {
  const v = Number(value);
  if (v <= 0.1) return "model present independently, no physical interaction with product";
  if (v <= 0.3) return "model near product, light contact with fingertips";
  if (v <= 0.5) return getHoldingAction(ctx.productSubcategory);
  if (v <= 0.7) return `${getHoldingAction(ctx.productSubcategory)}, gesturing toward product`;
  if (v <= 0.9) return getHighInteractionAction(ctx.productSubcategory);
  return `${getHighInteractionAction(ctx.productSubcategory)}, with intense expressive engagement`;
};

// ========== model.poseType ==========
export const modelPoseTypeVisual: VisualPhraseFn = (value) => {
  const v = String(value);
  switch (v) {
    case "static": return "standing in a static pose";
    case "dynamic": return "in a dynamic, mid-motion pose";
    case "action": return "performing an action pose";
    case "seated": return "seated pose";
    default: return "";
  }
};
