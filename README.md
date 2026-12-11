# blogv4

[Yucchiy's Note](https://blog.yucchiy.com/) のブログシステムリポジトリです。

## 概要

このリポジトリは技術ブログ「Yucchiy's Note」のブログシステム本体を管理しています。
[Astro](https://astro.build/) v5.15.5 と [AstroPaper](https://github.com/satnaing/astro-paper) をベースにした静的サイトジェネレーターです。

記事データは別リポジトリ [yucchiy/blog.yucchiy.com](https://github.com/yucchiy/blog.yucchiy.com) で管理されており、システムとコンテンツを分離することで保守性を高めています。

## 特徴

- 📝 Markdown/MDXによる記事執筆
- 🚀 高速なページ表示（Astroによる静的サイト生成）
- 🎨 ダークモード対応
- 🔍 ファジー検索機能
- 📱 レスポンシブデザイン
- ♿ アクセシビリティ対応
- 🏷️ タグ・アーカイブ機能
- 📊 動的OG画像生成
- 🗂️ 複数コンテンツタイプのサポート（blog / projects）

## プロジェクト構造

```
blogv4/
├── public/              # 静的アセット
│   └── assets/
│       └── images/      # 記事画像（デプロイ時にコピーされる）
├── src/
│   ├── assets/          # ビルドに含まれるアセット
│   ├── components/      # Astroコンポーネント
│   ├── data/            # コンテンツデータ（デプロイ時にコピーされる）
│   │   ├── blog/        # ブログ記事
│   │   └── projects/    # プロジェクト記事
│   ├── layouts/         # レイアウトコンポーネント
│   ├── pages/           # ページファイル
│   ├── styles/          # スタイルシート
│   ├── utils/           # ユーティリティ関数
│   ├── config.ts        # サイト設定
│   └── content.config.ts # コンテンツスキーマ定義
├── astro.config.ts      # Astro設定
├── tailwind.config.cjs  # TailwindCSS設定
└── package.json
```

## 技術スタック

- **フレームワーク**: [Astro](https://astro.build/) v5.15.5
- **型チェック**: [TypeScript](https://www.typescriptlang.org/)
- **スタイリング**: [TailwindCSS](https://tailwindcss.com/)
- **検索**: [Pagefind](https://pagefind.app/)
- **アイコン**: [Tabler Icons](https://tabler-icons.io/)
- **コードフォーマット**: [Prettier](https://prettier.io/)
- **デプロイ**: GitHub Pages

## コンテンツコレクション

このシステムは2種類のコンテンツコレクションをサポートしています：

### blog コレクション

技術記事を管理します。

**スキーマ**:

```typescript
{
  title: string;
  description?: string;
  tags?: string[];
  pubDatetime: Date;
  modDatetime?: Date;
  draft?: boolean;
  ogImage?: ImageMetadata | string;
}
```

### projects コレクション

プロジェクト記事（Unity Weekly、チュートリアルシリーズなど）を管理します。

**スキーマ**:

```typescript
{
  type: "unity-weekly" | "directx12-csharp" | "opentk-opengl";
  title: string;
  description?: string;
  tags?: string[];
  pubDatetime: Date;
  draft?: boolean;
  ogImage?: ImageMetadata | string;
}
```

## 開発環境のセットアップ

### 前提条件

- Node.js 20.x
- Git

### ローカル開発（スタンドアロン）

```bash
# リポジトリのクローン
git clone https://github.com/yucchiy/blogv4.git
cd blogv4

# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

> **Note**: スタンドアロンで起動する場合、`src/data/blog/` および `src/data/projects/` にMarkdownファイルを配置する必要があります。

### コンテンツリポジトリと連携した開発

通常は [blog.yucchiy.com](https://github.com/yucchiy/blog.yucchiy.com) リポジトリから開発します：

```bash
# コンテンツリポジトリのクローン
git clone https://github.com/yucchiy/blog.yucchiy.com.git
cd blog.yucchiy.com

# 依存関係のインストール
npm install

# 開発サーバーの起動（blogv4を自動でcloneして起動）
npm run dev
```

## ビルド

```bash
# 本番ビルド
npm run build

# ビルド結果のプレビュー
npm run preview
```

## システムとコンテンツの分離

このブログは以下のように管理されています：

- **システム** (このリポジトリ): Astroベースのブログシステム
- **コンテンツ** ([blog.yucchiy.com](https://github.com/yucchiy/blog.yucchiy.com)): 記事データとデプロイ設定

### 分離のメリット

- システムの更新が容易
- コンテンツの管理がシンプル
- 再利用性の向上
- デプロイ設定とシステムの独立

### デプロイ時の連携

GitHub Actionsによるデプロイ時、以下の流れで連携されます：

1. blog.yucchiy.comリポジトリでデプロイアクションが起動
2. このリポジトリ（blogv4）をチェックアウト
3. `setup-ci.sh`により記事データをコピー
   - `articles/` → `src/data/blog/` および `src/data/projects/`
   - 画像 → `public/assets/images/`
4. Astroでビルド
5. GitHub Pagesにデプロイ

## カスタマイズ

### サイト設定

`src/config.ts`でサイトの基本設定を変更できます：

```typescript
export const SITE = {
  website: "https://blog.yucchiy.com/",
  author: "Yucchiy",
  title: "Yucchiy's Note",
  desc: "...",
  // ...
};
```

### コンテンツスキーマ

`src/content.config.ts`でコンテンツのスキーマを定義します：

```typescript
const blog = defineCollection({
  loader: glob({
    pattern: "**/*.{md,markdown}",
    base: `./${BLOG_PATH}`,
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // ...
    }),
});
```

### スタイリング

- `src/styles/base.css`: ベーススタイル
- `tailwind.config.cjs`: TailwindCSS設定

## 主要な機能

### URL生成

`src/utils/getPath.ts`が記事のURLを生成します：

- ブログ記事: `/{year}/{month}/{slug}/`
- プロジェクト記事: `/project/{type}/{slug}/`

### OG画像生成

`src/pages/[...slug]/index.png.ts`で動的にOG画像を生成します。

### RSS配信

`src/pages/rss.xml.ts`でRSSフィードを生成します。

### 検索機能

Pagefindによるクライアントサイド検索を実装しています。

## コマンド

| コマンド          | 説明                                 |
| :---------------- | :----------------------------------- |
| `npm install`     | 依存関係のインストール               |
| `npm run dev`     | 開発サーバー起動（`localhost:4321`） |
| `npm run build`   | 本番ビルド（`./dist/`に出力）        |
| `npm run preview` | ビルド結果のプレビュー               |
| `npm run sync`    | TypeScript型定義の生成               |
