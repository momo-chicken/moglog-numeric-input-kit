# moglog-numeric-input-kit 🇯🇵

日本語入力の課題を解決する数値入力のツールキット。

## 🚀 特徴

- **強力な正規化**: 全角数字、全角ドット、多様なハイフン、漢数字（壱千万など）を自動変換。
- **インテリジェント・パース**: 「1.5 万」「1 億 2000 万」などの日本語表記を絶対値に展開。
- **Vue 3 対応**: `useNumericField` により、入力中のリアルタイム診断と確定時の自動整形を簡単に実装。
- **日本語単位フォーマット**: 数値を「兆・億・万」の日本語単位付きで美しく表示。

## 📦 インストール方法

```bash
# プロジェクトへの組み込み（現在はファイルコピーを想定）
cp -r src/utils/path/to/your/project
```

## 🛠 使い方

```typescript
import { Moglog, useNumericField } from "moglog-numeric-input-kit";

// 漢数字をパース
const val = Moglog.parseKanjiNumerals("壱萬弐拾"); // 10020
```
