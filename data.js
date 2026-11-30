// パワプロ2026 9チームリーグ データ
// 試合結果・打率・防御率は Googleスプレッドシートから自動取得します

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

// 試合結果スプレッドシートのCSV公開URL
const RESULTS_SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQzp8xB-5MS-SzPtEsAz3_mEuJ4YxOdpu_RQhXldyv7L_QcHM1qtw8uS8eCdJXIP7ryzDrAJkQ-dg-7/pub?output=csv";

// CORS回避用プロキシ
const PROXY = "https://corsproxy.io/?";

// オーダー表用（必要に応じて設定）
window.LINEUP_SHEET_URLS = {
  team1: "",
  team2: "",
  team3: "",
  team4: "",
  team5: "",
  team6: "",
  team7: "",
  team8: "",
  team9: ""
};

let teamStats = {};
let games = [];

function getResultSymbol(myScore, oppScore) {
  if (myScore > oppScore) return "○";
  if (myScore < oppScore) return "●";
  return "△";
}

function nameToId(name) {
  const t = teams.find(t => t.name === name || t.short === name);
  return t ? t.id : null;
}

async function loadData() {
  const url = PROXY + encodeURIComponent(RESULTS_SHEET_URL);
  const res = await fetch(url);
  const csv = await res.text();
  const rows = csv.trim().split("\n").map(r => r.split(",").map(c => c.replace(/^"|"$/g, "").trim()));
  
  // ヘッダーをスキップ
  const dataRows = rows.slice(1).filter(r => r[1] && r[2]); // 先攻・後攻が入っている行のみ

  games = dataRows.map(r => ({
    date: r[0],
    home: nameToId(r[1]),
    away: nameToId(r[2]),
    homeScore: parseInt(r[3]) || 0,
    awayScore: parseInt(r[4]) || 0,
    homeAB: parseInt(r[5]) || 0,
    homeH: parseInt(r[6]) || 0,
    awayAB: parseInt(r[8]) || 0,
    awayH: parseInt(r[9]) || 0,
    homeIP: parseFloat(r[11]) || 0,
    homeER: parseInt(r[12]) || 0,
    awayIP: parseFloat(r[13]) || 0,
    awayER: parseInt(r[14]) || 0
  })).filter(g => g.home && g.away);

  calculateStats();
}

function calculateStats() {
  const stats = {};
  teams.forEach(t => {
    stats[t.id] = {
      ...t,
      wins: 0, losses: 0, draws: 0, points: 0,
      runsFor: 0, runsAgainst: 0, runDiff: 0,
      totalAB: 0, totalH: 0,
      totalIP: 0, totalER: 0,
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

    home.totalAB += g.homeAB;
    home.totalH += g.homeH;
    away.totalAB += g.awayAB;
    away.totalH += g.awayH;

    home.totalIP += g.homeIP;
    home.totalER += g.homeER;
    away.totalIP += g.awayIP;
    away.totalER += g.awayER;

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
    s.battingAvg = s.totalAB > 0 ? (s.totalH / s.totalAB).toFixed(3).replace(/^0/, "") : ".000";
    s.era = s.totalIP > 0 ? ((s.totalER * 9) / s.totalIP).toFixed(2) : "0.00";
  });

  teamStats = stats;
}

function getStandings() {
  return Object.values(teamStats).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.runDiff !== a.runDiff) return b.runDiff - a.runDiff;
    return b.wins - a.wins;
  });
}

// ページ読み込み時にデータを取得
document.addEventListener("DOMContentLoaded", async () => {
  await loadData();
  if (typeof renderPage === "function") renderPage();
});