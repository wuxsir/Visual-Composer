/**
 * Engine 统一出口
 * 对应 ARCHITECTURE.md 第 12 节
 *
 * Engine 是整个项目的核心业务层，必须尽量与 React 解耦。
 * 理想状态：即使删除整个 UI，Engine 依然可以独立执行。
 */

export * from "./parameter-engine";
export * from "./semantic-engine";
export * from "./constraint-engine";
export * from "./specification-compiler";
export * from "./knowledge-engine";
