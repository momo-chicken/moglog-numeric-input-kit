# moglog-numeric-input-kit 🇯🇵

日本語入力の課題を解決する数値入力のツールキット。

## 🚀 特徴

- **強力な正規化**: 全角数字、全角ドット、多様なハイフン、漢数字（壱千万など）を自動変換。
- **インテリジェント・パース**: 「1.5 万」「1 億 2000 万」などの日本語表記を絶対値に展開。
- **Vue 3 対応**: `useNumericField` により、入力中のリアルタイム診断と確定時の自動整形を簡単に実装。
- **日本語単位フォーマット**: 数値を「兆・億・万」の日本語単位付きで美しく表示。倍率指定（万円単位入力など）にも対応。

## 📦 インストール方法

用途に合わせて、以下のいずれかの方法で導入してください。

### 1. パッケージマネージャー経由 (推奨)

GitHub リポジトリから直接プロジェクトにインストールします。

```bash
# npm を使用する場合
npm install github:momo-chicken/moglog-numeric-input-kit

# yarn を使用する場合
yarn add github:momo-chicken/moglog-numeric-input-kit

# pnpm を使用する場合
pnpm add github:momo-chicken/moglog-numeric-input-kit
```

### 2. 手動インストール

ライブラリのソースコードを直接プロジェクトに組み込みたい場合や、自由にカスタマイズしたい場合に最適です。

1. [GitHub リポジトリ](https://github.com/momo-chicken/moglog-numeric-input-kit)から `src` フォルダをダウンロードします。
2. 自分のプロジェクトの `src/utils/numeric-kit` などの任意のディレクトリに配置します。

## 🛠 使い方

このライブラリは、3 つの主要なパーツ（正規化ロジック、ユーティリティ、Vue 3 Composables）で構成されています。

### 1. Vue 3 コンポーネントでの基本実装

`useNumericField` を使うことで、入力中のリアルタイム診断と、確定時の自動整形をわずか数行で実装できます。

```vue
<script setup lang="ts">
import { useNumericField, formatNumber } from "moglog-numeric-input-kit";

// 1. 資産額フィールドの設定（整数、切り捨て、0以上）
const amount = useNumericField("0", "資産額", {
  mode: "trunc", // 小数点以下は切り捨て
  decimalPlaces: 0, // 整数モード
  min: 0,
  delay: 400, // 診断の遅延を400msにカスタム
  stripZeroDecimal: true, // "5.0" -> "5" に整形
});

// 2. 利率フィールドの設定（小数第2位、四捨五入、0〜100%）
const rate = useNumericField("0.00", "利率", {
  mode: "round", // 確定時に四捨五入
  decimalPlaces: 2, // 小数点第2位まで保持
  min: 0,
  max: 100,
});

// フォーム送信時の処理
const onSubmit = () => {
  // 手動バリデーションを実行し、パースされた数値を取得
  const amountValue = amount.validate();
  const rateValue = rate.validate();

  if (amount.hasError || rate.hasError) {
    alert("入力内容を確認してください");
    return;
  }

  console.log("送信データ:", { amountValue, rateValue });
};
</script>

<template>
  <div class="field">
    <label>{{ amount.label }}</label>
    <input
      v-model="amount.rawInput"
      @blur="amount.onBlur"
      @focus="amount.onFocus"
      :class="{ 'has-error': amount.hasError }"
      type="tel"
      inputmode="numeric"
    />
    <p v-if="amount.error" class="error">{{ amount.error }}</p>

    <!-- 日本語単位でのプレビュー表示 -->
    <p v-if="amount.numeric !== null">
      プレビュー: {{ formatNumber(amount.numeric, true, 10000) }} 円
    </p>
  </div>

  <div class="field">
    <label>{{ rate.label }}</label>
    <input
      v-model="rate.rawInput"
      @blur="rate.onBlur"
      @focus="rate.onFocus"
      :class="{ 'has-error': rate.hasError }"
      type="tel"
      inputmode="numeric"
    />
    <p v-if="rate.error" class="error">{{ rate.error }}</p>
  </div>

  <button @click="onSubmit">送信</button>
</template>
```

---

### 2. 強力な日本語パース機能

`parseKanjiNumerals` は、日本語特有の多様な数値表現を純粋な数値に展開します。

```typescript
import { parseKanjiNumerals } from "moglog-numeric-input-kit";

// 漢数字・大字の解析
parseKanjiNumerals("壱萬弐拾"); // "10020"
parseKanjiNumerals("三千万"); // "30000000"

// 小数混じりの単位表記（情報の欠落なく展開します）
parseKanjiNumerals("1.5万"); // "15000"
parseKanjiNumerals("1.2億"); // "120000000"

// 簡体字や古い大字にも対応
parseKanjiNumerals("1亿2千万"); // "120000000"
parseKanjiNumerals("壱阡陌拾"); // "1110"
```

---

### 3. 表示用フォーマット (formatNumber)

数値をカンマ区切りや日本語単位（兆・億・万）に変換します。入力値が「万円」単位の場合の計算にも対応しています。

```typescript
import { formatNumber } from "moglog-numeric-input-kit";

// カンマ区切り（標準）
formatNumber(1234567); // "1,234,567"

// 日本語単位（円単位の数値を変換）
formatNumber(1234567, true); // "123万4,567"

// 日本語単位（万単位の数値を円として計算して変換）
// 第3引数(baseUnit)に 10000 を指定
formatNumber(15000, true, 10000); // "1億5,000万"
```

---

### 4. API リファレンス

#### `useNumericField(initialValue, label, options)`

**戻り値のプロパティ:**
- `rawInput`: 生の入力値（ref）
- `numeric`: パースされた数値（computed）
- `error`: エラーメッセージ（ref）
- `hasError`: エラーの有無（computed）
- `label`: フィールドのラベル
- `validate()`: 手動バリデーション実行
- `onBlur()`: フォーカス離脱時の処理
- `onFocus()`: フォーカス時の処理
- `reset()`: フィールドのリセット

**オプション:**

| オプション名         | 型        | デフォルト | 内容                                                 |
| :------------------ | :-------- | :--------- | :--------------------------------------------------- |
| `mode`              | `string`  | `'trunc'`  | 端数処理 (`trunc` / `round` / `floor` / `ceil`)      |
| `decimalPlaces`     | `number`  | `0`        | 許容する小数点以下の桁数。バリデーションと整形に適用 |
| `required`          | `boolean` | `true`     | 必須入力チェックの有無                               |
| `min`               | `number`  | `null`     | 最小値の制限                                         |
| `max`               | `number`  | `null`     | 最大値の制限                                         |
| `delay`             | `number`  | `600`      | バリデーションが走るまでの遅延時間 (ms)              |
| `onEmpty`           | `string`  | `'null'`   | 空入力時の挙動 (`'null'` または `'zero'`)            |
| `stripZeroDecimal`  | `boolean` | `false`    | 小数点以下が .0 の場合に整数として表示するか         |

#### その他の関数

- `normalizeNumber(input: string): string` - 全角数字や記号を半角に正規化
- `parseKanjiNumerals(input: string): string` - 漢数字や日本語単位を数値に変換
- `formatNumber(value: number, useJapaneseUnits?: boolean, baseUnit?: number): string` - 数値をフォーマット

---

### 5. 設計思想：なぜこのライブラリが必要なのか

日本の Web 開発において、数値入力は常に「全角」「IME による未確定文字列」「日本独自の単位表記」という課題を抱えています。

1.  **入力中は自由**: `normalizeNumber` により、全角・漢数字・記号の揺れを許容します。入力中に勝手に値を書き換えないため、IME の挙動を破壊しません。
2.  **診断は一呼吸おいて**: `debounce` により、ユーザーが打ち終わったタイミングでバリデーションを行います。
3.  **確定時に体裁**: フォーカスが外れた（Blur）瞬間に、指定された精度とルールで数値をピシッと整形します。

このフローにより、ユーザーにとってストレスがなく、システムにとって極めて堅牢な入力体験を提供します。
