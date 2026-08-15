/**
 * 产品品类细分系统
 *
 * 主类目 → 子品类 的两级结构。
 * 子品类用于画面感映射：不同子品类 × 同一参数值 → 不同的画面动作描述。
 *
 * 例：interactionStrength=0.9
 *   - 子品类=cosmetics-lipstick → "model applying lipstick to lips"
 *   - 子品类=cup-mug            → "model gripping mug with both hands"
 *   - 子品类=perfume-spray      → "model spritzing perfume onto wrist"
 *
 * 细分原则（mistake.md #4）：
 *   - 子品类按「互动动作差异」划分，而非按外观差异
 *   - 同一动作的变体（如颜色）不单独成子品类
 *   - 每个子品类在 model.ts 中必须有对应的 HIGH/HOLDING 动作描述
 */

export interface ProductSubcategory {
  /** 子品类 ID（英文，用于映射 key） */
  id: string;
  /** 子品类显示名（中文） */
  label: string;
}

export interface ProductCategoryGroup {
  /** 主类目 ID（与 ProductState.category 对应） */
  id: string;
  /** 主类目显示名 */
  label: string;
  /** 该主类目下的子品类 */
  subcategories: ProductSubcategory[];
}

/**
 * 产品品类细分表
 *
 * 新增品类的步骤（见 mistake.md #4）：
 * 1. 在对应主类目下加子品类 { id, label }
 * 2. 在 src/data/visual-mappings/model.ts 的 HIGH_INTERACTION_ACTIONS / HOLDING_ACTIONS 中追加动作
 * 3. 若新增主类目，无需改 ProductInfoEditor（自动从 productCategoryGroups 读取）
 */
export const productCategoryGroups: ProductCategoryGroup[] = [
  {
    id: "perfume",
    label: "香水",
    subcategories: [
      { id: "perfume-spray", label: "喷雾香水" },
      { id: "perfume-bottle", label: "瓶装香水" },
      { id: "perfume-rollerball", label: "滚珠香水" },
      { id: "perfume-solid", label: "固体香水" },
    ],
  },
  {
    id: "skincare",
    label: "护肤品",
    subcategories: [
      { id: "skincare-cream", label: "面霜" },
      { id: "skincare-serum", label: "精华" },
      { id: "skincare-mask", label: "面膜" },
      { id: "skincare-toner", label: "爽肤水" },
      { id: "skincare-lotion", label: "乳液" },
      { id: "skincare-cleanser", label: "洁面" },
      { id: "skincare-eye-cream", label: "眼霜" },
      { id: "skincare-sunscreen", label: "防晒霜" },
      { id: "skincare-primer", label: "隔离霜" },
      { id: "skincare-essence", label: "肌底液" },
      { id: "skincare-oil", label: "护肤精油" },
      { id: "skincare-spray", label: "喷雾" },
    ],
  },
  {
    id: "cosmetics",
    label: "彩妆",
    subcategories: [
      { id: "cosmetics-lipstick", label: "口红" },
      { id: "cosmetics-foundation", label: "粉底" },
      { id: "cosmetics-eyeshadow", label: "眼影" },
      { id: "cosmetics-mascara", label: "睫毛膏" },
      { id: "cosmetics-blush", label: "腮红" },
      { id: "cosmetics-eyeliner", label: "眼线笔" },
      { id: "cosmetics-powder", label: "散粉" },
      { id: "cosmetics-concealer", label: "遮瑕" },
      { id: "cosmetics-highlighter", label: "高光" },
      { id: "cosmetics-bronzer", label: "修容" },
      { id: "cosmetics-lipgloss", label: "唇彩" },
      { id: "cosmetics-brow", label: "眉笔" },
      { id: "cosmetics-setting-spray", label: "定妆喷雾" },
      { id: "cosmetics-primer", label: "妆前乳" },
      { id: "cosmetics-lip-liner", label: "唇线笔" },
    ],
  },
  {
    id: "haircare",
    label: "美发用品",
    subcategories: [
      { id: "haircare-comb", label: "梳子" },
      { id: "haircare-shampoo", label: "洗发水" },
      { id: "haircare-conditioner", label: "护发素" },
      { id: "haircare-wax", label: "发蜡" },
      { id: "haircare-gel", label: "发胶" },
      { id: "haircare-clay", label: "发泥" },
      { id: "haircare-spray", label: "定型喷雾" },
      { id: "haircare-dye", label: "染发剂" },
      { id: "haircare-oil", label: "护发精油" },
      { id: "haircare-scalp", label: "头皮护理" },
    ],
  },
  {
    id: "electronics",
    label: "电子产品",
    subcategories: [
      { id: "electronics-phone", label: "手机" },
      { id: "electronics-headphones", label: "耳机" },
      { id: "electronics-watch", label: "智能手表" },
      { id: "electronics-speaker", label: "音箱" },
      { id: "electronics-charger", label: "充电器" },
      { id: "electronics-camera", label: "相机" },
      { id: "electronics-tablet", label: "平板" },
      { id: "electronics-laptop", label: "笔记本" },
      { id: "electronics-keyboard", label: "键盘" },
      { id: "electronics-mouse", label: "鼠标" },
      { id: "electronics-powerbank", label: "充电宝" },
      { id: "electronics-ereader", label: "电子书" },
      { id: "electronics-game", label: "游戏机" },
      { id: "electronics-trimmer", label: "电动剃须刀" },
    ],
  },
  {
    id: "cup",
    label: "水杯器皿",
    subcategories: [
      { id: "cup-tumbler", label: "保温杯" },
      { id: "cup-glass", label: "玻璃杯" },
      { id: "cup-mug", label: "马克杯" },
      { id: "cup-bottle", label: "水瓶" },
      { id: "cup-vacuum-bottle", label: "保温壶" },
      { id: "cup-tea-cup", label: "茶杯" },
    ],
  },
  {
    id: "fashion",
    label: "服饰配饰",
    subcategories: [
      { id: "fashion-tops", label: "上衣" },
      { id: "fashion-pants", label: "裤装" },
      { id: "fashion-outerwear", label: "外套" },
      { id: "fashion-handbag", label: "手提包" },
      { id: "fashion-backpack", label: "双肩包" },
      { id: "fashion-wallet", label: "钱包" },
      { id: "fashion-crossbody", label: "斜挎包" },
      { id: "fashion-clutch", label: "手拿包" },
      { id: "fashion-sneakers", label: "运动鞋" },
      { id: "fashion-leather-shoes", label: "皮鞋" },
      { id: "fashion-sandals", label: "凉鞋" },
      { id: "fashion-boots", label: "靴子" },
      { id: "fashion-necklace", label: "项链" },
      { id: "fashion-ring", label: "戒指" },
      { id: "fashion-earrings", label: "耳环" },
      { id: "fashion-bracelet", label: "手镯" },
      { id: "fashion-watch", label: "手表" },
      { id: "fashion-sunglasses", label: "太阳镜" },
    ],
  },
  {
    id: "food",
    label: "食品饮料",
    subcategories: [
      { id: "food-snack", label: "零食" },
      { id: "food-supplement", label: "保健品" },
      { id: "food-soda", label: "碳酸饮料" },
      { id: "food-juice", label: "果汁" },
      { id: "food-water", label: "矿泉水" },
      { id: "food-coffee", label: "咖啡" },
      { id: "food-tea-drink", label: "茶饮" },
      { id: "food-milk", label: "乳制品" },
      { id: "food-chips", label: "薯片" },
      { id: "food-chocolate", label: "巧克力" },
      { id: "food-candy", label: "糖果" },
      { id: "food-nuts", label: "坚果" },
    ],
  },
  {
    id: "home",
    label: "家居生活",
    subcategories: [
      { id: "home-furniture", label: "家具" },
      { id: "home-lighting", label: "灯具" },
      { id: "home-cookware", label: "锅具" },
      { id: "home-cutlery", label: "刀具" },
      { id: "home-tableware", label: "餐具" },
      { id: "home-appliance", label: "小家电" },
      { id: "home-vase", label: "花瓶" },
      { id: "home-frame", label: "画框" },
      { id: "home-ornament", label: "摆件" },
      { id: "home-aroma", label: "香薰" },
      { id: "home-textile", label: "家纺" },
      { id: "home-storage", label: "收纳" },
      { id: "home-bath", label: "浴室用品" },
    ],
  },
  {
    id: "baby",
    label: "母婴用品",
    subcategories: [
      { id: "baby-bottle", label: "奶瓶" },
      { id: "baby-toy", label: "玩具" },
      { id: "baby-diaper", label: "纸尿裤" },
      { id: "baby-stroller", label: "婴儿推车" },
      { id: "baby-car-seat", label: "安全座椅" },
      { id: "baby-clothing", label: "婴儿服饰" },
      { id: "baby-feeding", label: "喂养用品" },
      { id: "baby-skincare", label: "婴儿护肤" },
    ],
  },
  {
    id: "pet",
    label: "宠物用品",
    subcategories: [
      { id: "pet-food", label: "宠物食品" },
      { id: "pet-toy", label: "宠物玩具" },
      { id: "pet-care", label: "宠物护理" },
      { id: "pet-accessory", label: "宠物配饰" },
    ],
  },
  {
    id: "stationery",
    label: "文具",
    subcategories: [
      { id: "stationery-pen", label: "笔类" },
      { id: "stationery-notebook", label: "笔记本" },
      { id: "stationery-art", label: "美术用品" },
      { id: "stationery-office", label: "办公用品" },
    ],
  },
  {
    id: "sports",
    label: "运动户外",
    subcategories: [
      { id: "sports-fitness", label: "健身器材" },
      { id: "sports-outdoor", label: "户外装备" },
      { id: "sports-ball", label: "球类" },
      { id: "sports-riding", label: "骑行装备" },
    ],
  },
  {
    id: "other",
    label: "其他",
    subcategories: [
      { id: "other-generic", label: "通用产品" },
      { id: "other-custom", label: "自定义产品" },
    ],
  },
];

/** 根据主类目 ID 获取子品类列表 */
export function getSubcategories(categoryId: string): ProductSubcategory[] {
  return productCategoryGroups.find((g) => g.id === categoryId)?.subcategories ?? [];
}

/** 获取子品类的显示名 */
export function getSubcategoryLabel(subcategoryId: string): string {
  for (const group of productCategoryGroups) {
    const sub = group.subcategories.find((s) => s.id === subcategoryId);
    if (sub) return sub.label;
  }
  return subcategoryId;
}
