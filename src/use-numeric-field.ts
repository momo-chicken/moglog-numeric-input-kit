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
} from "./numeric-logic";
import { debounce, handleFocus } from "./helper-utils";

interface UseNumericOptions extends FormatOptions {
  min?: number;
  max?: number;
  label: string;
  required?: boolean;
}

export function useNumericField(
  initialValue: string,
  options: UseNumericOptions
) {
  const rawInput = ref(initialValue);
  const error = ref<string | null>(null);

  // 1. 診断ロジック (内部評価用)
  const validate = () => {
    // 診断時は必須チェックのため onEmpty: 'null' 固定
    const num = getNumericValue(rawInput.value, {
      ...options,
      onEmpty: "null",
    });
    error.value = validateNumber(
      num,
      options.required,
      options.min,
      options.max,
      options.label,
      options.precision
    );
    return num;
  };

  const debouncedValidate = debounce(validate, 600);

  // 2. 監視設定
  watch(rawInput, () => debouncedValidate());

  // 3. 確定処理 (Blur)
  const onBlur = () => {
    // 確定時は表示を整えるため onEmpty: 'zero' 固定
    const num = getNumericValue(rawInput.value, {
      ...options,
      onEmpty: "zero",
    });
    // precisionに合わせてフォーマット
    rawInput.value = num !== null ? num.toFixed(options.precision || 0) : "0";
  };

  return {
    label: options.label,
    rawInput,
    error,
    onBlur,
    onFocus: handleFocus,
    validate, // 手動実行したい時用
  };
}
