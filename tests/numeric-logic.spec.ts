import { describe, it, expect } from "vitest";
import { getNumericValue, parseKanjiNumerals } from "../src/numeric-logic";

describe("数値パースの網羅テスト", () => {
  it.each([
    ["1.5万", { decimalPlaces: 0 }, 15000],
    ["1.2億", { decimalPlaces: 0 }, 120000000],
    ["三千万", { decimalPlaces: 0 }, 30000000],
    ["壱万弐拾", { decimalPlaces: 0 }, 10020],
    // 小数点以下の精度を指定する
    ["-.5", { decimalPlaces: 1 }, -0.5],
    ["1,000.5", { decimalPlaces: 1 }, 1000.5],
    ["ー１００", { decimalPlaces: 0 }, -100],
  ])("入力: %s (精度: %j) -> 期待値: %s", (input, options, expected) => {
    const result = getNumericValue(input, options);
    expect(result).toBe(expected);
  });
});
