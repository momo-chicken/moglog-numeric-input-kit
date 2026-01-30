/**
 * use-numeric-field.ts
 * part of moglog-numeric-input-kit
 *
 * @author Moglog (https://moglog.net)
 * @license MIT
 */

import { ref, watch, computed, reactive } from "vue";
import {
  getNumericValue,
  validateNumber,
  type FormatOptions,
  type ValidationOptions,
} from "./numeric-logic";
import { debounce, handleFocus } from "./helper-utils";

/**
 * useNumericField 用のオプション
 * ValidationOptions と FormatOptions を統合
 */
export interface UseNumericOptions extends ValidationOptions, FormatOptions {
  /** バリデーションを実行するまでの遅延時間 (ms) */
  delay?: number;
  /** 小数点以下が .0 の場合に整数として表示するか (デフォルト: false) */
  stripZeroDecimal?: boolean;
}

/**
 * 数値入力フィールドの状態管理、自動バリデーション、整形を提供する Composable
 *
 * @param initialValue - フィールドの初期値 (文字列)
 * @param label - エラーメッセージ等に表示される項目名 (必須)
 * @param options - 数値整形およびバリデーションのオプション
 * @returns
 *   - label: 項目名
 *   - rawInput: 入力文字列 (Ref)
 *   - error: エラーメッセージ (Ref)
 *   - onBlur: フォーカス喪失時の整形実行関数
 *   - onFocus: フォーカス時の全選択関数
 *   - validate: 現在の値を診断し、パースした数値を返す関数
 */
export function useNumericField(
  initialValue: string | number | null,
  label: string,
  options: UseNumericOptions = {},
) {
  const currentDefault = ref(String(initialValue ?? ""));
  const rawInput = ref(initialValue !== null ? String(initialValue) : "");
  const error = ref<string | null>(null);
  const isDirty = ref(false);

  // オプションから必要な値をデフォルト付きで取り出す
  const {
    decimalPlaces = 0,
    mode = "trunc",
    onEmpty = "null",
    delay = 600,
    stripZeroDecimal = false,
  } = options;

  const valueComputed = computed({
    /**
     * Getter: 文字列 -> 数値
     */
    get: () => {
      return getNumericValue(rawInput.value, {
        mode,
        decimalPlaces,
        onEmpty,
      });
    },

    /**
     * Setter: 数値 -> 文字列
     */
    set: (newVal: number | null) => {
      if (newVal === null || newVal === undefined) {
        rawInput.value = "";
        return;
      }

      // 1. 指定の精度で文字列化 (例: 5 -> "5.0")
      const fixedValue = newVal.toFixed(decimalPlaces);

      // 2. stripZeroDecimal が true なら ".0" を除去 (例: "5.0" -> "5")
      if (stripZeroDecimal) {
        rawInput.value = String(parseFloat(fixedValue));
      } else {
        rawInput.value = fixedValue;
      }
    },
  });

  const validate = (force = false) => {
    if (force) isDirty.value = true;
    // getNumericValue に明示的に設定を渡す
    const num = getNumericValue(rawInput.value, {
      mode,
      decimalPlaces,
      onEmpty,
    });

    // バリデーションの実行
    error.value = validateNumber(num, label, options, isDirty.value);

    return num;
  };

  // 監視設定
  const debouncedValidate = debounce(validate, delay);
  watch(rawInput, (newVal) => {
    isDirty.value = newVal !== currentDefault.value;
    debouncedValidate();
  });

  /**
   * 確定処理 (Blur)
   */
  const onBlur = () => {
    isDirty.value = true;

    const num = getNumericValue(rawInput.value, {
      mode,
      decimalPlaces,
      onEmpty,
    });

    if (num !== null) {
      // 一旦、指定の桁数で固定（端数処理等を反映させるため）
      const fixedValue = num.toFixed(decimalPlaces);

      // stripZeroDecimal が有効な場合、再度数値化して文字列にすることで余計な .0 を消す
      rawInput.value = stripZeroDecimal
        ? parseFloat(fixedValue).toString()
        : fixedValue;
    } else {
      if (onEmpty === "zero") {
        const fixedZero = (0).toFixed(decimalPlaces);
        rawInput.value = stripZeroDecimal ? "0" : fixedZero;
      } else {
        rawInput.value = "";
      }
    }
  };
  const reset = (newValue?: string | number | null) => {
    // 引数が渡された場合のみ、内部のデフォルト値を更新する
    if (arguments.length > 0) {
      currentDefault.value = String(newValue ?? "");
    }

    // 共通のリセット処理
    rawInput.value = currentDefault.value;
    error.value = null;
    isDirty.value = false;
  };
  const hasError = computed(() => !!error.value);

  return reactive({
    label,
    rawInput,
    numeric: valueComputed,
    error,
    hasError,
    onBlur,
    onFocus: handleFocus,
    validate: () => {
      const num = valueComputed.value;
      error.value = validateNumber(num, label, options);
      return num;
    },
    reset,
  });
}
