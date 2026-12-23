/* Search over what guests said. Runs in the browser; it only ever returns stored moments. */
(function (root) {
  "use strict";
  // Words that mean the same thing for a listener. First word of each line is the shared key.
  var GROUPS = [
    "crash crashes correction corrections corrected fall falls falling fell drop drops downturn downturns downside mandi gira gire girta bear drawdown drawdowns slump crisis crises volatility volatile",
    "stop stopping stopped pause pausing discontinue band cancel cancelled quit",
    "sip sips",
    "house home houses ghar flat property properties makan apartment estate realty",
    "rent renting rented rental tenant landlord kiraya",
    "loan loans emi emis borrow borrowing borrowed debtload karz mortgage",
    "gold sona silver chandi",
    "fd fds deposit deposits",
    "retire retirement retiring retired pension",
    "insurance insure insured insurer policy policies premium premiums bima cover coverage",
    "health medical medic mediclaim hospital hospitals hospitalization hospitalisation hospitalizations",
    "tax taxes taxation taxed taxable",
    "adviser advisor advisers advisors advisory distributor distributors planner coach guide sarathi",
    "women woman wife female daughter daughters mahila",
    "child children kids kid son bachche bachchon education school college",
    "beginner beginners start started starting begin beginning shuru shuruaat",
    "crypto cryptocurrency bitcoin bitcoins stablecoin stablecoins ethereum",
    "trading trade trader traders intraday futures options derivatives fno speculation",
    "ipo ipos",
    "nfo nfos",
    "emergency emergencies contingency",
    "inflation mehngai",
    "panic fear scared afraid anxious emotion emotions emotional temperament dar worry worried nervous",
    "nominee nominees nomination heir wills estateplanning inherit inheritance legacy",
    "overseas foreign global international us usa america abroad nasdaq videsh worldwide",
    "ai artificial chatgpt",
    "news media noise social influencer influencers khabar",
    "save saving savings saver savers bachana bachat",
    "spend spending spent expense expenses kharch kharche lifestyle budget budgeting",
    "many diversify diversification diversified overlap spread",
    "passive index etf etfs",
    "sell selling sold exit redeem redeeming redemption",
    "independence freedom fire independent",
    "young twenties twenty 20s 25",
    "compounding compound compounded compounds",
    "allocation allocate allocating rebalance rebalancing",
    "switch switching switched chase chasing",
    "bond bonds",
    "debt",
    "rate rates interest byaaj",
    "salary income earning earnings paycheque paycheck kamai",
    "ulip ulips endowment",
    "claim claims reject rejected rejection",
    "parents parent senior elderly father mother papa fathers mothers",
    "war geopolitics yuddh",
    "couple couples spouse husband family partner marriage married",
    "stock stocks share shares",
    "fund funds scheme schemes mutual",
    "smallcap small midcap mid",
    "lumpsum",
    "stepup topup",
    "credit card cards",
    "swp withdrawal withdraw withdrawing",
    "job jobs layoff career careers",
    "terminsurance",
    "prepay prepaying prepayment foreclose",
    "risk risky risks safe safety secure",
    "loss losses lose losing lost profit profits profitable",
    "learn learning teach understand literacy"
  ];
  var KEY = Object.create(null);
  GROUPS.forEach(function (g) { var w = g.split(" "); w.forEach(function (x) { if (!KEY[x]) KEY[x] = "#" + w[0]; }); });
  var STOP = new Set(("a an the of and or to in is are was were be been being for you your yours i im me my mine we us our he she it its they them their this that these those with on at by from as so but if then than do does did doing done can could should would shall may might must have has had having not no yes what which who whom whose when where why how whats hows there here about into over under up down out off again more most some any all each both few such only own same too very just now get got getting give given go going goes keep kept let make makes making made need needs needed want wants take takes taking taken put puts know tell say says said think use used using one two thing things something anything really actually also much still even ever please ok okay good bad best better right wrong way ways like happen happens happening work works working people person someone everyone during while because dont doesnt isnt cant wont shouldnt money invest investing investment investments investor investors market markets paisa paise financial finance buy buying khareed khareedna today tomorrow little follow write big lots get gets legal really people new next talk about lately " +
    "kya hai hain ka ki ke ko se mein me main mai par pe aur ya to tha thi the ho hota hoti hote hona hoga karna karein karen kijiye karenge karoon badiya accha achha kare karun karu karo kar kiya kitna kitne kitni kaise kab kyun kyon kaun kaunsa kahan mujhe mera meri mere hum hamara aap aapka aapko apna apne nahi nahin na bhi hi ek do wo woh ye yeh jo jab tab agar lekin chahiye sahi liye raha rahe rahi gaya lena leni le lo dena").split(" "));
  // Too broad to answer a question alone
  var BROAD = new Set(["#fund", "#stock", "#rate"]);
  function stem(w) {
    if (w.length > 5) w = w.replace(/(ations?|ings?|ed|ies|es|ly)$/, "");
    if (w.length > 3) w = w.replace(/s$/, "");
    return w;
  }
  function toks(s) {
    s = s.replace(/\bUS\b/g, "usa").toLowerCase().replace(/[’']/g, "").replace(/f\s*(&|and|n)\s*o\b/g, "fno").replace(/\breal[- ]estate\b/g, "property")
      .replace(/\bestate[- ]planning\b/g, "estateplanning").replace(/\bstep[- ]up\b/g, "stepup").replace(/\btop[- ]up\b/g, "topup").replace(/\blump[- ]?sum\b/g, "lumpsum")
      .replace(/\bfixed deposits?\b/g, "fd").replace(/\b(a|write|my|your|our|make|making|need|registered) will\b(?! (be|have|get|not|happen|take|go))/g, "$1 wills").replace(/\bterm (life )?(insurance|plan|cover)\b/g, "terminsurance insurance").replace(/\bsav(e|ing) (on )?(my )?tax(es)?\b/g, "tax").replace(/\bsocial media\b/g, "media").replace(/\bdebt[- ]funds?\b/g, "debt fund").replace(/\bear(ly)? retire\w*/g, "retire fire");
    return (s.match(/[a-z0-9]+/g) || []);
  }
  function terms(s, keepStop) {
    var out = [];
    toks(s).forEach(function (w) {
      if (KEY[w]) { out.push(KEY[w]); return; }
      if (STOP.has(w) && !keepStop) return;
      if (/^\d+$/.test(w) || w.length < 2) return;
      out.push(stem(w));
    });
    return out;
  }
  function build(M) {
    var df = Object.create(null), docs = M.map(function (m) {
      var tf = Object.create(null);
      function add(list, wt) { var s = Object.create(null); list.forEach(function (t) { s[t] = Math.min(2, (s[t] || 0) + 1); }); Object.keys(s).forEach(function (t) { tf[t] = (tf[t] || 0) + wt * (s[t] > 1 ? 1.3 : 1); }); }
      add(terms(m.q), 1.6); add(terms(m.tp.join(" ")), 1.5); add(terms(m.k), 1);
      Object.keys(tf).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
      return tf;
    });
    return { M: M, docs: docs, df: df, N: M.length };
  }
  function search(ix, query) {
    var qs = Array.from(new Set(terms(query)));
    if (!qs.length) return { kind: "vague", hits: [] };
    var idf = function (t) { return Math.log(1 + ix.N / ((ix.df[t] || 0) + 0.5)); };
    var unknown = Math.log(1 + ix.N / 1.5), total = 0, W = {};
    qs.forEach(function (t) { W[t] = ix.df[t] ? idf(t) : unknown; if (BROAD.has(t)) W[t] *= 0.45; total += W[t]; });
    var hits = [];
    ix.docs.forEach(function (tf, i) {
      var s = 0, c = 0, strong = false;
      qs.forEach(function (t) { if (tf[t]) { s += W[t] * tf[t] / (tf[t] + 0.9); c += W[t]; if (!BROAD.has(t) || qs.length === 1) strong = true; } });
      if (strong) hits.push({ tf: tf, m: ix.M[i], cov: c / total, s: s * (0.35 + c / total) });
    });
    hits.sort(function (a, b) { return b.s - a.s; });
    var money = qs.some(function (t) { return t[0] === "#" && !BROAD.has(t) && hits.length && hits[0].tf[t]; });
    if (!hits.length || hits[0].cov < 0.4 || (hits[0].cov < 0.68 && !money)) return { kind: "none", hits: [] };
    var top = hits[0], kind = top.cov >= 0.68 ? "match" : "near";
    var floor = Math.max(0.36, top.cov * 0.62), seen = {}, out = [];
    hits.forEach(function (h) {
      if (h.cov < floor || h.s < top.s * 0.42) return;
      if ((seen[h.m.g] || 0) >= 2) return;
      seen[h.m.g] = (seen[h.m.g] || 0) + 1; out.push(h);
    });
    return { kind: kind, hits: out.slice(0, 15) };
  }
  root.AskSearch = { build: build, search: search, terms: terms };
})(typeof window !== "undefined" ? window : globalThis);
