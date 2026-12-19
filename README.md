# Backrooms:REC

回収されたビデオテープの映像として遊ぶ、Backrooms のブラウザゲームです。

**遊ぶ：** https://kaikomziu.github.io/backrooms-rec/

## 操作

| | PC | スマホ |
|---|---|---|
| 移動 | WASD / ↑↓ | 画面左に触れてスティック |
| 視点 | マウス / ←→ | 画面右をドラッグ |
| 走る | Shift | スティックを端まで倒す |
| 調べる | E | 「調べる」ボタン |
| ライト | F | 「ライト」ボタン |
| 一時停止 | Esc | 上の「❚❚」 |

## クレジット

- 制作：かるわか
- AI（Claude Code）で作成
- 非公式のファンゲームです。The Backrooms と各階層（Level 0・The Manila Room・Level 1・The Hub・Level 2）の設定は、Backrooms Wiki（fandom、CC BY-SA）の記事を元にしています。文章・画像・音はすべてこのゲームのために作ったものです。

## 手元で動かす

フォルダをそのままブラウザで開くか、簡単なサーバーで配信します。

```bash
python -m http.server 8803
```

手元（localhost）で開いたときだけ、開発用コマンド（コンソールで `dev.help()`）が使えます。

更新履歴は [CHANGELOG.md](CHANGELOG.md)。
