/**
 * 对比图图片加载工具
 *
 * 使用 Vite 的 import.meta.glob 在构建时扫描 src/assets/ 下的对比图，
 * 生成 "分类名/图片名" → URL 的映射。
 *
 * 用户图片目录结构（中文）：
 *   src/assets/参数效果对比图/{分类名}/{档位名}.{ext}
 * 例如：
 *   src/assets/参数效果对比图/光线柔和度/极低.webp
 *   src/assets/参数效果对比图/光线柔和度/高.webp
 *   src/assets/参数效果对比图/光线柔和度/极高.webp
 *
 * 支持格式：jpg / jpeg / png / webp / avif / svg
 * 用户放入图片后，dev server 会自动检测新文件并 HMR。
 */

// eager: 同步导入，构建时生成 URL
// query: '?url' 确保返回图片 URL 而非模块
// 注意：glob 模式中不使用中文目录名（fast-glob 对 Unicode 路径支持不稳定），
// 改为扫描整个 assets 目录，再用正则过滤出「参数效果对比图/」下的图片。
const imageModules = import.meta.glob<string>(
  "/src/assets/**/*.{jpg,jpeg,png,webp,avif,svg}",
  { eager: true, query: "?url", import: "default" }
);

/**
 * 构建 { "分类名/图片名": url } 映射。
 * 从文件路径中提取 分类名 与 图片名（不含扩展名）。
 *
 * 路径格式示例：
 *   /src/assets/参数效果对比图/光线柔和度/极低.webp → key: "光线柔和度/极低"
 */
const imageMap: Record<string, string> = {};
for (const [path, url] of Object.entries(imageModules)) {
  // Vite 返回的路径可能被 URL 编码（中文变成 %XX），先解码再匹配
  const decodedPath = decodeURIComponent(path);
  // 用户目录结构：参数效果对比图/{一级分类}/{参数分类}/{档位名}.webp
  // 例如：参数效果对比图/光影/光线柔和度/极低.webp
  // 取最后一级目录作为 category（如"光线柔和度"），文件名作为 imageKey（如"极低"）
  // .*? 非贪婪匹配中间的一级分类层，确保从末尾取倒数第二层目录
  const match = decodedPath.match(/参数效果对比图\/.*?([^/]+)\/([^/]+)\.\w+$/);
  if (match) {
    const [, category, imageKey] = match;
    imageMap[`${category}/${imageKey}`] = url as string;
  }
}

/**
 * 获取指定分类下某个档位的对比图 URL。
 * @param category 图片分类名（中文目录名），如 "光线柔和度"
 * @param imageKey 图片文件名（不含扩展名），如 "极低"
 * @returns 图片 URL，不存在则返回 null
 */
export function getContrastImageUrl(
  category: string,
  imageKey: string
): string | null {
  return imageMap[`${category}/${imageKey}`] ?? null;
}

/** 获取所有已加载的对比图路径（用于调试） */
export function getLoadedContrastImages(): string[] {
  return Object.keys(imageMap);
}

/**
 * 生成用户应放入图片的期望路径（用于占位符提示）。
 */
export function getExpectedImagePath(
  category: string,
  imageKey: string
): string {
  return `src/assets/参数效果对比图/${category}/${imageKey}.webp`;
}
