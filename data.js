// パワプロ2026 9チームリーグ データ
// 試合結果は Googleスプレッドシートの公開CSVから読み込みます

const teams = [
  { id: "team1", name: "埼玉タートルズ", short: "埼玉", intro: "服部。チーム紹介を記入してください。" },
  { id: "team2", name: "星300スワローズ", short: "星300", intro: "平塩。チーム紹介を記入してください。" },
  { id: "team3", name: "明治増田生命カープ", short: "増田", intro: "増田。チーム紹介を記入してください。" },
  { id: "team4", name: "イワブチタイガース", short: "イワブチ", intro: "岩渕。チーム紹介を記入してください。" },
  { id: "team5", name: "ミヤマノナガエーズ", short: "ナガエ", intro: "日ハム、ながえ。チーム紹介を記入してください。" },
  { id: "team6", name: "中日ドベゴンズ", short: "ドベ", intro: "鳥居。チーム紹介を記入してください。" },
  { id: "team7", name: "タカハマ学園", short: "タカハマ", intro: "オリックス、高濱。チーム紹介を記入してください。" },
  { id: "team8", name: "横浜ベイエリア55", short: "横浜55", intro: "田淵。チーム紹介を記入してください。" },
  { id: "team9", name: "奈良タイガース", short: "奈良", intro: "楽天、東浦。チーム紹介を記入してください。" }
];

// ★試合結果シートの公開CSV URL
const RESULTS_SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQzp8xB-5MS-SzPtEsAz3_mEuJ4YxOdpu_RQhXldyv7L_QcHM1qtw8uS8eCdJXIP7ryzDrAJkQ-dg-7/pub?output=csv";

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

function calculateStats() {
  const stats = {};
  teams.forEach(t => {
    stats[t.id] = {
      ...t,
      wins: 0, losses: 0, draws: 0, points: 0,
      runsFor: 0, runsAgainst: 0, runDiff: 0,
      totalAB: 0, totalH: 0, totalIP: 0, totalER: 0,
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
    home.totalAB += g.homeAB || 0;
    home.totalH += g.homeH || 0;
    away.totalAB += g.awayAB || 0;
    away.totalH += g.awayH || 0;
    home.totalIP += g.homeIP || 0;
    home.totalER += g.homeER || 0;
    away.totalIP += g.awayIP || 0;
    away.totalER += g.awayER || 0;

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

    home.vs[g.away].push({ score: `${g.homeScore}-${g.awayScore}`, symbol: getResultSymbol(g.homeScore, g.awayScore) });
    away.vs[g.home].push({ score: `${g.awayScore}-${g.homeScore}`, symbol: getResultSymbol(g.awayScore, g.homeScore) });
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

async function loadData() {
  try {
    const res = await fetch(RESULTS_SHEET_URL);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const csv = await res.text();
    if (!csv || csv.includes("<!DOCTYPE") || csv.includes("<html")) {
      throw new Error("HTMLが返されました");
    }

    const rows = csv.trim().split("\n").map(r => r.split(",").map(c => c.replace(/^"|"$/g, "").trim()));
    const dataRows = rows.slice(1).filter(r => r[1] && r[2]);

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
    if (typeof renderPage === "function") renderPage();
  } catch (e) {
    console.error(e);
    const msg = document.createElement("div");
    msg.style.cssText = "background:#fee;color:#c00;padding:1rem;text-align:center;margin:1rem;";
    msg.textContent = "スプレッドシートの読み込みに失敗しました。公開設定を確認してください。";
    document.body.prepend(msg);
  }
}

loadData();