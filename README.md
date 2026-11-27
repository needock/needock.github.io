# Needock コーポレートサイト

ビルド不要の静的サイトです（HTML / CSS / 最小限のJS）。

## 構成

トップ（`index.html`）と `404.html` 以外のページは `pages/` に、CSS・JS・画像は `assets/` にまとめています。`index.html` と `404.html` は公開サービスの仕様上、ルートに置く必要があります。

各ページはフォルダの中の `index.html` です（例：`pages/service/index.html`）。公開後は `/pages/service/` でも `/pages/service/index.html` でも開けます。サイト内のリンクは `pages/service/` のようにフォルダまでで書いています（公開時のURLがきれいになるため）。ダブルクリックで開いた場合は、`assets/js/main.js` がリンクに `index.html` を自動で補います。

```
index.html                        /                        トップ（写真ヒーロー・ニュース・事業カード3枚）
404.html                                                   Not Found（存在しないURLで表示）
pages/                            トップ以外のページ
  service/index.html              /pages/service/          事業内容（リード文＋3事業、システム開発は参画実績の表付き）
  company/message/index.html      /pages/company/message/  代表メッセージ
  company/profile/index.html      /pages/company/profile/  会社概要
  contact/index.html              /pages/contact/          お問い合わせ（メールリンク）
assets/                           ページ以外の素材
  css/style.css                   全ページ共通のスタイル（先頭に目次あり）
  js/main.js                      ナビの開閉（スマホのメニュー／企業情報のサブメニュー）、見出しのタイプライター
  images/                         写真（現在は仮画像）
favicon.svg
robots.txt / sitemap.xml
```

- `/pages/` と `/pages/company/` だけのページはありません（企業情報はナビのグループ名）。
- ページ間のリンクと画像・CSS・JSへのパスは、ページの深さに合わせた相対パスです（例：`pages/company/message/` からは `../../../assets/css/style.css`）。公開先のドメインやフォルダに関係なく動きます。
- `404.html` だけは、どのURLで表示されても崩れないよう、サイトのルートからのパス（`/assets/...`）にしています。そのため、`https://example.github.io/needock/` のようにサブフォルダに公開する場合は、404.html のパスに `/needock` を足す必要があります。

ナビゲーション：企業情報（代表メッセージ・会社概要）／事業内容／お問い合わせ

## 表示速度のための方針

- フォントは Noto Sans JP（Google Fonts）。`preconnect` で接続を先に始め、`display=swap` で読み込み中も文字を表示（読み込み後に切り替わる）。Google Fonts は使う文字の範囲ごとに分割して配信するため、ページに出てくる文字の分だけ読み込まれる
- 外部ライブラリは使わない（アイコンはインラインSVG）
- CSSは1ファイル、JSは1ファイル（約3.5KB）を `defer` で読み込み
- 写真はWebPで、画面幅に応じて出し分け（`srcset`）。トップの写真は `preload` と `fetchpriority="high"` で優先読み込み
- 外部へのリクエストは Google Fonts のみ（CDN・解析タグなし）

## 演出

- **タイプライター**：`data-typewriter` を付けた要素が、画面に入ったときに1文字ずつ表示されます（トップの「ニュース」「サービス｜ソリューション」、事業内容の3事業の見出し）。速さは `assets/js/main.js` の `SPEED`（1文字あたりのミリ秒）で変更できます。
- 端末の「視差効果を減らす／アニメーションを減らす」設定がオンの場合は、演出なしで全文を表示します。
- タイプライターがあるページは `<head>` に1行のスクリプトがあり、JS読み込み前に全文が一瞬見えないようにしています（JSが読み込めない場合も3秒後には表示）。

## よくある更新

### ニュースを追加する（トップ：index.html）

`<ul class="news">` の先頭に1行追加します。新しいものが上です。

```html
<li><time datetime="2026-12-24">2026年12月24日</time><span class="news-cat">お知らせ</span><span class="news-title">本文</span></li>
```

- `datetime` は `YYYY-MM-DD`、表示は `YYYY年MM月DD日`
- カテゴリは現在「お知らせ」「SNS」「事業」「会社情報」

### 参画実績を追加する（事業内容：pages/service/index.html）

システム開発の表に1行追加します。システムが複数ある場合は `<br>` で区切ります。

```html
<tr><th scope="row">業種</th><td>システム名<br>システム名</td></tr>
```

### ページを追加する

1. `pages/` の中に新しいフォルダを作り、その中に `index.html` を置きます（例：`pages/recruit/index.html` → `/pages/recruit/`）。既存ページをコピーすると早いです。
2. コピーしたページは深さが同じなら、CSS・JS・画像・リンクの相対パス（`../` の数）はそのまま使えます。深さが違う場合は `../` の数を合わせてください。
3. ヘッダー・フッターは各HTMLに直接書いています。リンクを追加するときは、全HTMLのヘッダーとフッター、`sitemap.xml` を同じように直してください。
4. 現在のページの項目には `<li class="is-current">` と `aria-current="page"` を付けます。

## 公開前の差し替え（TODO）

HTML内の `TODO` コメントを検索してください。

- [ ] トップのキャッチコピー・説明文、事業内容のリード文、代表メッセージ本文（仮置き）
- [ ] 会社情報の所在地（番地の○○）
- [ ] 代表メッセージの代表者名（【代表者名】）
- [ ] 問い合わせメールアドレス `info@example.com`（pages/contact/index.html の2か所）
- [x] 公開URL `https://needock.github.io`（全HTMLの canonical / og:url、robots.txt、sitemap.xml）。独自ドメインにする場合はここを置き換える
- [ ] 写真の差し替え（下記）
- [ ] OGP画像 `ogp.png`（1200×630）を作成し、各HTMLの `og:image` のコメントを外す

## 写真の差し替え

`assets/images/` の同じファイル名で上書きすれば、HTMLの修正は不要です。

| ファイル | サイズ | 用途 |
|---|---|---|
| assets/images/hero-1920.webp | 1920×1080 | トップの写真（PC） |
| assets/images/hero-960.webp | 960×540 | トップの写真（スマホ） |
| assets/images/ceo.webp | 800×1000（縦4:5） | 代表写真 |
| assets/images/ceo-400.webp | 400×500 | 代表写真（小） |
| assets/images/service-development.webp | 1920×800（横長） | トップの事業カード：システム開発 |
| assets/images/service-talent.webp | 1920×800（横長） | トップの事業カード：IT人材マッチング |
| assets/images/service-sns.webp | 1920×800（横長） | トップの事業カード：SNS運用 |
| assets/images/service-*-960.webp | 960×400 | 上記3枚の小サイズ（スマホ用） |
| assets/images/talent-banner.webp | 1760×587（横3:1） | 事業内容：IT人材の紹介/仲介の文の下の画像 |
| assets/images/talent-banner-880.webp | 880×293 | 上記の小サイズ |
| assets/images/sns-banner.webp | 1760×587（横3:1） | 事業内容：ソーシャルメディア発信の文の下の画像 |
| assets/images/sns-banner-880.webp | 880×293 | 上記の小サイズ |

- WebPへの変換は Squoosh（https://squoosh.app/）などで品質70〜80程度。トップ1920幅は200KB以下が目安
- 縦横比が違う写真は中央でトリミングされます

## ローカル確認

`index.html` をダブルクリックして開けば、そのままリンクをたどって全ページを確認できます（リンクへの `index.html` の補完は main.js が行います）。

ただし `404.html` はサイトのルートからのパス（`/assets/...`）を使うため、ダブルクリックでは崩れて表示されます。404ページも確認したい場合は、ローカルサーバーを使ってください。

```
# このフォルダで
python -m http.server 8000
# → http://localhost:8000/404.html
```

## 公開先の例

Cloudflare Pages / Netlify / GitHub Pages などにフォルダごとアップロードするだけで公開できます。いずれも `404.html` を自動で404ページとして扱います。
