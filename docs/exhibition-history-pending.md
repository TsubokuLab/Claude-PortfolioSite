# 展示履歴：未掲載の展示（2010〜2014年）

作品詳細ページの「展示履歴」は `public/data/timeline.json` の各活動の `works` から表示している。
旧サイト（2025年のリニューアル前）の活動データには、今の活動履歴に載っていない2010〜2014年の展示がある。
2026-12-26 の判断で今回は追加しなかったが、後で足す可能性があるため記録として残す。

- 元データ: 旧サイトのデータベースの書き出し（活動テーブル `ac_activity` の Exhibition カテゴリ、`tags` に作品名）。ファイルは本人が保管。
- 足すときは timeline.json の該当年に活動を追加し、`works` に作品IDを書く（管理画面のアクティビティ編集でも可）。
- URL は旧データのままで、今もつながるかは未確認。

| 日付 | 展示名 | 会場 | 作品 | 旧データのURL |
|---|---|---|---|---|
| 2010-03-21 | 石川コンテンツマーケット2010 | 石川県地場産業振興センター | Shadow Touch（`shadow-touch`） | http://www.isico.or.jp/icm/icm2010/ |
| 2010-08-24 | インタラクティブ東京2010 i-tokyo/IVRC Shadow Touch 出展 | 日本科学未来館 | Shadow Touch（`shadow-touch`） | http://interactivetokyo.jp/2010/ |
| 2011-02-02 | 第14回文化庁メディア芸術祭　第16回学生CGコンテスト　インタラクティブ部門　優秀賞 | 国立新美術館 | Shadow Touch（`shadow-touch`） | http://www.cgarts.or.jp/scg/2010/index.html |
| 2011-07-29 | 7/29-30 かなざわ燈涼会 デジタルアート「町屋燈籠」 | 金沢ひがし茶屋街 | 石畳燈籠（`ishidatami-tourou`） | http://touryoue.jp/ |
| 2012-11-24 | スウェーデン チャルマース工科大学内アートホール　「Shadow Touch」展示 | Vasa Konsthall | Shadow Touch（`shadow-touch`） | http://www.vasakonsthall.se/ |
| 2013-02-09 | 展示会「U-moa EXPO 2013」開催 | cafe?IKAGAWA DO | 石畳燈籠（`ishidatami-tourou`） | http://u-moa.info/work/u-moa-expo-2013/ |
| 2013-11-16 | アートイベント「VISUAL SONIC」 インスタレーション展示 | 金沢市民芸術村アート工房PITS | 七色小道（`nanairo-komichi`）、ミライノピアノ（`miraino-piano`） | http://bit.ly/1aGCIRg |
| 2013-11-30 | 11/30-12/2　Gugen2013作品展　「インタラクティブお葬式」展示 | デザインフェスタギャラリー（原宿） | インタラクティブお葬式（`interactive-funeral`） | http://gugen.doorkeeper.jp/events/6905 |
| 2014-03-14 | ニコニコ技術部展示会 「NT京都2014」　インタラクティブお葬式 展示 | 京都西院 春日神社境内 | インタラクティブお葬式（`interactive-funeral`） | http://wiki.nicotech.jp/nico_tech/?NT%E4%BA%AC%E9%83%BD2014 |
| 2014-07-14 | 7/14-9/6 魔法の美術館2014@名古屋松坂屋美術館「七色小道」展示 | 名古屋松坂屋美術館 | 七色小道（`nanairo-komichi`） | http://mahou2014.jp |
| 2014-07-19 | 7/19-8/31 魔法の美術館～光と影のワンダーランド＠長崎県美術館「七色小道」展示 | 長崎県美術館 | 七色小道（`nanairo-komichi`） | http://www.nagasaki-np.co.jp/mahou/index.shtml |
| 2014-07-26 | 7/26-8/31 光のミュージアム＠鳥取県立夢みなとタワー「七色小道」展示 | 鳥取県立夢みなとタワー | 七色小道（`nanairo-komichi`） | http://www.nnn.co.jp/event/hikari/index.html |
| 2014-11-01 | 11/1~1/12 魔法の美術館　光と影のファンタジー＠滋賀県佐川美術館「七色小道」展示 | 佐川美術館 | 七色小道（`nanairo-komichi`） | http://www.sagawa-artmuseum.or.jp/plan/2014/09/art-in-wonderland.html |
| 2014-11-01 | 11/1~12/23 魔法の美術館 見て、ふれて、遊べる光のアート＠静岡県浜松市美術館「七色小道」展示 | 浜松市美術館 | 七色小道（`nanairo-komichi`） | http://www.satv.co.jp/0500event/0010event/mahou/ |
| 2014-12-04 | 12/4~1/12 魔法の美術館 ひかりのたまてばこ＠神奈川県川崎市民ミュージアム「七色小道」展示 | 川崎市民ミュージアム | 七色小道（`nanairo-komichi`） | http://www.kawasaki-museum.jp/exhibition/wintermagic/ |

## 紐付けの判断メモ

- 2016-09-22 中国青島「魔法の美術館」: 旧データでは Achromatic World だが、ライブペイントの作品で不自然なため紐付けていない。
- マジカリアル「不可視美術館」（2017・2019）: 不可視彫像の別バージョン（本人談）なので `invisible-sculpture` に紐付け。
- 2023-07-22 広島県立美術館: 旧データのタグ（Voyage）は誤り。ステップ・イーストのメールの出品作品を採用。
