/**
 * use-numeric-field.ts
 * part of moglog-numeric-input-kit
 *
 * @author Moglog (https://moglog.net)
 * @license MIT
 */

import { ref, watch } from "vue";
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
  initialValue: string,
  label: string,
  options: UseNumericOptions = {}
) {
  const rawInput = ref(initialValue);
  const error = ref<string | null>(null);

  // 1. オプションから必要な値をデフォルト付きで取り出す
  const {
    decimalPlaces = 0,
    mode = "trunc",
    onEmpty = "null",
    delay = 600,
  } = options;

  const validate = () => {
    // getNumericValue に明示的に設定を渡す
    const num = getNumericValue(rawInput.value, {
      mode,
      decimalPlaces,
      onEmpty,
    });

    // バリデーションの実行
    error.value = validateNumber(num, label, options);

    return num;
  };

  // 監視設定
  const debouncedValidate = debounce(validate, delay);
  watch(rawInput, () => debouncedValidate());

  /**
   * 確定処理 (Blur)
   */
  const onBlur = () => {
    const num = getNumericValue(rawInput.value, {
      mode,
      decimalPlaces,
      onEmpty,
    });

    if (num !== null) {
      // 数値がある場合は指定の桁数で整形
      rawInput.value = num.toFixed(decimalPlaces);
    } else {
      // 数値が null (空など) の場合
      // onEmpty が 'zero' なら 0 で埋め、'null' なら空文字を維持
      rawInput.value = onEmpty === "zero" ? (0).toFixed(decimalPlaces) : "";
    }
  };

  return {
    label,
    rawInput,
    error,
    onBlur,
    onFocus: handleFocus,
    validate,
  };
}
