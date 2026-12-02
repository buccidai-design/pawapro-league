// パワプロ2026 9チームリーグ データ
// 試合結果は Googleスプレッドシートの公開CSVから読み込みます

const teams = [
  { id: "team1", name: "埼玉タートルズ", short: "埼玉", intro: "1番西川愛也を軸にした機動力と、4番ボイト・6番オスナの長打力が魅力。先発種市から抑えキハダまでの投手陣も安定感があり、バランスの取れた布陣。" },
  { id: "team2", name: "星300スワローズ", short: "星300", intro: "3番近藤・4番大山の強力クリーンアップが最大の武器。1番吉川尚の出塁から繋ぐ攻撃と、先発宮城を中心とした投手陣でゲームを作る。" },
  { id: "team3", name: "明治増田生命カープ", short: "増田", intro: "2番柳田・3番サンタナ・4番万波と上位打線に破壊力がある。先発東と抑え中﨑の投手陣も経験豊富で、粘り強い試合展開が持ち味。" },
  { id: "team4", name: "イワブチタイガース", short: "イワブチ", intro: "3番ソト・4番牧・5番筒香と中軸に重量打者が揃う。先発モイネロの安定感と、中継ぎ陣の層の厚さが強みのチーム。" },
  { id: "team5", name: "ミヤマノナガエーズ", short: "ナガエ", intro: "1番近本の足を活かした攻撃と、4番山川の長打力が脅威。先発隅田を中心に、投手陣もバランスよく配置された堅実な布陣。" },
  { id: "team6", name: "中日ドベゴンズ", short: "ドベ", intro: "1番周東のスピードと、3番清宮・4番サノーの長打力を組み合わせた攻撃が持ち味。先発高橋宏斗の将来性が投手陣の軸。" },
  { id: "team7", name: "タカハマ学園", short: "タカハマ", intro: "1番岡林・2番源田の出塁から、4番佐藤輝の一発で仕留める攻撃が武器。先発平良の安定感と、中継ぎ陣の層の厚さも光る。" },
  { id: "team8", name: "横浜ベイエリア55", short: "横浜55", intro: "3番レイエス・4番ダルベックと外国人打者を中軸に据えた破壊力重視の布陣。先発伊藤大海の安定感がチームの柱。" },
  { id: "team9", name: "奈良タイガース", short: "奈良", intro: "4番森下を中心に、中軸に長打力を配置。先発高橋遥と中継ぎ陣でリードを守る、投手力と打線のバランスが取れたチーム。" }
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

    home.vs[g.away].push({ score: `${g.homeScore}-${g.awayScore}`, symbol: getResultSymbol(g.homeScore, g.awayScore), isHome: true });
    away.vs[g.home].push({ score: `${g.awayScore}-${g.homeScore}`, symbol: getResultSymbol(g.awayScore, g.homeScore), isHome: false });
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

// 初期表示用に空のデータを計算
calculateStats();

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
      awayER: parseInt(r[14]) || 0,
      video: r[15] || ""  // 備考欄にYouTube埋め込みコードなどを入れる
    })).filter(g => g.home && g.away);

    calculateStats();
  } catch (e) {
    console.error(e);
  }
  // 成功・失敗に関わらず描画
  if (typeof renderPage === "function") renderPage();
}

loadData();