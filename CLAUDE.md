# CLAUDE.md - Claude-PortfolioSite

## プロジェクト概要

坪倉輝明（メディアアーティスト/クリエイティブテクノロジスト）のポートフォリオサイト。
React + Vite で構築された SPA で、インタラクティブな 3D アニメーション・ビジュアルエフェクトと CMS 機能を備える。

- **本番サイト**: https://teruaki-tsubokura.com
- **GitHub Pages デモ**: https://tsubokulab.github.io/Claude-PortfolioSite/

---

## 技術スタック

| カテゴリ | ライブラリ | バージョン |
|---|---|---|
| フレームワーク | React | 18.2.0 |
| ビルドツール | Vite | 6.4.6 |
| ルーティング | React Router | 7.18.8 |
| UI アニメーション | Framer Motion | 11.0.5 |
| 3D/WebGL | Three.js | 0.161.0 |
| デプロイ | gh-pages | 6.1.1 |

---

## ディレクトリ構成

```
/
├── scripts/                # データ検証と個別HTML生成
├── src/
│   ├── main.jsx              # エントリポイント（プロバイダ設定）
│   ├── App.jsx               # ルートコンポーネント
│   ├── components/
│   │   ├── animations/       # ParallaxEffect, ScrollAnimation
│   │   ├── home/             # Hero, FeaturedWorks
│   │   ├── layout/           # Layout, Header, Footer
│   │   └── webgl/            # Three.js Background
│   ├── context/
│   │   └── ThemeContext.jsx  # ライト/ダークテーマ
│   ├── hooks/
│   │   ├── useWindowSize.js
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── WorksPage.jsx
│   │   ├── WorkDetailPage.jsx
│   │   ├── ActivityPage.jsx
│   │   ├── ContactPage.jsx
│   │   ├── NotFoundPage.jsx  # 404（Layout 配下）
│   │   └── admin/            # ローカルJSON編集ツール
│   ├── routes/
│   │   ├── Router.jsx        # React Router 設定
│   │   └── ScrollToTop.jsx
│   ├── styles/
│   │   ├── variables.css     # デザイントークン（テーマ変数）
│   │   ├── index.css
│   │   └── animations.css
│   └── utils/
│       ├── api.js            # JSON データ取得
│       ├── helpers.js        # WebGL 検出・ユーティリティ
│       ├── paths.js          # URL パス管理
│       ├── thumbnails.js     # 作品サムネイルの解決
├── public/
│   ├── data/
│   │   ├── works.json        # ポートフォリオ作品データ
│   │   ├── timeline.json     # 活動履歴タイムライン
│   │   ├── skills.json       # スキル一覧（ProfilePage が参照）
│   │   ├── tags.json         # タグ定義
│   │   └── heroImages.json   # ヒーロー画像設定
│   ├── .htaccess             # Apache SPA ルーティング設定
│   └── 404.html              # GitHub Pages SPA フォールバック
├── vite.config.js
└── package.json
```

---

## 開発コマンド

```bash
# 開発サーバー起動（ポート 3000）
npm run dev

# コード品質チェック（eslint 9 / eslint.config.js の flat config）
npm run lint

# ビルド（環境別）
npm run build           # デフォルト
npm run build:github    # base = /Claude-PortfolioSite/ 。デプロイで使うのはこれ
npm run build:custom    # base = / 。ローカル確認用。デプロイには使わない

# プロダクションビルドのプレビュー
npm run preview

# デプロイ（gh-pages へ push → GitHub Pages と本番の両方に反映）
npm run deploy
```

---

## 開発環境と管理画面

Node.js 20以上。開発サーバーはlocalhostのみで起動する。`npm run dev` 後、`/admin` でJSONの編集・出力を行う。
本番ビルドには管理画面を含めない。静的サイトにクライアント側パスワード認証は不要であり、秘密情報をVite公開変数やGitに登録しないこと。

---

## 画像アセットの規約

- 作品画像は `public/images/works/{作品のid}/` に置く（ディレクトリ名は works.json の `id` と一致させる）
- **ディレクトリ名・ファイル名は大文字小文字まで works.json の記述と一致させること。**
  Windows のローカル環境では大文字小文字を区別しないため気付けないが、
  本番の Linux + Apache では 404 になる
- `vite.config.js` の `imageManifestPlugin` が `public/images/works/` をスキャンして
  `public/data/image-manifest.json` を生成するため、`thumbnail` を書かなくても
  ディレクトリに画像を置けば自動で拾われる
- ローカル画像も `thumbnail` も無い場合、`src/utils/thumbnails.js` が
  works.json の `youtube`（動画ID）から YouTube のサムネイルにフォールバックする

---

## ルーティング

### 公開ルート

| パス | ページ |
|---|---|
| `/` | ホーム（Hero + Featured Works） |
| `/profile` | アーティストプロフィール・スキル |
| `/works` | ポートフォリオグリッド |
| `/works/:workId` | 作品詳細 |
| `/activity` | 活動タイムライン（展覧会・受賞歴等） |
| `/contact` | SNS経由の問い合わせ |

### 管理ルート（ローカル開発専用）

| パス | 機能 |
|---|---|
| `/admin` | ダッシュボード |
| `/admin/works` | 作品 CRUD |
| `/admin/activities` | タイムライン管理 |
| `/admin/tags` | タグ管理 |

---

## データ形式

### works.json

```json
{
  "id": "string",
  "title": "string",
  "category": "VR|mediaart|performance|device|software|clientworks",
  "year": 2024,
  "description": "string",
  "technology": ["Unity", "C#"],
  "thumbnail": "images/works/xxx.jpg",
  "images": ["images/works/xxx_1.jpg"],
  "exhibition": "string",
  "awards": ["string"]
}
```

### timeline.json

```json
{
  "year": 2024,
  "events": [
    {
      "date": "YYYY-MM-DD",
      "title": "string",
      "type": "exhibition|award|works|media|workshop",
      "description": "string",
      "venue": "string",
      "venue_url": "https://...",
      "url": "https://...",
      "works": ["work-id"]
    }
  ]
}
```

- `works`（任意）: その展示で出品した作品のID（works.json の `id`）。作品詳細ページの「展示履歴」は、この `works` に作品IDを含む活動を新しい順に表示する。リンク先は `url`、無ければ `venue_url`。
- 展示履歴のデータは timeline.json だけに持つ（works.json 側には書かない）。展示を1件追加するときは、その活動の `works` に作品IDを並べるだけでよい。管理画面のアクティビティ編集でも「展示した作品」から選べる。
- 存在しない作品IDは `npm run check:data` でエラーになる。
- 活動履歴に未掲載の2010〜2014年の展示は `docs/exhibition-history-pending.md` に記録している。

---

## 管理とセキュリティ

- 管理画面は開発サーバーのローカルJSON編集ツール。既存の画像・データは公開用素材であり、本番ビルドには管理用JS/CSSを含めない。
- エクスポートしたJSONを`public/data`に反映するときは、`npm run check:data`、`npm test`、`npm run lint`、`npm run build:github` を実行する。
- タグ・作品IDは参照中の変更や重複登録を拒否する。注目作品は意図的にPC・モバイルとも1列の大きな表示。管理画面とはCSSを分離する。
- 本番ビルドは公開URLの個別HTML・メタ情報・sitemapを自動生成する。未知のURLは404にする。以前の開発用認証値を他サービスに使い回している場合は変更すること。

---

## デプロイ構成

**公開の起点は `gh-pages` ブランチへの push だけ**。本番・デモの両方がこのブランチを見ている。

```
  src/ + public/
        │  npm run deploy（手動）
        ↓
      dist/  ──push──→  gh-pages ─┬─→ GitHub Pages（デモ、そのまま配信）
                                  │
                                  └─→ Webhook → deploy.php → deploy.sh → 本番サーバー
```

### 手順

```bash
npm run deploy          # = build:github してから gh-pages へ push
```

`deployToGithubPages.bat` は `npm run deploy` を呼ぶだけ。
`deployAll.bat` はその前に `main` への push を行うが、**`main` への push では何も自動実行されない**
（GitHub Actions のワークフローはリポジトリに存在しない）。`main` はあくまでソースの保管場所。

### 本番サーバー（カスタムドメイン）側の処理

`gh-pages` への push で Webhook が発火し、`/var/www/scripts/deploy.sh` が動く。

1. `gh-pages` を checkout（HMAC-SHA256 で署名を検証したうえで実行される）
2. 一時ディレクトリへ rsync
3. **`sed` で `/Claude-PortfolioSite/` を `/` に置換**
4. パーミッション設定
5. `Lab` / `sqlbuddy` / `tmp` を引き継ぎ（リポジトリ管理外・FTPで手動管理）
6. 本番ディレクトリと atomic に入れ替え（直前の状態はバックアップとして3世代保持）

**ビルドは常に `build:github`（base = `/Claude-PortfolioSite/`）で行う。**
本番のルートパスへの変換は上記3のサーバー側 `sed` が担当する。`build:custom` を使うと
GitHub Pages 側のデモが壊れるため、通常は使わない。

### 注意点

- **データに `/Claude-PortfolioSite/` を含む文字列を書かないこと。**
  上記3の `sed` は `*.html` `*.css` `*.js` `*.json` すべてに掛かるため、
  works.json 等にデモサイトへのURLを書くと本番で `/` に置換されて壊れる
- **サーバーの Git は 1.8.3.1。** `git fetch origin <branch>` ではリモート追跡ref が
  更新されない（自動更新は Git 1.8.4 以降の挙動）。deploy.sh では
  `git fetch origin +refs/heads/gh-pages:refs/remotes/origin/gh-pages` と
  **コロン付きで書き先を明示している**。ここを短く書き換えると、
  毎回同じ古いコミットを展開し続ける状態になる
- deploy.sh の `log()` は `/var/log/deploy.log` に、コマンドの標準出力・エラーは
  同じログに集約している。`Checked out: <hash>` の行で実際に展開されたコミットを確認できる

---

## スタイリング

- **テーマ**: `data-theme` 属性による CSS 変数切り替え（light/dark）
- **設計方針**: コンポーネントごとに CSS ファイルを分離
- **デザイントークン**: `src/styles/variables.css` で一元管理

---

## 注意事項

- `public/data/*.json` が CMS のデータストア（バックエンド DB なし）
- WebGL が利用不可の環境では Three.js バックグラウンドは自動で無効化される
- デプロイは常に `build:github`（base path 付き）。本番のパス変換はサーバー側の `sed` が行う
- 静的ルートと404を配信するため `public/404.html` と `public/.htaccess` が必須
- `public/.htaccess` はドットファイルへの直接アクセスを 403 で拒否している。
  `/.well-known/` だけは除外（Let's Encrypt の証明書更新に使われるため、塞ぐと更新が失敗する）
- ビルド成果物（`dist/` `.vite/` `assets/`）は `.gitignore` 済み。
  `pushToMain.bat` 等の `git add .` で再び混入しないようにするための措置なので、
  除外設定を外さないこと
