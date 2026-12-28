/* Kleine hulpfuncties voor het scherm, opslag van het werk en laden van de instellingen. */
"use strict";
const VERSIE = "1.3.0";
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
  juist: "M4 12.5l5 5L20 6.5", opnieuw: "M5 12a7 7 0 1 0 2.5-5.4M5 4v4.5h4.5", info: "M12 11v6M12 7v.5M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z",
  luid: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11", stop: "M7 7h10v10H7z", slot: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
};
function icoon(naam) {
  const ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "icoon"); s.setAttribute("aria-hidden", "true");
  p.setAttribute("d", ICONEN[naam]); s.append(p);
  return s;
}

/* Tekst met **vet** en [[vakwoord]] of [[vakwoord|weergave]]. Bedragen breken niet af. */
function rijk(tekst) {
  const uit = [];
  for (const deel of String(tekst).replace(/€ (?=\d)/g, "€\u00a0").split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/)) {
    if (deel.startsWith("**")) uit.push(h("strong", {}, rijk(deel.slice(2, -2))));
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
  stem: null, geluid: null,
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
  stop() { Stem.geluid?.pause(); Stem.geluid = null; if ("speechSynthesis" in window) speechSynthesis.cancel(); document.querySelectorAll(".leest").forEach((k) => k.classList.remove("leest")); },
  /* Speelt een geluidsbestand in plaats van de computerstem. */
  speel(bron, knop, mislukt) {
    const bezig = knop.classList.contains("leest");
    Stem.stop();
    if (bezig) return;
    const a = Stem.geluid = new Audio(bron);
    knop.classList.add("leest");
    a.addEventListener("ended", () => { if (Stem.geluid === a) Stem.stop(); });
    a.addEventListener("error", () => { if (Stem.geluid === a) { Stem.stop(); mislukt(); } });
    a.play().catch(() => { /* het error-event vangt dit op */ });
  },
  lees(el, knop) {
    const bezig = knop.classList.contains("leest");
    Stem.stop();
    if (bezig || !Stem.stem) return;
    knop.classList.add("leest");
    const zinnen = Stem.tekst(el).match(/[^.!?\n]+[.!?]*/g) || [];
    const delen = zinnen.map((z) => z.trim()).filter(Boolean);
    delen.forEach((z, i) => {
      const u = new SpeechSynthesisUtterance(z);
      u.voice = Stem.stem; u.lang = Stem.stem.lang; u.rate = 0.95;
      if (i === delen.length - 1) u.onend = () => knop.classList.remove("leest");
      speechSynthesis.speak(u);
    });
  },
  tekst(el) {
    const uit = [];
    (function loop(n) {
      if (n.nodeType === 3) return uit.push(n.textContent);
      if (n.nodeType !== 1 || n.hidden || n.matches(".leesknop, .geenlees, textarea, select, svg, dialog")) return;
      if (n.matches("details:not([open])")) return loop(n.querySelector("summary"));
      const blok = !/^(SPAN|STRONG|EM|BUTTON|B|I)$/.test(n.tagName) || n.matches(".knop");
      if (blok) uit.push(". ");
      if (n.tagName === "INPUT") { if (/text/.test(n.type)) uit.push(" puntje puntje puntje "); } else n.childNodes.forEach(loop);
      if (blok) uit.push(". ");
    })(el);
    return Stem.uitspraak(uit.join(""));
  },
  uitspraak: (t) => t.replace(/\u00ad/g, "").replace(/[\s\u00a0]+/g, " ")
    .replace(/(−\s*)?€ ?(\d[\d.]*)(?:,(\d\d))?/g, (_, min, a, b) => (min ? "min " : "") + a.replace(/\./g, "") + " euro" + (b && b !== "00" ? " " + Number(b) : "") + (/\.$/.test(a) ? "." : ""))
    .replace(/(\d),(\d)/g, "$1 komma $2").replace(/−/g, " min ").replace(/×/g, " maal ").replace(/÷/g, " gedeeld door ").replace(/=/g, " is ").replace(/%/g, " procent")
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
  SLEUTEL: "leerpad-btw-v2:werk",
  FORMAAT: "leerpad-btw",
  kanBewaren: true,
  s: null,
  nieuw: () => ({ formaat: Werk.FORMAAT, schema: 1, appVersie: VERSIE, datum: null, context: null, plek: null,
    klaar: {}, scherm: {}, antw: {}, oef: {}, toets: {}, check: {}, route: {}, reden: {}, zeker: {}, herhaal: {} }),
  /* Neemt enkel over wat klopt. Geeft null als het geen bestand van dit leerpad is. */
  keur(ruw) {
    if (!ruw || typeof ruw !== "object" || ruw.formaat !== Werk.FORMAAT || ruw.schema !== 1) return null;
    const s = Werk.nieuw();
    if (Object.hasOwn(Inhoud.contexten, ruw.context)) s.context = ruw.context;
    for (const k of ["datum", "plek"]) if (typeof ruw[k] === "string") s[k] = ruw[k];
    const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
    const vorm = {
      klaar: (x) => x === true, scherm: Number.isInteger, reden: (x) => typeof x === "string",
      route: (x) => Object.hasOwn(Inhoud.routes, x), zeker: (x) => ["zeker", "twijfel", "gok"].includes(x), herhaal: (x) => typeof x === "string",
      antw: (x) => isObj(x) && typeof x.v === "string", oef: (x) => isObj(x) && isObj(x.v) && Number.isInteger(x.n),
      toets: (x) => isObj(x) && isObj(x.v), check: (x) => isObj(x) && isObj(x.v) && (x.versie === 0 || x.versie === 1),
    };
    for (const [deel, ok] of Object.entries(vorm)) {
      if (ruw[deel] === undefined) continue;
      if (!isObj(ruw[deel])) return null;
      for (const [k, v] of Object.entries(ruw[deel])) if (k !== "__proto__" && ok(v)) s[deel][k] = v;
    }
    return s;
  },
  laad() {
    Werk.s = Werk.nieuw();
    if (KIJK) { Werk.s.context = "frietjes"; return; }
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
  /* Een bestand in de map van de app (geluid/frietjes.mp3) of een https-link. */
  geluidOk: (g) => Instel.linkOk(g) || (/^[\w-][\w\-./ ]*\.(mp3|m4a|ogg|wav)$/i.test(g) && !g.includes("..")),
  /* Vult aan met startwaarden waar iets ontbreekt of fout is. */
  keur(ruw) {
    const uit = structuredClone(STARTWAARDEN), fout = [];
    const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
    if (!isObj(ruw)) return { uit, fout: ["Het bestand heeft niet de juiste vorm."] };
    for (const id of Object.keys(uit.artikels)) {
      const a = ruw.artikels?.[id], doel = uit.artikels[id], naam = Inhoud.contexten[id].naam;
      if (!isObj(a)) { fout.push(`${naam}: dit onderwerp ontbreekt.`); continue; }
      for (const k of ["titel", "bron", "datum", "inEenZin", "extraZin", "label", "afloop"]) typeof a[k] === "string" ? (doel[k] = a[k]) : fout.push(`${naam}: “${k}” ontbreekt.`);
      doel.link = typeof a.link === "string" ? a.link.trim() : "";
      if (doel.link && !Instel.linkOk(doel.link)) { fout.push(`${naam}: de link moet met https:// beginnen.`); doel.link = ""; }
      /* Nieuwe velden sinds 1.3.0. Een ouder bestand heeft ze niet: dan blijft de startwaarde, zonder melding. */
      for (const k of ["korteTekst", "geluid", "luistertip"]) if (k in a) typeof a[k] === "string" ? (doel[k] = a[k].trim()) : fout.push(`${naam}: “${k}” is geen tekst.`);
      if (!("luistertip" in a) && doel.link !== STARTWAARDEN.artikels[id].link) doel.luistertip = ""; // de tip hoort bij de oorspronkelijke link
      if (doel.geluid && !Instel.geluidOk(doel.geluid)) { fout.push(`${naam}: het geluidsbestand klopt niet.`); doel.geluid = ""; }
      doel.filmpje = a.filmpje === true;
      doel.aanmelden = a.aanmelden === true || Instel.isKrantenarchief(doel.link);
      if (isObj(a.woorden)) doel.woorden = Object.fromEntries(Object.entries(a.woorden).filter(([, v]) => typeof v === "string"));
    }
    const t = ruw.tariefwijzer;
    if (isObj(t) && isObj(t.tarieven) && ["0", "6", "12", "21"].every((k) => Array.isArray(t.tarieven[k]))) {
      if (typeof t.standVanZaken === "string") uit.tariefwijzer.standVanZaken = t.standVanZaken;
      for (const k of ["0", "6", "12", "21"]) uit.tariefwijzer.tarieven[k] = t.tarieven[k].filter((x) => typeof x === "string" && x.trim());
    } else fout.push("De tariefwijzer ontbreekt of is niet volledig.");
    if (isObj(ruw.unizoOpdracht)) {
      uit.unizoOpdracht.tonen = ruw.unizoOpdracht.tonen === true;
      uit.unizoOpdracht.link = Instel.linkOk(ruw.unizoOpdracht.link) ? ruw.unizoOpdracht.link : "";
    }
    if (isObj(ruw.terzake)) uit.terzake.link = Instel.linkOk(ruw.terzake.link) ? ruw.terzake.link : "";
    return { uit, fout };
  },
  /* Oefeningen steunen op de tariefwijzer. Verdwijnt of verhuist zo'n product, dan klopt de oplossing niet meer. */
  controleerWijzer(inst) {
    const nodig = Object.values(Inhoud.contexten).flatMap((c) => c.opzoeken.map(([, t, item]) => [t, item]));
    nodig.push([21, "Fiets"], [6, "Fiets of schoenen laten herstellen (werkuren)"]);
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
/* Tekst uit de instellingen: zonder opmaak, een nieuwe regel is een nieuwe alinea. */
const gewoneTekst = (t) => t.split(/\n+/).filter((r) => r.trim()).map((r) => h("p", {}, r.replace(/€ (?=\d)/g, "€\u00a0")));
/* Tekening met het tarief. Bij elk vlak staan woorden. Rood = btw, blauw = prijs met btw. */
function nieuwsbeeld(id) {
  const { tussen, vakken } = Inhoud.contexten[id].beeld;
  return h("div", { class: "nieuwsbeeld" }, tekening(id), h("div", { class: "tariefvakken" }, vakken.map((v, i) => [
    i > 0 && h("div", { class: "tussen", "aria-hidden": tussen === "→" ? "true" : null }, tussen),
    h("div", { class: "vak " + (v.prijs ? "" : "r") + (v.plan ? " plan" : "") }, h("span", {}, v.boven, v.plan && ":"), " ", h("strong", {}, v.prijs ? euro(v.prijs) : v.groot), v.onder && [" ", h("span", {}, v.onder)])])));
}
function beluister(a, tekst) {
  const melding = h("p", { class: "melding", role: "status" }); let geluid = Instel.geluidOk(a.geluid);
  if (!geluid && !a.korteTekst.trim()) return null;
  const lees = () => Stem.lees(tekst, knop);
  const mislukt = () => { geluid = false; if (Stem.stem && a.korteTekst.trim()) lees(); else melding.textContent = "Het geluid werkt nu niet. Lees de korte tekst."; };
  const knop = h("button", { type: "button", class: "knop tweede beluister", onclick: () => { if (geluid) Stem.speel(a.geluid, knop, mislukt); else lees(); } }, icoon("luid"), h("span", { class: "uit" }, " Beluister de korte tekst"), h("span", { class: "aan" }, " Stop"));
  return h("section", { class: "geenlees" + (geluid ? "" : " stemnodig") }, h("h3", {}, "Beluister"), knop, melding);
}
/* Dezelfde info in meerdere vormen, onder elkaar. Ook gebruikt voor het voorbeeld op de instellingenpagina. */
function nieuwskaart(id, a) {
  const ok = Instel.linkOk(a.link), soort = a.filmpje ? "filmpje" : "artikel", tekst = h("div", {}, gewoneTekst(a.korteTekst)), woorden = Object.entries(a.woorden);
  return kaart({ titel: a.titel, klas: "nieuwskaart" }, nieuwsbeeld(id),
    a.inEenZin && h("section", {}, h("h3", {}, "In één zin"), h("p", {}, a.inEenZin)),
    a.korteTekst.trim() && h("section", {}, h("h3", {}, "Lees kort"), tekst),
    beluister(a, tekst),
    h("section", {}, h("h3", {}, a.filmpje ? "Filmpje" : "Volledig artikel"),
      ok ? h("p", {}, h("a", { class: "knop tweede", ...naarBuiten(a.link) }, a.filmpje ? "Bekijk het filmpje" : "Lees het artikel", nieuwTabblad())) : h("p", {}, h("strong", {}, `Vraag dit ${soort} aan je leerkracht.`)),
      ok && a.aanmelden && h("p", { class: "mini" }, "Meld je aan met je Mijn Bibliotheek-profiel. Nog geen profiel? Maak er gratis een aan."),
      ok && a.luistertip && h("p", { class: "klein" }, a.luistertip), a.extraZin && h("p", { class: "klein" }, a.extraZin)),
    woorden.length > 0 && h("details", {}, h("summary", {}, "Moeilijke woorden"), h("dl", { class: "woorden" }, woorden.map(([w, u]) => h("div", {}, h("dt", {}, w), h("dd", {}, u + "."))))));
}
