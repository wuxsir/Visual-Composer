/**
 * 生成唯一 ID。
 * 优先使用 crypto.randomUUID（现代浏览器），降级到时间戳+随机数。
 */
export function generateId(prefix = "id"): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`;
}

/** 当前 ISO 时间戳 */
export function nowIso(): string {
  return new Date().toISOString();
}
