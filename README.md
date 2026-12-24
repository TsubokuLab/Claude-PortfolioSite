# TERUAKI TSUBOKURA Portfolio

坪倉輝明（メディアアーティスト／クリエイティブテクノロジスト）の公式ポートフォリオ。React + Vite + React Router、Framer Motion、Three.jsを使用する静的サイトです。

- 本番: https://teruaki-tsubokura.com/
- デモ: https://tsubokulab.github.io/Claude-PortfolioSite/

## 開発

Node.js 20以上、npm。公開前に以下を実行します。

```sh
npm ci
npm run dev
npm run check:data
npm test
npm run lint
npm run build:github
```

開発サーバーは127.0.0.1:3000。ローカルの `/admin` から作品・活動・タグのJSONを編集して出力し、`public/data` に反映します。管理用コードは本番ビルドには含めません。GitやViteの公開変数にパスワード・認証情報を保存しないでください。問い合わせ機能は既存のSNS DMへの導線に限定し、送信できないダミーフォームは置きません。

## コンテンツ管理

- 作品: `public/data/works.json`
- タグ: `public/data/tags.json`（作品・活動のタグ定義はここから参照）
- 活動: `public/data/timeline.json`
- ヒーロー: `public/data/heroImages.json`
- 作品画像: `public/images/works/{作品ID}/`（大文字小文字も一致させる）
- 作品IDは公開URLでもあるため、登録後は維持。タグの削除は未使用のものに限定。

注目作品はPC・モバイルとも大きな1列表示を正式なデザインとします。ページ固有CSSを分離し、管理画面のCSSとは干渉しない構成です。

本番ビルドでは作品と固定ページの個別HTML、タイトル、OGP、canonical、構造化データ、サイトマップ、robots.txtを生成します。`npm run check:data` で画像パス、ID、タグ、日付、リンクを検証できます。

## デプロイ

`main` はソースの保管場所です。`npm run deploy` は `build:github` の成果物を `gh-pages` にpushすることで本番・デモを更新します。本番側のパス変換は既存のサーバー運用に従います。詳しくは `CLAUDE.md` を参照。

`npm run build:custom` はルートパス（/）でのローカル確認用。`gh-pages` へは `build:github` を使ってください。
