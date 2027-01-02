/* Kleine hulpfuncties voor het scherm, opslag van het werk en laden van de instellingen. */
"use strict";
const VERSIE = "2.5.0";
const { euro } = Reken;

/* ---------- Elementen maken ---------- */
function h(tag, attrs, ...kinderen) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "value") el.value = v;
    else if (k === "checked" || k === "disabled" || k === "hidden" || k === "selected") el[k] = !!v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kind of kinderen.flat(Infinity)) if (kind != null && kind !== false) el.append(kind);
  return el;
}
const leeg = (el, ...nieuw) => { el.replaceChildren(...nieuw.flat(Infinity).filter((x) => x != null && x !== false)); return el; };

const ICONEN = {
  juist: "M4 12.5l5 5L20 6.5", info: "M12 11v6M12 7v.5M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z",
  luid: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11", slot: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  vraag: "M8 8.6a4.1 4.1 0 1 1 6.3 3.4c-1.5 1-2.3 1.7-2.3 3.4M12 20v.1",
  micro: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6",
  reken: "M5.5 2.5h13v19h-13zM9 6h6v3.5H9zM9 13.5v.1M12 13.5v.1M15 13.5v.1M9 17.5v.1M12 17.5v.1M15 17.5v.1",
};
function icoon(naam) {
  const ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "icoon"); s.setAttribute("aria-hidden", "true");
  p.setAttribute("d", ICONEN[naam]); s.append(p);
  return s;
}

/* Tekst met **vet** en [[vakwoord]] of [[vakwoord|weergave]]. \n = nieuwe rij. Bedragen breken niet af. */
function rijk(tekst) {
  const uit = [];
  for (const deel of String(tekst).replace(/€ (?=\d)/g, "€\u00a0").split(/(\*\*(?:[^*]|\*(?!\*))+\*\*|\[\[[^\]]+\]\]|\n)/)) {
    if (deel === "\n") uit.push(h("br"));
    else if (deel.startsWith("**")) uit.push(h("strong", {}, rijk(deel.slice(2, -2))));
    else if (deel.startsWith("[[")) {
      const [woord, toon] = deel.slice(2, -2).split("|");
      uit.push(vakwoord(woord, toon || woord));
    } else if (deel) uit.push(deel);
  }
  return uit;
}
function vakwoord(woord, toon) {
  const [betekenis, voorbeeld] = Inhoud.woorden[woord.toLowerCase()];
  const uitleg = h("span", { class: "woorduitleg", hidden: true }, h("strong", {}, woord), ": ", betekenis, ".", voorbeeld && [" Bijvoorbeeld: ", rijk(voorbeeld), "."]);
  const knop = h("button", { type: "button", class: "vakwoord", "aria-expanded": "false", onclick: () => zet(uitleg.hidden) }, toon);
  const zet = (open) => { uitleg.hidden = !open; knop.setAttribute("aria-expanded", String(open)); };
  knop.addEventListener("keydown", (e) => { if (e.key === "Escape") zet(false); });
  return [knop, uitleg];
}
const p = (tekst, klas) => h("p", { class: klas }, rijk(tekst));
/* Een knop. klas = "knop", "knop tweede" of "tekstknop", doe = wat er bij een klik gebeurt. */
const maakKnop = (klas, doe, ...inhoud) => h("button", { type: "button", class: klas, onclick: doe }, ...inhoud);
const lijst = (items, soort = "ul") => h(soort, {}, items.map((i) => h("li", {}, typeof i === "string" ? rijk(i) : i)));

/* Een kader met tekst. Krijgt een knop om voor te lezen als er een Nederlandse stem is. */
function kaart(opties, ...inhoud) {
  const { titel, klas = "", lees = true } = opties;
  const el = h("section", { class: "kaart " + klas }, titel && h("h2", {}, rijk(titel)), ...inhoud);
  if (lees) el.prepend(leesKnop(() => el));
  return el;
}

/* ---------- Voorlezen ---------- */
const Stem = {
  stem: null,
  /* Browsers zeggen niet of een stem een vrouw is: herkennen kan enkel aan de naam. */
  VROUW: /\b(dena|ellen|colette|fenna|claire|google nederlands)\b|female|vrouw/i,
  /* Eerst een vrouwenstem (Vlaams, dan Nederlands), anders een andere Nederlandstalige stem. */
  kies(alle) {
    const code = (v) => v.lang.replace("_", "-").toLowerCase(), nl = alle.filter((v) => /^nl\b/.test(code(v)));
    const punten = (v) => (Stem.VROUW.test(v.name) ? 2 : 0) + (code(v) === "nl-be" ? 1 : 0);
    return nl.sort((a, b) => punten(b) - punten(a))[0] || null;
  },
  zoek() {
    if (!("speechSynthesis" in window)) return;
    Stem.stem = Stem.kies(speechSynthesis.getVoices());
    document.documentElement.classList.toggle("geen-stem", !Stem.stem);
  },
  /* De zin die voorgelezen wordt, krijgt een kleur. Kan de browser dat niet, dan leest hij gewoon voor. */
  kleur(bereik) { if (!window.CSS?.highlights || typeof Highlight === "undefined") return; if (bereik) CSS.highlights.set("leest", new Highlight(bereik)); else CSS.highlights.delete("leest"); },
  beurt: 0,
  stop() { Stem.beurt++; if ("speechSynthesis" in window) speechSynthesis.cancel(); Stem.kleur(null); document.querySelectorAll(".leest").forEach((k) => k.classList.remove("leest")); },
  lees(el, knop) {
    const bezig = knop.classList.contains("leest");
    Stem.stop();
    if (bezig || !Stem.stem) return;
    knop.classList.add("leest");
    const delen = Stem.zinnen(el), beurt = Stem.beurt;
    delen.forEach(({ tekst, bereik }, i) => {
      const u = new SpeechSynthesisUtterance(tekst);
      u.voice = Stem.stem; u.lang = Stem.stem.lang; u.rate = 0.95;
      u.onstart = () => { if (beurt === Stem.beurt) Stem.kleur(bereik); };
      if (i === delen.length - 1) u.onend = () => { if (beurt === Stem.beurt) { knop.classList.remove("leest"); Stem.kleur(null); } };
      speechSynthesis.speak(u);
    });
  },
  /* Knipt een stuk van het scherm in zinnen: [{ tekst om uit te spreken, bereik = waar die zin staat }]. */
  zinnen(el) {
    const stukken = [], uit = []; let ruw = "";
    const plus = (t, n) => { stukken.push({ n, van: ruw.length, tot: ruw.length + t.length }); ruw += t; };
    (function loop(n) {
      if (n.nodeType === 3) return plus(n.textContent, n);
      if (n.nodeType !== 1 || n.hidden || n.matches(".leesknop, .geenlees, textarea, select, svg, dialog")) return;
      if (n.matches("details:not([open])")) return loop(n.querySelector("summary"));
      const blok = !/^(SPAN|STRONG|EM|BUTTON|B|I)$/.test(n.tagName) || n.matches(".knop");
      if (blok) plus("\n");
      if (n.tagName === "INPUT") { if (/text/.test(n.type)) plus(` ${n.value || "puntje puntje puntje"} `); } else n.childNodes.forEach(loop);
      if (blok) plus("\n");
    })(el);
    for (const m of ruw.matchAll(/[^\n]+?(?:(?<!\b(?:excl|incl|bv))[.!?]+[”’)]?(?=\s|$)|(?=\n)|$)/g)) {
      if (!/[\p{L}\p{N}]/u.test(m[0])) continue;
      const van = m.index + m[0].search(/\S/), tot = m.index + m[0].length, raakt = stukken.filter((s) => s.n && s.van < tot && s.tot > van);
      let bereik = null;
      if (raakt.length) { const a = raakt[0], b = raakt.at(-1); bereik = document.createRange(); bereik.setStart(a.n, Math.max(0, van - a.van)); bereik.setEnd(b.n, Math.min(b.tot, tot) - b.van); }
      uit.push({ tekst: Stem.uitspraak(m[0]).trim(), bereik });
    }
    return uit;
  },
  uitspraak: (t) => t.replace(/\u00ad/g, "").replace(/[\s\u00a0]+/g, " ")
    .replace(/(−\s*)?€ ?(\d[\d.]*)(?:,(\d\d))?/g, (_, min, a, b) => (min ? "min " : "") + a.replace(/\./g, "") + " euro" + (b && b !== "00" ? " " + Number(b) : "") + (/\.$/.test(a) ? "." : ""))
    .replace(/(\d),(\d)/g, "$1 komma $2").replace(/−/g, " min ").replace(/ \* /g, " maal ").replace(/ \/ /g, " gedeeld door ").replace(/=/g, " is ").replace(/%/g, " procent")
    .replace(/excl\./g, "exclusief").replace(/incl\./g, "inclusief").replace(/(\s*[.:]\s*\.)+/g, ". ").replace(/([!?])\s*\./g, "$1"),
};
function leesKnop(doel) {
  const k = h("button", { type: "button", class: "leesknop", title: "Lees voor", "aria-label": "Lees dit stuk voor", onclick: () => Stem.lees(doel(), k) }, icoon("luid"));
  return k;
}
if ("speechSynthesis" in window) { Stem.zoek(); speechSynthesis.addEventListener?.("voiceschanged", Stem.zoek); } else document.documentElement.classList.add("geen-stem");

/* ---------- Het werk van de leerling ---------- */
const KIJK = /[?&]kijk=1/.test(location.search); // rondkijken voor de docent: niets wordt bewaard
const Werk = {
  SLEUTEL: "leerpad-btw-v3:werk",
  FORMAAT: "leerpad-btw",
  kanBewaren: true,
  s: null,
  voor240: (v) => { const [a, b] = String(v || "0.0").split(".").map(Number); return a < 2 || (a === 2 && b < 4); },
  nieuw: () => ({ formaat: Werk.FORMAAT, schema: 2, appVersie: VERSIE, datum: null, context: null, plek: null,
    klaar: {}, scherm: {}, antw: {}, oef: {}, toets: {}, check: {}, route: {}, zeker: {}, herhaal: {}, nog: {}, eerder: {}, een: {}, tijd: {} }),
  /* Neemt enkel over wat klopt. Geeft null als het geen bestand van dit leerpad is. */
  keur(ruw) {
    if (!ruw || typeof ruw !== "object" || ruw.formaat !== Werk.FORMAAT || ruw.schema !== 2) return null;
    const s = Werk.nieuw();
    if (Object.hasOwn(Inhoud.contexten, ruw.context)) s.context = ruw.context;
    for (const k of ["datum", "plek"]) if (typeof ruw[k] === "string") s[k] = ruw[k];
    const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
    const vorm = {
      klaar: (x) => x === true, scherm: Number.isInteger, eerder: Number.isInteger, tijd: (x) => Number.isInteger(x) && x >= 0, een: (x) => typeof x === "string", nog: (x) => typeof x === "string",
      route: (x) => Object.hasOwn(Inhoud.routes, x), zeker: (x) => ["zeker", "twijfel", "gok"].includes(x), herhaal: (x) => typeof x === "string",
      antw: (x) => isObj(x) && typeof x.v === "string", oef: (x) => isObj(x) && isObj(x.v) && Number.isInteger(x.n),
      toets: (x) => isObj(x) && isObj(x.v), check: (x) => isObj(x) && [0, 1, 2].includes(x.versie) && ["beurt", "klad", "juist"].every((k) => isObj(x[k])) && Object.values(x.beurt).every((b) => isObj(b) && isObj(b.v)) && Array.isArray(x.hist) && x.hist.every((r) => isObj(r) && [0, 1, 2].includes(r.versie) && Array.isArray(r.goed) && Array.isArray(r.fout)),
    };
    for (const [deel, ok] of Object.entries(vorm)) {
      if (ruw[deel] === undefined) continue;
      if (!isObj(ruw[deel])) return null;
      for (const [k, v] of Object.entries(ruw[deel])) if (k !== "__proto__" && ok(v)) s[deel][k] = v;
    }
    /* 2.0.0: bij het eigen voorbeeld in stap 1 stond "Ja" of "Nog niet". Een "Ja" wordt een vinkje. */
    for (const id of ["stap1.eigen0", "stap1.eigen1"]) {
      const oud = [0, 1, 2].map((i) => s.antw[`${id}.crit${i}`]);
      if (oud.some(Boolean) && !s.antw[id + ".vink"]) s.antw[id + ".vink"] = { v: oud.flatMap((x, i) => (x?.v === "ja" ? [String(i)] : [])).join(","), stil: true };
      for (const i of [0, 1, 2]) delete s.antw[`${id}.crit${i}`];
    }
    /* 2.0.0: stap 4a en 4b zijn nu één stap 4. Allebei klaar? Dan is stap 4 klaar. Anders begint de leerling stap 4 opnieuw. */
    if (s.klaar.stap4a && s.klaar.stap4b) { s.klaar.stap4 = true; if (s.nog.stap4a) s.nog.stap4 = "stap4"; }
    if (/^stap4[ab]$/.test(s.plek)) s.plek = "stap4";
    for (const x of ["stap4a", "stap4b"]) for (const k of ["klaar", "nog", "check", "scherm", "route"]) delete s[k][x];
    /* Voor 2.4.0 heette de consument "De klant". */
    const nieuweNaam = (v, k) => { if (v?.[k] === "De klant") v[k] = "De consument"; };
    const q6 = s.toets["quiz.6"], wie = s.check.stap4, verteld = s.antw["stap5.verteld.uitleg"];
    if (q6) { nieuweNaam(q6.v, "w"); nieuweNaam(q6.klad, "w"); if (typeof q6.t === "string") q6.t = q6.t.replace(/^De klant\b/, "De consument"); }
    if (wie) {
      nieuweNaam(wie.beurt.echt?.v, "wie"); nieuweNaam(wie.klad.echt, "wie");
      if (typeof wie.beurt.echt?.t === "string") wie.beurt.echt.t = wie.beurt.echt.t.replace("De klant", "De consument");
      /* Toen was deze vraag in elke versie dezelfde. Een antwoord dat nog niet nagekeken was, hoort in versie B en C bij de oude vraag. */
      if (wie.versie > 0 && Werk.voor240(ruw.appVersie)) delete wie.klad.echt;
    }
    if (typeof verteld?.t === "string") verteld.t = verteld.t.replace("voor de klant", "voor de consument");
    return s;
  },
  laad() {
    Werk.s = Werk.nieuw();
    if (KIJK) { Werk.s.context = "hotel"; return; }
    try { Werk.s = Werk.keur(JSON.parse(localStorage.getItem(Werk.SLEUTEL))) || Werk.s; } catch { Werk.kanBewaren = false; }
  },
  bewaar() {
    if (KIJK) return;
    Werk.s.datum = new Date().toISOString(); Werk.s.appVersie = VERSIE;
    try { localStorage.setItem(Werk.SLEUTEL, JSON.stringify(Werk.s)); Werk.kanBewaren = true; } catch { Werk.kanBewaren = false; }
    const m = document.getElementById("bewaarmelding"); if (m) m.hidden = Werk.kanBewaren;
  },
  heeftWerk: () => !!Werk.s.context || Object.keys(Werk.s.antw).length > 0,
};
/* Hoe lang de leerling ongeveer met elk onderdeel bezig is, in milliseconden. Enkel de leerkracht ziet het.
   De tijd tussen twee handelingen (muis, toets, scrollen) telt mee. Gebeurt er langer dan 5 minuten niets, dan was het een pauze en telt dat stuk niet. */
const Tijd = {
  PAUZE: 5 * 60000,
  deel: null, sinds: 0,
  tik(nu = Date.now()) {
    const duur = nu - Tijd.sinds, t = Werk.s.tijd;
    if (Tijd.deel && duur > 0 && duur <= Tijd.PAUZE) t[Tijd.deel] = (t[Tijd.deel] || 0) + duur;
    Tijd.sinds = nu;
  },
  /* Naar een ander onderdeel, of null voor een scherm dat bij geen onderdeel hoort. */
  naar(deel, nu = Date.now()) { Tijd.tik(nu); Tijd.deel = deel; },
  tekst: (ms) => (ms < 60000 ? "minder dan 1 min" : `${Math.round(ms / 60000)} min`),
};
function download(naam, tekst) {
  const a = h("a", { href: URL.createObjectURL(new Blob([tekst], { type: "application/json" })), download: naam });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ---------- Instellingen ---------- */
const Instel = {
  nu: STARTWAARDEN,
  meldingen: [],
  linkOk: (l) => { try { return /^https:\/\//i.test(l) && !!new URL(l).hostname; } catch { return false; } },
  isKrantenarchief: (l) => { try { return /(^|\.)bibliotheek\.be$/i.test(new URL(l).hostname); } catch { return false; } },
  /* Vult aan met startwaarden waar iets ontbreekt of fout is. */
  keur(ruw) {
    const uit = structuredClone(STARTWAARDEN), fout = [];
    const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
    if (!isObj(ruw)) return { uit, fout: ["Het bestand heeft niet de juiste vorm."] };
    for (const id of Object.keys(uit.artikels)) {
      const a = ruw.artikels?.[id], doel = uit.artikels[id], naam = Inhoud.contexten[id].naam;
      if (!isObj(a)) { fout.push(`${naam}: dit onderwerp ontbreekt.`); continue; }
      for (const k of ["titel", "bron", "datum", "extraZin", "label", "afloop"]) typeof a[k] === "string" ? (doel[k] = a[k]) : fout.push(`${naam}: “${k}” ontbreekt.`);
      doel.link = typeof a.link === "string" ? a.link.trim() : "";
      if (doel.link && !Instel.linkOk(doel.link)) { fout.push(`${naam}: de link moet met https:// beginnen.`); doel.link = ""; }
      /* Nieuwe velden sinds 1.3.0. Een ouder bestand heeft ze niet: dan blijft de startwaarde, zonder melding. */
      if ("luistertip" in a) typeof a.luistertip === "string" ? (doel.luistertip = a.luistertip.trim()) : fout.push(`${naam}: “luistertip” is geen tekst.`);
      if (!("luistertip" in a) && doel.link !== STARTWAARDEN.artikels[id].link) doel.luistertip = ""; // de tip hoort bij de oorspronkelijke link
      if ("kort" in a) typeof a.kort === "string" ? (doel.kort = a.kort.trim()) : fout.push(`${naam}: “kort” is geen tekst.`); // nieuw sinds 1.8.0
      doel.filmpje = a.filmpje === true;
      doel.aanmelden = a.aanmelden === true || Instel.isKrantenarchief(doel.link);
      if (isObj(a.woorden)) doel.woorden = Object.fromEntries(Object.entries(a.woorden).filter(([, v]) => typeof v === "string"));
    }
    const t = ruw.tariefwijzer;
    if (isObj(t) && isObj(t.tarieven) && ["0", "6", "12", "21"].every((k) => Array.isArray(t.tarieven[k]))) {
      if (typeof t.standVanZaken === "string") uit.tariefwijzer.standVanZaken = t.standVanZaken;
      for (const k of ["0", "6", "12", "21"]) uit.tariefwijzer.tarieven[k] = t.tarieven[k].filter((x) => typeof x === "string" && x.trim()).map((x) => x.replace(/^Nieuwsweekblad (?=\()/, "Weekblad ")); // de naam van voor 2.3.0
    } else fout.push("De tariefwijzer ontbreekt of is niet volledig.");
    return { uit, fout };
  },
  /* Oefeningen steunen op de tariefwijzer. Verdwijnt of verhuist zo'n product, dan klopt de oplossing niet meer. */
  controleerWijzer(inst) {
    const nodig = Object.values(Inhoud.contexten).flatMap((c) => c.opzoeken.map(([, t, item]) => [t, item]));
    nodig.push(...Inhoud.samen.mandjes2.map(([, t, item]) => [t, item]), ...Inhoud.samen.check2.map((x) => [x.tarief, x.wijzer]), [21, "Fiets"], [21, "Fietshelm"], [6, "Fiets of schoenen laten herstellen (werkuren)"]);
    return [...new Set(nodig.filter(([t, item]) => !inst.tariefwijzer.tarieven[t].includes(item)).map(([t, item]) => `“${item}” staat niet meer bij ${t}%, maar een oefening rekent daarop.`))];
  },
  async laad() {
    try {
      const r = await fetch("instellingen.json", { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      const { uit, fout } = Instel.keur(await r.json());
      Instel.nu = uit; Instel.meldingen = fout;
    } catch {
      Instel.nu = structuredClone(STARTWAARDEN);
      Instel.meldingen = ["Het bestand instellingen.json is niet gevonden of niet leesbaar. De app gebruikt nu de ingebouwde startwaarden."];
    }
  },
};
/* ---------- Nieuwskaart ---------- */
const nieuwTabblad = () => h("span", { class: "vh" }, " (opent in een nieuw tabblad)");
const naarBuiten = (link) => ({ href: link, target: "_blank", rel: "noopener noreferrer" });
/* Tekening met het tarief. Bij elk vlak staan woorden. Rood = btw, blauw = prijs met btw. */
function nieuwsbeeld(id) {
  const { tussen, vakken } = Inhoud.contexten[id].beeld;
  return h("div", { class: "nieuwsbeeld" }, tekening(id), h("div", { class: "tariefvakken" }, vakken.map((v, i) => [
    i > 0 && h("div", { class: "tussen", "aria-hidden": tussen === "→" ? "true" : null }, tussen),
    h("div", { class: "vak " + (v.prijs ? "" : "r") + (v.plan ? " plan" : "") }, h("span", {}, v.boven, v.plan && ":"), " ", h("strong", {}, v.prijs ? euro(v.prijs) : v.groot), v.onder && [" ", h("span", {}, v.onder)])])));
}
/* De knop naar het artikel of filmpje. Zonder geldige link vraagt de leerling het aan de expert. */
const nieuwslink = (a) => Instel.linkOk(a.link) ? h("p", {}, h("a", { class: "knop tweede", ...naarBuiten(a.link) }, a.filmpje ? "Naar het filmpje" : "Naar het artikel", nieuwTabblad())) : h("p", {}, h("strong", {}, `Vraag dit ${a.filmpje ? "filmpje" : "artikel"} aan je expert.`));
/* Titel, tekening, artikel, moeilijke woorden. Ook gebruikt voor het voorbeeld op de instellingenpagina. */
function nieuwskaart(id, a) {
  const ok = Instel.linkOk(a.link), woorden = Object.entries(a.woorden);
  return kaart({ titel: a.titel, klas: "nieuwskaart" }, nieuwsbeeld(id),
    a.kort && lijst(a.kort.split("\n").filter((r) => r.trim())),
    h("section", {}, h("h3", {}, a.filmpje ? "Meer weten? Bekijk het filmpje" : "Meer weten? Lees of beluister het volledige artikel"),
      nieuwslink(a),
      ok && a.aanmelden && h("p", { class: "mini" }, "Meld je aan met je Mijn Bibliotheek-profiel. Nog geen profiel? Maak er gratis een aan."),
      ok && a.luistertip && h("p", { class: "klein" }, a.luistertip), a.extraZin && h("p", { class: "klein" }, a.extraZin)),
    woorden.length > 0 && h("details", {}, h("summary", {}, "Moeilijke woorden in het artikel"), h("ul", {}, woorden.map(([w, u]) => h("li", {}, h("strong", {}, w), ": " + u + ".")))));
}

/* ---------- Dicteren ---------- */
/* De app luistert zelf nooit mee: ze legt enkel de dicteerfunctie van het toestel uit. */
const DICTEER = ["Klik eerst in het tekstvak. Start daarna het dicteren op je toestel:",
  "**Windows:** druk op de Windows-toets + H.",
  "**Chromebook:** druk op de zoektoets + D. Werkt dat niet? Klik rechtsonder op de tijd en ga naar Instellingen, Toegankelijkheid, Toetsenbord en tekstinvoer. Zet daar Dicteren aan.",
  "**Mac:** druk op de microfoontoets (F5). Werkt dat niet? Ga naar Systeeminstellingen, Toetsenbord. Zet daar Dicteren aan.",
  "**iPad of iPhone:** tik op de microfoon op het schermtoetsenbord."];
/* Een tekstvak met een kleine microfoon. De uitleg over dicteren staat één keer, onder Hulp. */
function tekstvak(ta) {
  return h("div", { class: "tekstvak" }, ta, h("button", { type: "button", class: "dicteer geenlees", title: "Zo dicteer je je antwoord", "aria-label": "Zo dicteer je je antwoord", onclick: () => App.dicteren() }, icoon("micro")));
}
