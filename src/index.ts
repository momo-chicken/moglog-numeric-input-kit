// まとめて Moglog という名前でエクスポートする例
import * as logic from "./numeric-logic";
import * as helpers from "./helper-utils";
import { useNumericField } from "./use-numeric-field";
export const Moglog = {
  ...logic,
  ...helpers,
  useNumericField,
};

// 個別のエクスポートも残しておく（使い勝手のため）
export * from "./numeric-logic";
export * from "./helper-utils";
export * from "./use-numeric-field";
