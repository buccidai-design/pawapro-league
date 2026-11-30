// パワプロ2026 9チームリーグ データ
// 【重要】試合結果は games 配列に追記するだけでOK
// 星取表・勝敗・勝ち点・得失点・順位表は自動計算されます

const teams = [
  { id: "team1", name: "埼玉タートルズ", short: "埼玉", intro: "服部。チーム紹介を記入してください。", battingAvg: ".000", era: "0.00" },
  { id: "team2", name: "星300スワローズ", short: "星300", intro: "平塩。チーム紹介を記入してください。", battingAvg: ".000", era: "0.00" },
  { id: "team3", name: "明治増田生命カープ", short: "増田", intro: "増田。チーム紹介を記入してください。", battingAvg: ".000", era: "0.00" },
  { id: "team4", name: "イワブチタイガース", short: "イワブチ", intro: "岩渕。チーム紹介を記入してください。", battingAvg: ".000", era: "0.00" },
  { id: "team5", name: "ミヤマノナガエーズ", short: "ナガエ", intro: "日ハム、ながえ。チーム紹介を記入してください。", battingAvg: ".000", era: "0.00" },
  { id: "team6", name: "中日ドベゴンズ", short: "ドベ", intro: "鳥居。チーム紹介を記入してください。", battingAvg: ".000", era: "0.00" },
  { id: "team7", name: "タカハマ学園", short: "タカハマ", intro: "オリックス、高濱。チーム紹介を記入してください。", battingAvg: ".000", era: "0.00" },
  { id: "team8", name: "横浜ベイエリア55", short: "横浜55", intro: "田淵。チーム紹介を記入してください。", battingAvg: ".000", era: "0.00" },
  { id: "team9", name: "奈良タイガース", short: "奈良", intro: "楽天、東浦。チーム紹介を記入してください。", battingAvg: ".000", era: "0.00" }
];

// 試合結果をここに追記してください
// home: 先攻チームID, away: 後攻チームID, homeScore / awayScore: スコア
const games = [
  // サンプルを削除済み。実際の試合結果を追加してください
  // 例: { home: "team1", away: "team2", homeScore: 5, awayScore: 3 },
];

// ===== 以下は自動計算（編集不要） =====

function getResultSymbol(myScore, oppScore) {
  if (myScore > oppScore) return "○";
  if (myScore < oppScore) return "●";
  return "△";
}

function calculateStats() {
  const stats = {};
  teams.forEach(t => {
    stats[t.id] = {
      ...t,
      wins: 0,
      losses: 0,
      draws: 0,
      points: 0,
      runsFor: 0,
      runsAgainst: 0,
      runDiff: 0,
      vs: {}
    };
    teams.forEach(opp => {
      if (opp.id !== t.id) stats[t.id].vs[opp.id] = [];
    });
  });

  games.forEach(g => {
    const home = stats[g.home];
    const away = stats[g.away];
    if (!home || !away) return;

    home.runsFor += g.homeScore;
    home.runsAgainst += g.awayScore;
    away.runsFor += g.awayScore;
    away.runsAgainst += g.homeScore;

    if (g.homeScore > g.awayScore) {
      home.wins++; home.points += 3;
      away.losses++;
    } else if (g.homeScore < g.awayScore) {
      away.wins++; away.points += 3;
      home.losses++;
    } else {
      home.draws++; home.points += 1;
      away.draws++; away.points += 1;
    }

    home.vs[g.away].push({
      score: `${g.homeScore}-${g.awayScore}`,
      symbol: getResultSymbol(g.homeScore, g.awayScore)
    });
    away.vs[g.home].push({
      score: `${g.awayScore}-${g.homeScore}`,
      symbol: getResultSymbol(g.awayScore, g.homeScore)
    });
  });

  Object.values(stats).forEach(s => {
    s.runDiff = s.runsFor - s.runsAgainst;
  });

  return stats;
}

const teamStats = calculateStats();

function getStandings() {
  return Object.values(teamStats).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.runDiff !== a.runDiff) return b.runDiff - a.runDiff;
    return b.wins - a.wins;
  });
}