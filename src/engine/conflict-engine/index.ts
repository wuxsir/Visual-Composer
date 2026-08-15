export type {
  ConflictOperator,
  ConflictCondition,
  ResolutionStrategy,
  ConflictRule,
  ConflictResolution,
  ConflictResult,
} from "./types";

export {
  conflictRules,
} from "./conflict-rules";

export {
  detectConflicts,
  resolveConflicts,
  runConflictPipeline,
} from "./conflict-engine";
