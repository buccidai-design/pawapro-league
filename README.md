# パワプロ2026 9チームリーグ HP

試合結果を `data.js` の `games` 配列に記入するだけで、星取表（スコア＋○●△）・順位表・勝敗・勝ち点・得失点が自動更新されます。

## 使い方

### 1. チーム情報の編集
`data.js` の `teams` 配列でチーム名・略称・紹介文・打率・防御率を編集。

### 2. 試合結果の追加（最重要）
`data.js` の `games` 配列に以下の形式で追記：

```js
const games = [
  { home: "team1", away: "team2", homeScore: 5, awayScore: 3 },
  { home: "team1", away: "team3", homeScore: 2, awayScore: 4 },
  // 新しい試合をどんどん追加
];
```

- `home` / `away` : チームID（team1 〜 team9）
- `homeScore` / `awayScore` : スコア

### 自動で反映されるもの
- 星取表（各セルに「5-3 ○」のようにスコアと記号）
- 勝敗分・勝ち点（勝ち=3点、引き分け=1点）
- 得失点差
- 順位表（勝ち点 → 得失点 → 勝利数でソート）

## GitHub Pages 公開手順

1. 新しいGitHubリポジトリを作成
2. このフォルダの中身をすべてアップロード
3. Settings → Pages → Source を `main` ブランチのルートに設定
4. `https://ユーザー名.github.io/リポジトリ名/` で公開

データ更新時は `data.js` を編集して push するだけです。