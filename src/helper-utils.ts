/**
 * helper-utils.ts
 * part of moglog-numeric-input-kit
 *
 * @author Moglog (https://moglog.net)
 * @license MIT
 */

/**
 * 指定時間(ms)だけ処理を遅らせる関数 (Debounce)
 *
 * @template T - 実行する関数の型
 * @param fn - 実行したい関数
 * @param delay - 遅延させるミリ秒 (デフォルト: 500ms)
 * @returns デバウンス処理された関数
 */
export const debounce = <T extends (...args: any[]) => any>(
  fn: T,
  delay: number = 500
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  return (...args: Parameters<T>): void => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
    }, delay);
  };
};

/**
 * 入力要素にフォーカスした際、中身を全選択するヘルパー
 *
 * @param event - フォーカスイベント
 */
export const handleFocus = (event: FocusEvent): void => {
  // event.target を input または textarea 要素として扱う
  const target = event.target as HTMLInputElement | HTMLTextAreaElement | null;
  if (target && typeof target.select === "function") {
    target.select();
  }
};
