# GIFT PET — ペットショップサイトリニューアル

[한국어](README.md) | **日本語**

実際に運営中のペットショップ GIFT PET のウェブサイトリニューアルプロジェクト。
Next.js 16 ベースのフルスタックで実装。

## デプロイ先

https://gp-renewal.vercel.app

---

## 技術スタック

| 分類 | 技術 |
|---|---|
| フレームワーク | Next.js 16 (App Router, Turbopack) |
| 言語 | TypeScript (strict) |
| スタイリング | Tailwind CSS v4 |
| DB | Supabase (PostgreSQL) |
| ORM | Prisma 7 |
| 認証 | NextAuth.js v5 (beta) |
| 多言語 | next-intl 4（韓国語 / 日本語） |
| ストレージ | Supabase Storage |
| 状態管理 | React 19 (useOptimistic, useState) |
| フォーム | react-hook-form |
| テスト | Vitest |
| デプロイ | Vercel |

---

## 主な機能

- **商品一覧・詳細** — 動物（犬／猫）× タイプ（フード／おやつ／用品／サプリメント）のカテゴリフィルタリング、13ルート
- **会員登録・ログイン** — NextAuth.js Credentials Provider、bcrypt によるハッシュ化
- **カート** — 数量変更の Optimistic Update、選択削除、ヘッダーバッジ
- **お気に入り** — Context によるグローバル状態管理、Optimistic トグル、一覧ページ
- **配送先管理** — カカオ郵便番号 API、デフォルト配送先の指定
- **注文・決済** — PENDING → PAID の2段階フロー、在庫のトランザクション処理
- **注文履歴** — ステータス別表示（準備中／配送中／完了）
- **商品レビュー** — 星評価、画像最大3枚（WebP 自動変換）、Supabase Storage へのアップロード、作成・閲覧・削除
- **多言語（韓国語／日本語）** — URL ベースのルーティング（`/shop`、`/ja/shop`）、ヘッダー・ドロワーの言語切り替え、ログインユーザーは `User.lang` に保存して端末間で維持

---

## 設計上の意思決定

### スキーマ設計

**`badges String[]` → `isBest Boolean` への変更**

初期設計では `badges: ['NEW', 'BEST']` の配列で管理していたが、次の2点の問題があった:

- NEW は日付から自動計算できるにもかかわらず、手動管理が必要になるという不整合
- 配列にはどんな値でも入りうるため、一貫性を保証できない

→ `isBest Boolean` で明示的に管理し、NEW は `createdAt` から30日基準で自動計算する形に分離

**注文時点のスナップショット**

`OrderItem` に商品名・価格を、`Order` に配送先を直接保存。
商品価格の変更後や配送先の削除後でも、注文履歴が当時の情報を保持する。
実際のショッピングサイトのリファレンス分析から見つけたパターン。

**PENDING → PAID の注文フロー**

カートの「注文する」をクリックした時点でまず PENDING の注文を作成し、`/checkout?order_id=xxx` へ遷移。
決済完了時に、在庫確認 → PAID への変更 → 在庫の引き当て → カートを空にする、までを単一トランザクションで処理。
実際のショッピングサイトの URL 構造を分析して設計。

### コンポーネント設計

**合成コンポーネントパターン (ProductCardBase)**

商品カードがグリッドやお気に入り一覧など複数のコンテキストで使われるようになり、それぞれ異なる下部アクション（チェックボックス＋カートに入れるボタン）が必要になった。
props で分岐させると、ありえない組み合わせが生まれてしまい、新しいケースが増えるたびにカード自体の修正が必要になる。

→ 合成パターンを採用し、ベースは画像から価格までのみを担当、下部アクションは children で注入。
カードが利用側を知らなくて済むため、OCP（開放閉鎖の原則）を満たす。

**`useCart` カスタムフックへの切り出し**

`CartClient.tsx` が400行を超えたことで、UI の変更とビジネスロジックの変更が同じファイルで起きる SRP 違反が判明。

→ 状態・計算・ハンドラを `useCart` に切り出し、CartClient は JSX のみを担当。

### 多言語の設計

**翻訳範囲: UI の文言のみ。商品データは原語のまま**

商品名・説明・レビュー本文は DB のレコードなので、翻訳するには `ProductTranslation` テーブルか JSON カラムが必要になる。
ここで示したいのはルーティング・ミドルウェア・メッセージ管理の設計であって、商品15件の翻訳ではないと判断した。

→ ヘッダー・ボタン・フォーム・エラーなど UI の文言だけを `messages/{ko,ja}.json` に切り出した。スキーマは変更なし。
日本語画面では商品名だけが韓国語で残るが、海外通販サイトではよくある形なので違和感はない。

**`localePrefix: 'as-needed'`**

韓国語は接頭辞なし（`/shop`）、日本語のみ `/ja/shop`。
韓国のショップであり日本語は付加機能なので、URL 構造がその事実を反映するようにした。
既存の公開リンクやドキュメントのルート表もそのまま維持される。

**ロケールの優先順位: URL > DB > Cookie > Accept-Language > ko**

Cookie だけでは端末を変えると設定が引き継がれず、DB だけでは未ログインの訪問者を扱えない。
ミドルウェアは Edge で動作するが、このプロジェクトの Prisma（`@prisma/adapter-pg`）は Edge でクエリを実行できない。

→ ログイン時に `User.lang` を `NEXT_LOCALE` Cookie へ移し、ミドルウェアは Cookie だけを読む。
ミドルウェアが DB を知らなくて済むため、ログイン／未ログインが単一の経路に統合される。
`User.lang` は nullable — `null` は「まだ選んでいない」を意味し、ブラウザの言語に従う。

**Server Action のエラーメッセージ**

アクションが返す文字列もロケールに従う必要がある。エラーキーを返してクライアント側で翻訳する方法もあったが、
Server Action の POST もミドルウェアを通るため、アクション内で `getTranslations()` が動作することを先に実測で確認した。

→ `ActionResult` の契約と呼び出し側を一切変えずに、アクションの内部だけを修正。

---

## デザイン品質

Impeccable デザインスキルによるアクセシビリティ・デザイン一貫性の監査を実施（13/20 → 15/20）

---

## 今後の改善予定

- 決済連携（トスペイメンツ または PortOne）
- 検索（Algolia または PostgreSQL 全文検索）
- ソーシャルログイン（Google, Kakao）
- 商品オプション（味、サイズ）
- レビューのカーソルベースページネーション
- 購入後30日以内というレビュー作成の制限
- 商品データの多言語化（現在は UI の文言のみ翻訳、商品名・レビューは原語のまま）

---

## ローカル実行方法

```bash
# 依存関係のインストール
pnpm install

# 環境変数の設定
cp .env.local.example .env.local
# .env.local に値を入力

# DB スキーマの適用
pnpm prisma db push

# シードデータ（商品15件）
pnpm prisma db seed

# 開発サーバー
pnpm dev        # http://localhost:3000

# ビルド
pnpm build

# テスト
pnpm test
```

### 必須の環境変数

```
DATABASE_URL=              # Supabase Transaction Pooler (ポート 6543)
DIRECT_URL=                # Supabase Direct Connection (ポート 5432, migrate 専用)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=       # Storage アップロード用（サーバー専用）
AUTH_SECRET=               # NextAuth 署名キー (openssl rand -base64 32)
```

---

## 画像の出典
デモ用画像は Unsplash (https://unsplash.com) のライセンスのもとで使用。
