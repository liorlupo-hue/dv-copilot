// 評価損（格落ち）の目安計算。当サイト独自の目安であり、法的な基準ではありません。
// Shared by both sites: labels come from the page (Japanese or English).
(function (root) {
  // young: 輸入車・国産人気車は初度登録5年・6万km以内、その他は3年・4万km以内を「新しい」とみなす（当サイトの目安）
  function estimate(o) {
    const repair = Math.max(0, Number(o.repair) || 0), years = Number(o.years), km = Number(o.km) || 0;
    const premium = o.type === 'import' || o.type === 'popular';
    const young = premium ? (years <= 5 && km <= 60000) : (years <= 3 && km <= 40000);
    const mid = years <= 7 && km <= 80000;
    let lo, hi, level;
    if (o.frame === 'yes' && young) { lo = 0.20; hi = 0.30; level = 'high'; }
    else if (o.frame === 'yes' && mid) { lo = 0.10; hi = 0.20; level = 'mid'; }
    else if (o.frame === 'unknown' && young) { lo = 0.10; hi = 0.20; level = 'mid'; }
    else if (young) { lo = 0; hi = 0.10; level = 'low'; }
    else { lo = 0; hi = 0.10; level = 'verylow'; }
    const share = Math.max(0, Math.min(100, 100 - (Number(o.myFault) || 0))) / 100;
    const r = n => Math.round(n / 1000) * 1000;
    return { lo, hi, level, young, premium, share, low: r(repair * lo * share), high: r(repair * hi * share) };
  }
  const api = { estimate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KakuochiCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
