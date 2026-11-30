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

// Apps Script ウェブアプリのURL（スプレッドシート連携用）
const RESULTS_SHEET_URL = "https://script.google.com/macros/s/AKfycbz4gCQKl2xjVXMCaksV4HdkGBPSC0ezXnvFX9pHw0OB3AGGYC5q0lZw4aon7nkWZwWp/exec";

// 動作確認用のサンプル試合（スプレッドシート読み込み失敗時のフォールバック）
const SAMPLE_GAMES = [
  { date: "2026/12/01", home: "team1", away: "team2", homeScore: 5, awayScore: 3, homeAB: 35, homeH: 10, awayAB: 32, awayH: 7, homeIP: 9, homeER: 3, awayIP: 8, awayER: 5 },
  { date: "2026/12/01", home: "team3", away: "team4", homeScore: 2, awayScore: 4, homeAB: 30, homeH: 6, awayAB: 33, awayH: 9, homeIP: 8, homeER: 4, awayIP: 9, awayER: 2 }
];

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
  // まずサンプルデータをセット（確実に表示するため）
  games = SAMPLE_GAMES;

  try {
    const res = await fetch(RESULTS_SHEET_URL, { redirect: "follow" });
    if (res.ok) {
      const csv = await res.text();
      if (csv && !csv.includes("<html") && csv.includes("埼玉")) {
        const rows = csv.trim().split("\n").map(r => r.split(",").map(c => c.replace(/^"|"$/g, "").trim()));
        const dataRows = rows.slice(1).filter(r => r[1] && r[2] && nameToId(r[1]) && nameToId(r[2]));
        if (dataRows.length > 0) {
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
          }));
          console.log("スプレッドシートから読み込み成功");
        }
      }
    }
  } catch (e) {
    console.warn("スプレッドシート読み込み失敗。サンプルデータを使用");
  }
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

// ===== 初期化（同期） =====
games = SAMPLE_GAMES;
calculateStats();

// スプレッドシートから更新を試みる（非同期）
document.addEventListener("DOMContentLoaded", () => {
  loadData().then(() => {
    if (typeof renderPage === "function") renderPage();
  });
});