/**
 * numeric-logic.ts
 * part of moglog-numeric-input-kit
 *
 * @author Moglog (https://moglog.net)
 * @license MIT
 */

/**
 * 型定義
 */
export type RoundingMode = "trunc" | "floor" | "ceil" | "round";
export type EmptyHandle = "zero" | "null";

export interface FormatOptions {
  /** 端数処理モード: 'trunc'(切り捨て/デフォルト), 'floor'(床), 'ceil'(上げ), 'round'(四捨五入) */
  mode?: RoundingMode;
  /** 許容する小数点以下の桁数 (0なら整数 / デフォルト: 0) */
  decimalPlaces?: number;
  /** 空入力時の挙動: 'zero'(0を返す/デフォルト), 'null'(nullを返す) */
  onEmpty?: EmptyHandle;
}

export interface ValidationOptions {
  /** 必須入力チェック (デフォルト: true) */
  required?: boolean;
  /** 最小値 */
  min?: number | null;
  /** 最大値 */
  max?: number | null;
  /** 許容する小数点以下の桁数 (0なら整数、1以上ならその桁数まで) */
  decimalPlaces?: number;
}

/**
 * 日本語の数列表記（漢数字・大字・位単位）を数値文字列に展開します。
 * 例: "1.5億" -> "150000000", "壱萬弐拾" -> "10020"
 *
 * @param s - 解析対象の文字列
 * @returns 展開後の数値文字列
 */
export const parseKanjiNumerals = (s: string): string => {
  // インデックスアクセスを安全にするため、型を Record<string, number> と明示
  const bigUnits: Record<string, number> = {
    兆: 1e12,
    億: 1e8,
    亿: 1e8,
    万: 1e4,
    萬: 1e4,
  };
  const smallUnits: Record<string, number> = {
    千: 1000,
    阡: 1000,
    百: 100,
    陌: 100,
    十: 10,
    拾: 10,
    什: 10,
  };
  const kanjiMap: Record<string, string> = {
    〇: "0",
    一: "1",
    二: "2",
    三: "3",
    四: "4",
    五: "5",
    六: "6",
    七: "7",
    八: "8",
    九: "9",
    零: "0",
    壱: "1",
    弐: "2",
    参: "3",
    肆: "4",
    伍: "5",
    陸: "6",
    漆: "7",
    捌: "8",
    玖: "9",
    両: "2",
    两: "2",
  };

  let target = s;
  const kanjiKeys = Object.keys(kanjiMap);

  if (kanjiKeys.length > 0) {
    const kanjiDigits = new RegExp(`[${kanjiKeys.join("")}]`, "g");
    target = target.replace(kanjiDigits, (match) => kanjiMap[match] ?? match);
  }

  if (!/[兆億亿万萬千阡百陌十拾什]/.test(target)) {
    return target;
  }

  const parseBlock = (str: string): number => {
    let temp = 0;
    let currentNumStr = "";

    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      if (char === undefined) continue; // undefined 対策

      const smallUnitVal = smallUnits[char];
      if (smallUnitVal !== undefined) {
        // 型ガード
        const val = parseFloat(currentNumStr || "1");
        temp += val * smallUnitVal;
        currentNumStr = "";
      } else if (/[0-9.]/.test(char)) {
        currentNumStr += char;
      }
    }
    return temp + parseFloat(currentNumStr || "0");
  };

  const solve = (str: string): number => {
    // キーの配列を明示的にループ
    const units = ["兆", "億", "万"] as const;
    for (const unit of units) {
      if (str.includes(unit)) {
        const parts = str.split(unit);
        const unitVal = bigUnits[unit];
        // parts[0] は split されているので必ず存在するが、安全のため ! を使用
        // unitVal は bigUnits[unit] が定義済みなので ! を使用
        return (
          (parseBlock(parts[0]!) || 1) * unitVal! +
          solve(parts.slice(1).join(unit))
        );
      }
    }
    return parseBlock(str);
  };

  try {
    const result = solve(target);
    return String(result);
  } catch {
    return target;
  }
};

/**
 * 数値正規化 (Normalization)
 * 全角数字・ドット・記号・漢数字の置換と整理を行い、パース可能な文字列を生成します。
 *
 * @param input - 入力値 (文字列・数値・null・undefined)
 * @returns 正規化された数値文字列、または数字が含まれない無効な場合は null
 */
export const normalizeNumber = (
  input: string | number | null | undefined,
): string | null => {
  // 0. 初期値の文字列化と null/undefined 対策
  let s = input ?? "";
  if (typeof s === "number") {
    s = String(s);
  }

  // 全角 → 半角（数字・記号）
  s = s.replace(/[０-９]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) - 0xfee0),
  );
  s = s.replace(/．/g, ".");

  // マイナス記号の統一（様々な横棒を半角ハイフンへ）
  s = s.replace(/[−―ー–—➖﹣－﹘]/g, "-");

  // 漢数字・位単位の解析
  s = parseKanjiNumerals(s);

  // 許可文字（数字、ドット、マイナス）以外を完全に削除
  s = s.replace(/[^0-9.\-]/g, "");

  // 小数点は最初の1つだけを有効にする
  const dotIndex = s.indexOf(".");
  if (dotIndex !== -1) {
    // 最初のドット以降にあるドットをすべて削除
    s = s.slice(0, dotIndex + 1) + s.slice(dotIndex + 1).replace(/\./g, "");
  }

  // マイナス記号は先頭の1つだけを有効にする
  // (先頭以外のマイナスは除去)
  s = s.replace(/(?!^)-/g, "");

  // 0補完（.5 -> 0.5, -.5 -> -0.5）
  if (s.startsWith("-.")) {
    s = "-0." + s.slice(2);
  } else if (s.startsWith(".")) {
    s = "0" + s;
  }

  // 数字が1つも含まれていない場合は無効(null)とする
  // （「-」だけ、「.」だけの状態を排除）
  if (!/[0-9]/.test(s)) {
    return null;
  }

  return s;
};

/**
 * 汎用数値整形・パース (Formatting)
 * 正規化された入力を、指定の精度と端数処理モードで数値化します。
 *
 * @param value - 入力値 (文字列・数値・null・undefined)
 * @param options - 整形オプション (mode, decimalPlaces, onEmpty)
 * @returns 処理後の数値、または無効な場合は onEmpty の設定に従う
 */
export const getNumericValue = (
  value: string | number | null | undefined,
  options: FormatOptions = {},
): number | null => {
  const { mode = "trunc", decimalPlaces = 0, onEmpty = "zero" } = options;

  // 最新の正規化ロジックを使用
  const normalized = normalizeNumber(value);

  // null/空文字対応
  if (normalized === null) {
    return onEmpty === "null" ? null : 0;
  }

  // 数値化
  let num = parseFloat(normalized);
  if (isNaN(num)) return onEmpty === "null" ? null : 0;
  if (num === 0) num = 0; // -0 対策

  // 端数処理
  const factor = Math.pow(10, decimalPlaces);
  let result: number;
  switch (mode) {
    case "ceil":
      result = Math.ceil(num * factor) / factor;
      break;
    case "round":
      result = Math.round(num * factor) / factor;
      break;
    case "floor":
      result = Math.floor(num * factor) / factor;
      break;
    case "trunc":
    default:
      result = Math.trunc(num * factor) / factor;
      break;
  }
  return result;
};

/**
 * 汎用数値バリデーション (Validation)
 * 数値の範囲や、整数・小数桁数の整合性をチェックします。
 *
 * @param value - 評価する数値 (getNumericValue 等でパース済みのもの)
 * @param fieldName - エラーメッセージに表示する項目名 (デフォルト: "項目")
 * @param options - 制約オプション (required, min, max, decimalPlaces)
 * @param isDirty - フィールドが編集されたかどうか（未編集時はバリデーションをスキップ）
 * @returns エラーメッセージ文字列。正常な場合は null
 */
export const validateNumber = (
  value: number | null | undefined,
  fieldName: string = "項目",
  options: ValidationOptions = {},
  isDirty: boolean = true,
): string | null => {
  // オプションから値を展開（デフォルト値を設定）
  const {
    required = true,
    min = null,
    max = null,
    decimalPlaces = 0,
  } = options;
  // 未入力チェック
  if (!isDirty && (value === null || value === undefined)) {
    return null;
  }

  // 1. 未入力(空)チェック
  if (value === null || value === undefined) {
    return required ? `${fieldName}は必須です。` : null;
  }

  // 2. 型と桁数のチェック
  if (decimalPlaces === 0) {
    // --- 整数モード ---
    if (!Number.isInteger(value)) {
      return `${fieldName}は整数で入力してください。`;
    }
  } else {
    // --- 小数モード ---
    if (typeof value !== "number" || isNaN(value)) {
      return `${fieldName}は数値で入力してください。`;
    }

    // 小数点以下の桁数チェック
    const valStr = String(value);
    const dotIndex = valStr.indexOf(".");
    if (dotIndex !== -1) {
      const currentDecimals = valStr.length - 1 - dotIndex;
      if (currentDecimals > decimalPlaces) {
        return `${fieldName}は小数点以下${decimalPlaces}桁以内で入力してください。`;
      }
    }
  }

  // 3. 範囲チェック (共通)
  if (min !== null && value < min) {
    return `${fieldName}は${min}以上で入力してください。`;
  }
  if (max !== null && value > max) {
    return `${fieldName}は${max}以下で入力してください。`;
  }

  return null;
};

/**
 * 日本語単位フォーマット (Japanese Display)
 * 数値をカンマ区切り、および日本語単位（兆億万）を含む読みやすい文字列に変換します。
 *
 * @param value - フォーマット対象の数値
 * @param useUnit - 日本語単位（兆・億・万）を表示するか (デフォルト: false)
 * @param baseUnit - 入力値の1単位が何円か（例：万単位なら 10000 / デフォルト: 1）
 * @returns フォーマットされた文字列
 */
export const formatNumber = (
  value: number | null | undefined,
  useUnit: boolean = false,
  baseUnit: number = 1,
): string => {
  if (value === null || value === undefined || isNaN(value)) return "0";
  if (value === 0) return "0";

  const isNegative = value < 0;

  // 入力値に基準単位を掛けて「円」基準の絶対値にする
  // 例: value=100, baseUnit=10000 なら 1,000,000円
  let absValue = Math.abs(value) * baseUnit;

  // 1. カンマ区切りのみの場合（例: 1,000,000）
  if (!useUnit) {
    const finalValue = isNegative ? -absValue : absValue;
    return finalValue.toLocaleString();
  }

  // 2. 日本語単位を考慮する場合（4桁区切り）
  const cho = Math.floor(absValue / 1000000000000);
  const oku = Math.floor((absValue % 1000000000000) / 100000000);
  const man = Math.floor((absValue % 100000000) / 10000);
  const yen = Math.floor(absValue % 10000);

  let result = "";
  if (cho > 0) result += `${cho.toLocaleString()}兆`;
  if (oku > 0) result += `${oku.toLocaleString()}億`;
  if (man > 0) result += `${man.toLocaleString()}万`;

  // 下4桁（円単位）の表示判定
  // 1万円以上で端数がない場合は表示しない（例: 100万）
  // 1万円未満、あるいは端数がある場合は表示する（例: 5,000、120万5,000）
  if (yen > 0 || result === "") {
    result += yen.toLocaleString();
  }

  return isNegative ? `-${result}` : result;
};
