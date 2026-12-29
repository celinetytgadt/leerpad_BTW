/* De schermen van het leerpad. Elk onderdeel heeft een lijst schermen: { id, titel, maak, klaar, zonderHulp }. */
"use strict";
const C = () => Inhoud.contexten[S().context || "hotel"];
const A = () => Instel.nu.artikels[S().context || "hotel"];
const G = Inhoud.samen;
const R = (id) => S().route[id] || "samen";
const { btw: btwVan, incl: inclVan, excl: exclVan } = Reken;
const altijd = () => true;

/* ---------- Fabriekjes voor rekenoefeningen ---------- */
const mk = {
  waarde: (id, x, meer) => ({ id, plan: 1, vraag: x.vraag, velden: [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: x.verkoop - x.aankoop, fout: (w) => Reken.fouten.waarde(w, x) }],
    oplossing: [`Verkoopprijs: ${euro(x.verkoop)}`, `Aankoopprijs: ${euro(x.aankoop)}`, `Toegevoegde waarde: ${euro(x.verkoop)} − ${euro(x.aankoop)} = **${euro(x.verkoop - x.aankoop)}**`], ...meer }),
  /* Btw berekenen en terugrekenen hebben altijd dezelfde drie rijen, volgens de formules uit de uitleg.
     gegeven = hoeveel rijen al ingevuld zijn (de berekening van de andere rijen staat er dan ook), tot = hoeveel rijen er zijn. */
  rijen: (velden, oplossing, hulp, { gegeven = 0, tot = 3 }) => ({ velden: velden.slice(gegeven, tot), oplossing: oplossing.slice(0, tot), opmaak: (e) => schema(oplossing.slice(0, tot), velden.map((f) => e[f.k]), gegeven ? hulp : []) }),
  btw(id, prijs, t, meer = {}, vorm = {}) {
    const x = { prijs, tarief: t, wat: meer.wat }, b = btwVan(prijs, t), som = `${euro(prijs)} × ${t} ÷ 100 =`;
    return { id, plan: 2, ...mk.rijen([
      { k: "h", label: "Prijs excl. btw", kort: true, antw: prijs, fout: () => Inhoud.plannen[2].stappen[0] },
      { k: "btw", label: "Btw-bedrag", kort: true, antw: b, fout: (w) => w === t * 100 ? Reken.fouten.totaal(prijs + t * 100, x) : null },
      { k: "incl", label: "Prijs incl. btw", kort: true, antw: prijs + b, fout: (w) => Reken.fouten.totaal(w, x) }],
      [`Prijs excl. btw = ${euro(prijs)}`, `Btw-bedrag = ${som} **${euro(b)}**`, `Prijs incl. btw = ${euro(prijs)} + ${euro(b)} = **${euro(prijs + b)}**`],
      ["", som, `${euro(prijs)} + btw-bedrag =`], vorm), ...meer };
  },
  terug(id, totaal, t, meer = {}, vorm = {}) {
    const e = exclVan(totaal, t), x = { totaal, tarief: t }, som = `${euro(totaal)} ÷ ${100 + t} × 100 =`;
    return { id, plan: 3, ...mk.rijen([
      { k: "h", label: "Prijs incl. btw", kort: true, antw: totaal, fout: () => Inhoud.plannen[3].stappen[0] },
      { k: "excl", label: "Prijs excl. btw", kort: true, antw: e, fout: (w) => Reken.fouten.terug(w, x) },
      { k: "btw", label: "Btw-bedrag", kort: true, antw: totaal - e, fout: (w) => Reken.fouten.terugbtw(w, x) }],
      [`Prijs incl. btw = ${euro(totaal)}`, `Prijs excl. btw = ${som} **${euro(e)}**`, `Btw-bedrag = ${euro(totaal)} − ${euro(e)} = **${euro(totaal - e)}**`],
      ["", som, `${euro(totaal)} − prijs excl. btw =`], vorm), ...meer };
  },
  factuur(id, f, meer) {
    const b = btwVan(f.excl, f.tarief), t = f.excl + b;
    return { id, plan: 4, vraag: `Een factuur van ${f.verkoper.toLowerCase()} aan ${f.koper.toLowerCase()}. Vul het btw-bedrag en het totaal in.`, velden: mk.factuurvelden(f), opmaak: (e) => factuur(f, { cel: (k) => e[k] }),
      oplossing: [`Maatstaf van heffing: ${euro(f.excl)}`, `Btw: ${f.tarief}% van ${euro(f.excl)} = **${euro(b)}**`, `Totaal: ${euro(f.excl)} + ${euro(b)} = **${euro(t)}**`], ...meer };
  },
  factuurvelden: (f) => [
    { k: "btw", label: "Btw-bedrag", kort: true, antw: btwVan(f.excl, f.tarief), fout: (w) => Reken.fouten.btwbedrag(w, f) },
    { k: "incl", label: "Totaal incl. btw", kort: true, antw: inclVan(f.excl, f.tarief), fout: (w) => Reken.fouten.totaal(w, { prijs: f.excl, tarief: f.tarief }) }],
  begrippen: (f, begrippen = ["maatstaf", "incl", "excl", "btw"]) => ({ k: "plaats", soort: "plaats", begrippen, factuur: f, fout: (v) => v.maatstaf === "incl" ? `Op welk bedrag heb je de ${f.tarief}% berekend?` : null }),
  door: (id, x, meer) => ({ id, plan: 5, vraag: x.vraag, velden: [{ k: "d", label: "Door te storten btw", kleur: "rood", antw: x.ontvangen - x.betaald, fout: (w) => Reken.fouten.doorstorten(w, x) }],
    oplossing: [`Ontvangen btw: ${euro(x.ontvangen)}`, `Betaalde btw: ${euro(x.betaald)}`, `Door te storten: ${euro(x.ontvangen)} − ${euro(x.betaald)} = **${euro(x.ontvangen - x.betaald)}**`], ...meer }),
};
const uitgewerkt = (vraag, inhoud) => kaart({ titel: "Uitgewerkt voorbeeld", klas: "uitleg" }, p(vraag), inhoud);
const zinPrijs = (cent) => `${C().wat2} ${euro(cent)} excl. ${C().tarief}% btw.\nBereken de btw en de prijs incl. btw.`;
const zinTerug = (cent) => `${C().wat2} ${euro(cent)} incl. ${C().tarief}% btw.\nBereken de prijs excl. btw en het btw-bedrag.`;
const productNaam = () => S().context || "hotel";
/* e = de invulvelden. Zonder e staat alles ingevuld. */
const terugTabel = (e) => h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, ["Tarief", "Prijs incl. btw", e ? "Prijs excl. btw" : "Prijs excl. btw = prijs incl. btw ÷ (100 + btw-tarief) × 100"].map((t) => h("th", {}, t)))),
  h("tbody", {}, Object.entries(G.tabel3).map(([t, prijs]) => h("tr", {}, h("th", { scope: "row" }, t + "%"), h("td", {}, euro(prijs)), h("td", {}, e ? h("span", { class: "bewerking" }, euro(prijs), e["d" + t], " × 100 = ", e["x" + t]) : rijk(`${euro(prijs)} ÷ ${100 + Number(t)} × 100 = **${euro(exclVan(prijs, Number(t)))}**`)))))));

/* Eerst zelf een bedrag voorspellen, daarna pas kijken. Geen juist of fout. */
function raad({ id, q, velden, knop = "Bewaar mijn voorspelling", na }) {
  const el = h("div", {}), teken = (focus) => {
    const a = S().antw[id], uit = h("div", {});
    if (a?.gezien) { const w = a.v.split(" / "); leeg(el, p(q), gegeven({ velden }, Object.fromEntries(velden.map((f, i) => [f.k, w[i]])), a.t), na && h("div", { class: "feedback" }, p(na))); if (focus) { el.tabIndex = -1; el.focus(); } return; }
    const v = {};
    leeg(el, p(q), poging({ velden, v, knop, op: () => { S().antw[id] = { v: velden.map((f) => v[f.k]).join(" / "), q: plat(q), gezien: true, t: velden.map((f) => Veld.tekst(f, v[f.k])).join(" · ") }; teken(true); meld(el); } }), uit);
  };
  teken();
  return el;
}
const raadKlaar = (id) => () => !!S().antw[id]?.gezien;
const raadStuk = (o) => ({ maak: () => raad(o), klaar: raadKlaar(o.id) });
const openStuk = (o) => ({ maak: () => kaart({}, open(o)), klaar: openKlaar(o.id, !!o.model) });

/* Schermen die in de stappen gelijk zijn. Elk scherm heeft een soort (Denk, Lees, Oefen of Test), en zegt wat je nu doet (nu) en wanneer het klaar is (als). */
const stapNaam = (n) => deel("stap" + n)?.nr || n;
const denkScherm = (id, o, titel = "Wat denk jij?") => ({ id: "denk", soort: "Denk", titel, nu: "Kies wat jij denkt", als: "Klaar als je iets hebt gekozen. Fout kan niet.", klaar: () => !!S().antw[id]?.v, maak: () => denkvraag({ id, ...(typeof o === "function" ? o() : o) }) });
const schermStart = (nr, vraag, velden, oplossing, vorige, goed) => ({ id: "route", soort: "Test", titel: "Startvraag", nu: "Los één vraag op", als: "Klaar als je op de startknop klikt. Zo krijg je oefeningen die bij je passen.", klaar: routeKlaar("stap" + nr),
  maak: () => achtereen({ maak: () => kaart({ titel: "Startvraag" }, startvraag("stap" + nr, { vraag, velden, oplossing, goed })), klaar: startKlaar("stap" + nr) }, () => routekeuze("stap" + nr, vorige && "stap" + vorige)) });
/* Eén oefening tegelijk. Een stuk zonder klaar is een voorbeeld: dat lees je, en daarna klik je verder. */
const alsStap = (s) => (typeof s === "function" ? { maak: s, klaar: altijd } : { klaar: altijd, ...s });
const schermOefenen = (nr, stukken) => ({ id: "oefenen", soort: "Oefen", titel: "Jouw oefeningen", nu: "Maak de oefeningen, één voor één", als: "Klaar als alle oefeningen af zijn.", klaar: () => stukken().map(alsStap).every((s) => s.klaar()),
  maak: () => [routewissel("stap" + nr), stapper(`stap${nr}.oefenen.${R("stap" + nr)}`, stukken().map(alsStap), "Oefening")] });
const schermCheck = (nr, versies) => ({ id: "check", soort: "Test", titel: KEN, nu: "Toon dat je het kan", als: "Klaar als je antwoord juist is. Je krijgt meer dan één kans.", zonderHulp: true, klaar: () => !!S().klaar["stap" + nr], maak: (snel) => stapcheck(nr, versies, snel) });

/* ---------- Uitgewerkte voorbeelden ---------- */
const voorbeelden = {
  1: () => uitgewerkt(`Een bakker koopt ingrediënten voor ${euro(G.bakker1.aankoop)} en verkoopt taarten voor ${euro(G.bakker1.verkoop)}.`, lijst(mk.waarde("", G.bakker1).oplossing, "ol")),
  2: () => { const prijs = C().stap2.voorbeeld; return h("div", {}, uitgewerkt(`${C().wat2} ${euro(prijs)} excl. ${C().tarief}% btw.`, schema(mk.btw("", prijs, C().tarief).oplossing)), kaart({}, strook(prijs, C().tarief))); },
  3: () => uitgewerkt("Een product kost € 121 incl. 21% btw.", schema(mk.terug("", 12100, 21, {}, { tot: 2 }).oplossing)),
};

/* ---------- Bedrijfskolom: de tabel stap voor stap ---------- */
/* Eén vraag tegelijk. De volgende komt pas als deze klaar is en de leerling zelf verder klikt. */
function stapper(sleutel, stappen, woord = "Vraag") {
  if (KIJK) return h("div", {}, stappen.map((s, i) => kaart({ titel: `${woord} ${i + 1} van ${stappen.length}` }, s.maak())));
  const el = h("div", { class: "kaart" }), eerste = stappen.findIndex((s) => !s.klaar()), klein = woord.toLowerCase();
  let n = Math.min(S().scherm[sleutel] || 0, eerste < 0 ? stappen.length - 1 : eerste);
  const ga = (d) => { n += d; S().scherm[sleutel] = n; teken(); el.querySelector("h2").focus(); meld(el); };
  const vorige = h("button", { type: "button", class: "knop tweede", onclick: () => ga(-1) }, `Vorige ${klein}`), volgende = h("button", { type: "button", class: "knop", onclick: () => ga(1) }, `Volgende ${klein}`);
  /* data-bezig: er komen nog vragen. Zolang verbergt het scherm zijn eigen knop "Volgende". */
  const knoppen = () => { vorige.hidden = n === 0; volgende.hidden = n === stappen.length - 1 || !stappen[n].klaar(); el.toggleAttribute("data-bezig", n < stappen.length - 1); };
  const teken = () => { leeg(el, leesKnop(() => el), h("h2", { tabindex: "-1" }, stappen.length > 1 ? `${woord} ${n + 1} van ${stappen.length}` : woord), stappen[n].maak(), h("div", { class: "knoppen wissel" }, vorige, volgende)); knoppen(); };
  el.addEventListener("voortgang", knoppen);
  teken();
  return el;
}
const stapperKlaar = (stappen) => stappen.every((s) => s.klaar());
/* Een klikvraag met een juist antwoord. boven = wat erboven staat, onder = wat na het juiste antwoord verschijnt. */
const keuzeStap = ({ boven, onder, ...o }) => ({ klaar: () => S().antw[o.id]?.v === o.juist, maak: () => {
  const na = h("div", {}), k = keuze({ onder: true, ...o }), toon = () => { if (onder && !na.firstChild && (KIJK || S().antw[o.id]?.v === o.juist)) na.append(...[onder()].flat()); };
  k.addEventListener("voortgang", toon); toon();
  return h("div", {}, boven?.(), k, na);
} });
/* Een vraag van de stapper. Na de uitgewerkte oplossing staat er bij wie je hulp kunt vragen.
   hulp: hulpvragen, na een fout of als de leerling er zelf om vraagt. */
const vraagStap = (o, hulp) => ({ klaar: () => oefAf(o.id), maak: () => {
  const onder = h("div", {}), el = h("div", {}, oefening(o), onder), k = o.id + ".hulp"; let staat = null;
  const kijk = () => {
    const s = S().oef[o.id], af = !!s?.s, open = !!hulp && !!(KIJK || S().scherm[k] || s?.n > 1 || (s?.n === 1 && !af)), nu = `${open} ${s?.s}`;
    if (nu === staat) return; staat = nu;
    leeg(onder, open ? h("div", { class: "hulpvraag" }, oefening(hulp)) : hulp && !af && h("div", { class: "knoppen" }, h("button", { type: "button", class: "knop tweede", onclick: () => { S().scherm[k] = 1; Werk.bewaar(); kijk(); onder.querySelector("input")?.focus(); } }, "Toon de hulpvragen")),
      s?.s === "getoond" && p("Begrijp je niet waar je fout zit? Spreek dan de expert aan. Je mag ook verder werken ondertussen.")); };
  el.addEventListener("voortgang", kijk); kijk();
  return el;
} });
/* Een open vraag in de stapper, met de tabel erboven. */
const openStap = (boven, o) => ({ klaar: o.optioneel ? altijd : openKlaar(o.id, !!o.model), maak: () => h("div", {}, boven(), open({ rijen: 2, ...o })) });

const KETENDEEL = {
  aankoop: ["aExcl", "aBtw", "aIncl"], verkoop: ["vExcl", "vBtw", "vIncl"], waarde: ["waarde"], door: ["door"],
};
/* De invulvelden voor een deel van de tabel, vanaf een bepaalde schakel. */
function ketenVelden(kol, deel, vanaf = 0) {
  return KETENDEEL[deel].flatMap((k) => kol.flatMap((s, i) => {
    if (i < vanaf || s[k] === undefined) return [];
    const koop = deel === "aankoop", x = { prijs: koop ? s.aExcl : s.vExcl, tarief: koop ? s.aTarief : s.tarief };
    const fout = { Btw: (w) => Reken.fouten.btwbedrag(w, x), Incl: (w) => Reken.fouten.totaal(w, x), aarde: (w) => i ? Reken.fouten.waarde(w, { verkoop: s.vExcl, aankoop: s.aExcl, was: "was de aankoop" }) : null, oor: (w) => Reken.fouten.doorstorten(w, { ontvangen: s.vBtw, betaald: s.aBtw, wie: "deze onderneming" }) }[k.slice(1)];
    return [{ k: k + i, label: `${plat(KETENRIJEN.find((r) => r[0] === k)[2])}, ${plat(s.naam).toLowerCase()}`, kort: true, antw: s[k], fout: !s.totaal && (x.tarief || !koop) ? fout : s.totaal ? () => "Tel de bedragen van deze rij op. Klopt je totaal?" : null }];
  }));
}
const ketenSom = (kol, deel, vanaf = 0) => kol.slice(vanaf).filter((s) => s[KETENDEEL[deel][0]] !== undefined).map((s) => {
  const bedrag = (e, b, t, tarief) => `${euro(e)} excl. btw. Btw-bedrag: ${euro(e)} × ${tarief} ÷ 100 = **${euro(b)}**. Incl. btw: ${euro(e)} + ${euro(b)} = **${euro(t)}**`;
  if (s.totaal) return `Totaal: ${kol.slice(0, 3).map((x) => euro(x[deel])).join(" + ")} = **${euro(s[deel])}**`;
  return `${s.naam}: ` + (deel === "aankoop" ? (s.aExcl ? bedrag(s.aExcl, s.aBtw, s.aIncl, s.aTarief) : "koopt niets aan, dus overal **€ 0**") : deel === "verkoop" ? bedrag(s.vExcl, s.vBtw, s.vIncl, s.tarief)
    : deel === "waarde" ? `${euro(s.vExcl)} − ${euro(s.aExcl)} = **${euro(s.waarde)}**` : `${euro(s.vBtw)} − ${euro(s.aBtw)} = **${euro(s.door)}**`);
});

/* Stap 5a: het pad van een skateboard. Eén schakel tegelijk: de houthakker staat er al, de fabrikant is voorgedaan, de leerling doet de winkel en zichzelf. */
function skateStappen() {
  const sk = Inhoud.skateboard, { rijen: [hout, f, w], door } = Reken.keten(sk), id = (x) => "stap5.pad." + x, som = (e) => `${euro(e)} × 21 ÷ 100 =`;
  const houthakker = ["Houthakker", "klaar", ["koopt niets", `**${euro(0)}** btw`]], fabrikant = ["Fabrikant", "klaar", [`koopt hout voor ${euro(f.aExcl)}`, `${som(f.aExcl)} **${euro(f.aBtw)}** btw`]];
  const bedrag = (x, k, naam) => h("div", { class: "tweeregel" }, naam, x[k]);
  return [
    vraagStap({ id: id("koop"), plan: 2, titel: `De winkel koopt het skateboard voor ${euro(w.aExcl)}. Hoeveel btw betaalt de winkel?`, vraag: "De houthakker en de fabrikant zijn al ingevuld. Kijk hoe het bij de fabrikant gaat en doe hetzelfde.", goed: "Je nam 21% van wat de winkel betaalt.",
      velden: [{ k: "b", label: "Btw die de winkel betaalt", kort: true, antw: w.aBtw, fout: (x) => Reken.fouten.btwbedrag(x, { tarief: 21 }) }], oplossing: [`${som(w.aExcl)} **${euro(w.aBtw)}**`],
      opmaak: (e) => schakelvakken([houthakker, fabrikant, ["Winkel", "nu", [`koopt het skateboard voor ${euro(w.aExcl)}`, som(w.aExcl), e.b]], ["Jij", "straks", "straks"]]) }),
    vraagStap({ id: id("jij"), plan: 2, titel: `Jij koopt het skateboard voor ${euro(w.vExcl)} excl. btw. Hoeveel betaal jij?`, vraag: "Vul de btw in, en daarna wat je in totaal betaalt.",
      velden: [{ k: "b", label: "Btw die jij betaalt", kort: true, antw: w.vBtw }, { k: "t", label: "Totaal dat jij betaalt", kort: true, antw: w.vIncl, fout: (x) => Reken.fouten.totaal(x, { prijs: w.vExcl, tarief: 21 }) }], oplossing: [`Btw: ${som(w.vExcl)} **${euro(w.vBtw)}**`, `Totaal: ${euro(w.vExcl)} + ${euro(w.vBtw)} = **${euro(w.vIncl)}**`],
      opmaak: (e) => schakelvakken([houthakker, fabrikant, ["Winkel", "klaar", [`koopt voor ${euro(w.aExcl)}`, `**${euro(w.aBtw)}** btw`]], ["Jij", "nu", [`koopt voor ${euro(w.vExcl)}`, som(w.vExcl), bedrag(e, "b", "btw"), bedrag(e, "t", "totaal")]]]) }),
    { klaar: altijd, maak: () => h("div", {}, h("h3", {}, `De fabrikant verkoopt het skateboard. Er komt ${euro(f.vIncl)} binnen.`), p("Dat geld ligt in twee vakken. Het rechtse vak is niet van de fabrikant."),
      tweeVakken("de fabrikant", "+ " + euro(f.vExcl), "+ " + euro(f.vBtw), `Hiervan gaat de ${euro(f.aBtw)} af die de fabrikant zelf al betaalde.`),
      p(`De fabrikant stort dus door aan de overheid: ${euro(f.vBtw)} − ${euro(f.aBtw)} = **${euro(f.door)}**.\nDe houthakker kocht niets, en stort de volledige **${euro(hout.door)}** door.`), btwReis(sk, 4)) },
    vraagStap({ id: id("winkel"), plan: 5, titel: `De winkel verkoopt het skateboard aan jou. Er komt ${euro(w.vIncl)} binnen.`, vraag: "Verdeel het geld over de twee vakken. Hoeveel btw stort de winkel door?", algemeen: "Kijk terug naar de fabrikant. Welke btw ging daar van af?",
      velden: [{ k: "ont", label: "Btw die de winkel ontvangt", kort: true, antw: w.vBtw }, { k: "bet", label: "Btw die de winkel zelf al betaalde", kort: true, antw: w.aBtw }, { k: "door", label: "Btw die de winkel doorstort", kort: true, antw: w.door, fout: (x) => Reken.fouten.doorstorten(x, { ontvangen: w.vBtw, betaald: w.aBtw, wie: "de winkel" }) }],
      oplossing: [`Ontvangen van jou: **${euro(w.vBtw)}**`, `Zelf al betaald aan de fabrikant: **${euro(w.aBtw)}**`, `Doorstorten: ${euro(w.vBtw)} − ${euro(w.aBtw)} = **${euro(w.door)}**`],
      opmaak: (e) => h("div", { class: "tweevak" }, h("div", { class: "vak g" }, h("span", {}, "Van de winkel"), h("strong", { class: "groot" }, "+ " + euro(w.vExcl))),
        h("div", { class: "vak r" }, h("span", {}, "Btw: voor de overheid"), bedrag(e, "ont", "ontvangen"), bedrag(e, "bet", "− zelf al betaald"), bedrag(e, "door", "= doorstorten"))) }),
    keuzeStap({ id: id("terug"), q: `En jij? Krijg jij de ${euro(w.vBtw)} btw terug?`, opties: [["ja", "Ja, alles"], ["deel", "Ja, een deel"], ["nee", "Nee, niets"]], juist: "nee", goed: `Jij betaalt de btw gewoon mee in de prijs. Je verkoopt het skateboard niet door, dus je krijgt niets terug.`, fout: "Een onderneming trekt de btw af die ze zelf betaalde. Ben jij een onderneming?" }),
    vraagStap({ id: id("totaal"), plan: 5, titel: "Hoeveel btw krijgt de overheid in totaal?", algemeen: "Tel op wat de drie ondernemingen doorstorten.", goed: "Je telde alle stukjes btw samen.", velden: [{ k: "t", label: "Totaal voor de overheid", kleur: "rood", antw: door }], oplossing: [`${euro(hout.door)} + ${euro(f.door)} + ${euro(w.door)} = **${euro(door)}**`],
      opmaak: (e) => h("div", {}, schakelvakken([hout, f, w].map((r, i) => [plat(sk[i].naam), "klaar", ["stort door", `**${euro(r.door)}**`]])), h("div", { class: "velden" }, e.t)) }),
    keuzeStap({ id: id("zelfde"), q: `De overheid krijgt ${euro(door)}. Waar zie je dat bedrag nog?`, opties: [["jij", "Het is de btw die jij betaalde aan de winkel"], ["winkel", "Het is wat de winkel verdient"], ["prijs", "Het is de prijs zonder btw"]], juist: "jij", goed: "De overheid krijgt de volledige btw die jij betaalde, in stukjes, via de drie ondernemingen.", fout: "Kijk terug naar wat jij betaalde.",
      onder: () => [btwReis(sk), h("details", { "data-mag": "" }, h("summary", {}, "Toon alles in één tabel"), ketenTabel("Skateboard", sk))] }),
  ];
}
const skateScherm = () => { const x = Inhoud.skateverhaal; return [kaart({ titel: "Het pad van een skateboard", klas: "uitleg" }, p(x.intro), lijst(x.schakels), p(x.tarief)), stapper("stap5.pad", skateStappen())]; };

/* Dezelfde tabel voor een context. De route bepaalt hoeveel schakels al ingevuld zijn. extra = de tweede oefening, zonder de vragen erachter. */
function ketenStappen(route, ctx = productNaam(), extra = false) {
  const c = Inhoud.contexten[ctx], keten = c.keten, kol = ketenKolommen(keten), vanaf = { samen: 2, duwtje: 1, kracht: 0 }[route], id = (x) => `stap5b.${ctx}.${x}.${route}`;
  const tabel = (e, delen) => ketenTabel(c.ketenTitel, keten, { delen, cel: (k, i) => e?.[k + i] });
  const maak = (deel, delen, meer) => vraagStap({ id: id(deel), velden: ketenVelden(kol, deel, vanaf), oplossing: ketenSom(kol, deel, vanaf), boven: (e) => tabel(e, delen), ...meer });
  const tip = "Btw-bedrag = prijs excl. btw × btw-tarief ÷ 100", hints = route === "duwtje" ? ["Wat de ene schakel betaalt, ontvangt de vorige schakel."] : null, voorspeld = S().antw[`stap5b.voorspel.${ctx}`]?.v;
  return [
    maak("aankoop", ["aankoop"], { plan: 2, titel: "Hoeveel betalen ze bij aankoop?", vraag: "Vul de lege vakken aan. Het tarief staat bij elk btw-bedrag.\n**Let op:** het tarief hangt af van wat er verkocht wordt. Daarom kan het bij aankoop en verkoop verschillen.", algemeen: "Van wie koopt deze schakel, en voor hoeveel?", tip, hints }),
    maak("verkoop", ["verkoop", "aankoop"], { plan: 2, titel: "Hoeveel ontvangen ze bij verkoop?", vraag: "Vul de lege vakken aan. Het tarief staat bij elk btw-bedrag.", algemeen: "Kijk bij de volgende schakel. Wat betaalt die bij de aankoop?", tip, hints }),
    maak("waarde", ["verkoop", "aankoop", "resultaat"], { id: id("resultaat2"), plan: 5, plannen: [1, 5], titel: "Toegevoegde waarde en btw naar de overheid", vraag: "Vul de onderste twee rijen aan. Bereken ook de totalen.", tip: "Toegevoegde waarde = verkoopprijs − aankoopprijs\nBtw naar overheid = ontvangen btw − betaalde btw",
      velden: [...ketenVelden(kol, "waarde", vanaf), ...ketenVelden(kol, "door", vanaf)], oplossing: [...ketenSom(kol, "waarde", vanaf).map((r) => "Toegevoegde waarde. " + r), ...ketenSom(kol, "door", vanaf).map((r) => "Btw naar overheid. " + r)] }),
    ...(extra ? [] : [
      route === "kracht" && openStap(() => h("div", {}, tabel(), p(`Je voorspelde hoeveel btw de overheid in totaal ontvangt: **${voorspeld ? euro(Reken.leesBedrag(voorspeld)) : "nog niets"}**.\nIn de tabel staat: **${euro(kol[4].door)}**.`)), { id: `stap5b.voorspeld.${ctx}`, q: "Klopte je voorspelling? Hoe verklaar je dat?" }),
      { klaar: altijd, maak: () => h("div", {}, btwReis(keten), h("details", { "data-mag": "" }, h("summary", {}, "Twee extra vragen (mag, moet niet)"), tabel(),
        open({ id: "stap5b.o1", q: "Kijk naar het totaal van de toegevoegde waarde. Waar zie je dat bedrag nog?", model: "Het is de verkoopprijs excl. btw aan de consument.", rijen: 2, optioneel: true }),
        open({ id: "stap5b.o2", q: "Kijk naar het totaal van de btw naar de overheid. Waar zie je dat bedrag nog?", model: "Het is de btw die de consument betaalt.", rijen: 2, optioneel: true }))) },
    ].filter(Boolean)),
  ];
}
const hoofdletter = hoofd;
const ketenVerhaal = (ctx = productNaam()) => { const { keten, ketenTitel } = Inhoud.contexten[ctx]; return kaart({ titel: ketenTitel, klas: "uitleg" }, lijst(keten.map((s, i) => `**${hoofdletter(s.wie)}** verkoopt aan ${keten[i + 1]?.wie || "jou"} voor ${euro(s.verkoop)} excl. ${s.tarief}% btw.${i ? "" : " In dit voorbeeld koopt die zelf niets aan."}`)), p("We doen alsof dit de enige aankopen zijn. In het echt koopt elke onderneming nog veel meer aan.")); };
/* Nog een oefening: de volledige tabel van het andere nieuws. Mag, moet niet. */
function ketenExtra(route) {
  const ander = Object.keys(Inhoud.contexten).find((x) => x !== productNaam()), k = "stap5b.extra." + ander, el = h("div", { "data-mag": "" });
  const teken = () => {
    const open = KIJK || S().scherm[k], moeilijk = ketenStappen(route).some((s, i) => i < 3 && !eersteKeer(`stap5b.${productNaam()}.${["aankoop", "verkoop", "resultaat2"][i]}.${route}`));
    leeg(el, open ? [ketenVerhaal(ander), stapper(`${k}.${route}`, ketenStappen(route, ander, true))]
      : kaart({ titel: "Nog een oefening?" }, p(moeilijk ? "Lukte het niet van de eerste keer? Maak dan zeker nog een bedrijfskolom." : "Wil je nog een bedrijfskolom invullen? Dat mag, maar het moet niet."), h("button", { type: "button", class: "knop tweede", onclick: () => { S().scherm[k] = 1; Werk.bewaar(); teken(); el.querySelector("input")?.focus(); } }, "Ik wil nog een oefening")));
  };
  teken();
  return el;
}

/* ---------- Kassa van de laatste schakel ---------- */
const kassaCijfers = () => { const r = Reken.keten(C().keten).laatste; return { r, rij: kassaRijen(G.kassastart.eigen, r, C().kassa.koop, C().kassa.verkoop) }; };
const kassaVerhaal = () => { const { r } = kassaCijfers(), wie = hoofdletter(C().onderneming), k = C().keten, d = C().kassa.doet; return kaart({ titel: `De kassa van ${C().onderneming}`, klas: "uitleg" }, p(`Je volgt de laatste schakel van jouw bedrijfskolom. In de kassa zit bij de start **${euro(G.kassastart.eigen)}**.`),
  lijst([`${wie} ${d[0]} voor ${euro(r.aExcl)} excl. ${k.at(-2).tarief}% btw.`, `${wie} ${d[1]} voor ${euro(r.vExcl)} excl. ${r.tarief}% btw.`, "Daarna gaat de btw naar de overheid."]), p("We doen alsof dit de enige aankoop is.")); };
function kassaStappen(route) {
  const { r, rij } = kassaCijfers(), id = (x) => `stap6.${productNaam()}.${x}`, tarief = [0, C().keten.at(-2).tarief, r.tarief], extra = rij[3].saldo - rij[0].saldo, voorspeld = S().antw[id("voorspel2")]?.v;
  const veld = (k, i) => {
    const x = rij[i], vorig = rij[i - 1].saldo, geld = x.incl ?? x.btw;
    const fout = { btw: (w) => i === 3 ? Reken.fouten.doorstorten(w, { ontvangen: r.vBtw, betaald: r.aBtw, wie: "de onderneming" }) : Reken.fouten.btwbedrag(w, { tarief: tarief[i] }), incl: (w) => Reken.fouten.totaal(w, { prijs: Math.abs(x.excl), tarief: tarief[i] }),
      saldo: (w) => w === vorig - geld ? "Gaat dit geld uit de kassa, of komt het erin?" : x.excl && w === vorig + x.excl ? "Hoeveel geld gaat er echt door de kassa: het bedrag met of zonder btw?" : null }[k];
    return { k: k + i, label: `${KASSAKOLOMMEN.find((c) => c[0] === k)[1]}, ${plat(x.naam).slice(3).toLowerCase()}`, kort: true, antw: Math.abs(x[k]), fout };
  };
  const invul = (i, meer) => { const ks = i === 3 ? ["btw", "saldo"] : { samen: ["incl", "saldo"], duwtje: ["btw", "incl", "saldo"], kracht: ["excl", "btw", "incl", "saldo"] }[route], x = rij[i], vorig = rij[i - 1].saldo;
    const saldo = `Nieuw saldo: ${euro(vorig)} ${(x.incl ?? x.btw) < 0 ? "−" : "+"} ${euro(Math.abs(x.incl ?? x.btw))} = **${euro(x.saldo)}**`, e = Math.abs(x.excl), b = Math.abs(x.btw);
    return vraagStap({ id: id(`rij${i}.${route}`), plan: 6, velden: ks.map((k) => veld(k, i)), boven: (el) => kassaTabel(rij.slice(0, i + 1), (k, n) => el[k + n]),
      oplossing: i === 3 ? [`Btw naar overheid: ${euro(r.vBtw)} − ${euro(r.aBtw)} = **${euro(b)}**`, saldo] : [`Btw-bedrag: ${euro(e)} × ${tarief[i]} ÷ 100 = **${euro(b)}**`, `Bedrag incl. btw: ${euro(e)} + ${euro(b)} = **${euro(e + b)}**`, saldo], ...meer }); };
  const tip = "Btw-bedrag = prijs excl. btw × btw-tarief ÷ 100", hint = (t) => (route === "duwtje" ? [tip, t] : null);
  return [
    invul(1, { titel: "De aankoop", vraag: `${hoofdletter(C().onderneming)} ${C().kassa.doet[0]} voor ${euro(r.aExcl)} excl. ${tarief[1]}% btw en betaalt meteen. Vul de rij aan.`, tip: route === "samen" ? null : tip, hints: hint("Het hele bedrag, incl. btw, gaat uit de kassa.") }),
    invul(2, { titel: "De verkoop", vraag: `${hoofdletter(C().onderneming)} ${C().kassa.doet[1]} voor ${euro(r.vExcl)} excl. ${tarief[2]}% btw. De klant betaalt meteen. Vul de rij aan.`, tip: route === "samen" ? null : tip, hints: hint("Het hele bedrag, incl. btw, komt in de kassa.") }),
    keuzeStap({ boven: () => h("div", {}, kassaTabel(rij.slice(0, 3)), strook(r.vExcl, r.tarief)), id: id("stop"), q: `Stop! Er zit ${euro(rij[2].saldo)} in de kassa. Is al dit geld van de onderneming?`, opties: [["ja", "Ja"], ["nee", "Nee"]], onder: () => { const m = Reken.kassa(G.kassastart.eigen, r)[2]; return tweeVakken(C().onderneming, euro(m.eigen), euro(m.potje), `Ontvangen ${euro(r.vBtw)} − zelf betaald ${euro(r.aBtw)}`); }, juist: "nee", goed: "Er zit nog btw in de kassa. Die is voor de overheid.", fout: "Kijk naar de kolom met de btw. Voor wie is dat geld?" }),
    invul(3, { titel: "De btw naar de overheid", vraag: "Hoeveel btw gaat er naar de overheid? Vul de laatste rij aan.", algemeen: "Kijk in de kolom met de btw. Hoeveel kwam er binnen, en hoeveel ging er al buiten?", tip: "Btw naar overheid = ontvangen btw − betaalde btw" }),
    vraagStap({ id: id("extra"), titel: "Vergelijk met de start", vraag: `De kassa startte met ${euro(rij[0].saldo)}. Hoeveel zit er nu extra in?`, algemeen: "Vergelijk het laatste saldo met het startbedrag.", velden: [{ k: "x", label: "Extra in de kassa", kleur: "groen", antw: extra }], oplossing: [`${euro(rij[3].saldo)} − ${euro(rij[0].saldo)} = **${euro(extra)}**`], goed: `De toegevoegde waarde uit stap 1 was ook ${euro(r.waarde)}.`, boven: () => kassaTabel(rij), opmaak: (e) => h("div", { class: "velden" }, e.x) }),
    route === "kracht" && openStap(() => h("div", {}, kassaTabel(rij), p(`Je voorspelde dat er op het einde **${voorspeld ? euro(Reken.leesBedrag(voorspeld)) : "nog niets"}** in de kassa zit. Er zit nu **${euro(rij[3].saldo)}** in.`)), { id: id("verschil"), q: "Klopte je voorspelling? Hoe verklaar je dat?" }),
  ].filter(Boolean);
}
const kassaStukken = (route) => [route === "kracht" && raadStuk({ id: `stap6.${productNaam()}.voorspel2`, q: "Voorspel eerst: hoeveel zit er op het einde in de kassa?", velden: [{ k: "e", label: "In de kassa op het einde" }], na: "Controleer het straks in de tabel." }), ...kassaStappen(route)].filter(Boolean);
const ketenStukken = (route) => [route === "kracht" && raadStuk({ id: `stap5b.voorspel.${productNaam()}`, q: "Voorspel: hoeveel btw ontvangt de overheid in totaal?", velden: [{ k: "t", label: "Totaal voor de overheid", kleur: "rood" }], na: "Controleer het straks in de tabel." }), ...ketenStappen(route)].filter(Boolean);
/* Een oefening rond één tabel: het verhaal blijft bovenaan staan. na = wat er na de laatste vraag nog mag komen. */
const schermTabel = (nr, titel, nu, verhaal, stukken, na) => ({ id: "oefenen", soort: "Oefen", titel, nu, als: "Klaar als alle vragen beantwoord zijn.", klaar: () => stapperKlaar(stukken(R("stap" + nr))),
  maak: () => { const r = R("stap" + nr), lijstje = stukken(r); return [routewissel("stap" + nr), verhaal(), achtereen({ maak: () => stapper(`stap${nr}.${productNaam()}.${r}`, lijstje), klaar: () => stapperKlaar(lijstje) }, na && (() => na(r)))]; } });

const herhaalKeuzes = { 1: [["waarde", "Toegevoegde waarde"], ["tarieven", "Tarieven"], ["btw", "Btw berekenen"]], 2: [["btw", "Btw berekenen"], ["terug", "Terugrekenen"], ["factuur", "Factuur"], ["kolom", "Bedrijfskolom"]] };
const HERHAALSTAP = { waarde: 1, tarieven: 2, btw: 2, terug: 3, factuur: 4, kolom: 5 };
/* Wat de leerling koos om te herhalen: [[sleutel, naam], ...]. Bewaard als "waarde,btw". */
const herhaalGekozen = (les) => { const g = (S().herhaal["les" + les] || "").split(","); return herhaalKeuzes[les].filter(([k]) => g.includes(k)); };
const naarStap = (nr, tekst) => [p(tekst), h("button", { type: "button", class: "knop tweede", onclick: () => App.naar("stap" + nr) }, `Naar stap ${stapNaam(nr)} in het pad`)];
/* Oefeningen onder elkaar. Vanaf drie foute pogingen verwijst de app terug naar het pad. */
function herhaalBlok(stap, oefs) {
  const slot = h("div", {}), el = h("div", {}, oefs.map((o) => kaart({}, oefening(o))), slot);
  const kijk = () => { const fout = oefs.reduce((t, { id }) => { const x = S().oef[id]; return t + (x ? x.n - (x.s === "juist" ? 1 : 0) : 0); }, 0); leeg(slot, fout >= 3 ? h("div", { class: "feedback", style: "margin-bottom:1.1rem" }, naarStap(stap, "Dit is nog lastig. Bekijk dit onderdeel nog eens in het pad.")) : ""); };
  el.addEventListener("voortgang", kijk); kijk();
  return el;
}
/* Bij een foute opfrisvraag: eerst oefenen, daarna pas terug naar het pad. */
function opfrisOefeningen(basis, k) {
  const [eerste, ...rest] = herhaalOefeningen(basis, k), nr = HERHAALSTAP[k];
  return [p("Oefen dit hieronder nog eens. Daarna mag je de vraag hierboven opnieuw proberen."), reeks(eerste, rest, null, () => naarStap(nr, "Dit is nog lastig. Bekijk dit onderdeel nog eens in het pad van les 1."))];
}
function herhaalOefeningen(basis, keuzeId) {
  const i = (n) => `${basis}.${productNaam()}.${n}`, t = C().tarief;
  return {
    waarde: () => G.extra1.map((x, n) => mk.waarde(i(n), x)),
    btw: () => C().stap2.extra.map((x, n) => mk.btw(i(n), x, t, { vraag: zinPrijs(x) })),
    terug: () => C().stap3.extra.map((x, n) => mk.terug(i(n), x, t, { vraag: zinTerug(x) })),
    factuur: () => G.extra4.map((x, n) => mk.factuur(i(n), x)),
    kolom: () => G.extra5.map((x, n) => mk.door(i(n), x)),
    tarieven: () => Object.entries(Inhoud.contexten).filter(([id]) => id !== productNaam()).map(([id, c]) => opzoekOefening(i(id + "3"), c.opzoeken)),
  }[keuzeId]();
}
function opzoekOefening(id, rijen) {
  return { id, vraag: "Leg elk product in het juiste mandje. Als je twijfelt, doe maar een gokje.", algemeen: "Zoek het product op in de tariefwijzer. Kijk ook of je het meeneemt of ter plaatse gebruikt.", bijFout: () => tariefwijzer(true), goed: "Elk product ligt in het mandje met het juiste tarief.",
    velden: [{ k: "mand", soort: "manden", items: rijen }], oplossing: rijen.map(([naam, t]) => `${naam}: **${t}%**`) };
}
const herhaalScherm = (les) => kaart({ titel: "Wil je nog iets herhalen voor de volgende les?" }, h("fieldset", {}, h("legend", { class: "gewoon" }, "Duid het dan hier aan, zodat je dit sneller terugvindt."), h("div", { class: "opties" }, herhaalKeuzes[les].map(([k, naam]) => h("label", { class: "optie" },
  h("input", { type: "checkbox", value: k, checked: herhaalGekozen(les).some((x) => x[0] === k), onchange: (e) => { const g = new Set(herhaalGekozen(les).map((x) => x[0])); e.target.checked ? g.add(k) : g.delete(k); S().herhaal["les" + les] = [...g].join(","); Werk.bewaar(); App.teken(`input[value=${k}]`); } }), h("span", {}, naam))))),
  herhaalGekozen(les).length > 0 && h("button", { type: "button", class: "knop tweede", onclick: () => App.ga(`herhaal/${les}`) }, "Toon de oefeningen"));
const bewaarKaart = () => kaart({ titel: "Klaar voor vandaag? Bewaar je werk." }, p(App.bewaarUitleg()), h("button", { type: "button", class: "knop", onclick: () => App.download() }, "Bewaar mijn werk"));

/* ---------- Alle onderdelen ---------- */
const ONDERDELEN = [
  { id: "start", les: 1, min: 7, titel: "Start: kies je nieuws", schermen: () => [
    { id: "gok", soort: "Denk", titel: "Doe een gok", nu: "Doe een gok", als: "Klaar als je het antwoord hebt gezien. Een gok kan niet mislukken.", klaar: () => !!S().antw.gok?.gezien || !!S().context, maak: () => gokScherm() },
    { id: "kies", soort: "Denk", titel: "Kies", nu: "Kies het nieuws dat jou het meest interesseert", als: "Klaar als je één kaart hebt gekozen.", klaar: () => !!S().context, maak: () => [p("Btw is vaak in het nieuws. Jouw keuze komt in elke stap terug."),
      h("div", { class: "drie" }, Object.keys(Inhoud.contexten).map((id) => kaart({ klas: id === S().context ? "gekozen" : "" }, nieuwsbeeld(id), h("h2", {}, Instel.nu.artikels[id].titel),
        h("button", { type: "button", class: "knop", "data-c": id, "aria-pressed": String(id === S().context), onclick: () => { S().context = id; Werk.bewaar(); App.teken(`[data-c=${id}]`); } }, id === S().context ? "Gekozen" : "Kies dit nieuws"))))] },
    { id: "nieuws", soort: "Lees", titel: "Je nieuws", nu: "Lees je nieuws in 3 zinnen", als: "De drie vragen mag je openlaten. Je komt er in stap 7 op terug.", klaar: altijd, maak: () => [nieuwskaart(productNaam(), A()),
      kaart({ titel: "Drie vragen" }, NIEUWSVRAGEN.map((q, i) => open({ id: "nieuws" + i, q, rijen: 2, optioneel: true })))] }] },

  { id: "voorspel", les: 1, min: 4, titel: "Voorspel en bekijk je doelen", schermen: () => [
    { id: "voorspel", soort: "Denk", titel: "Voorspel", nu: "Voorspel: is btw een kost voor de onderneming?", als: "Klaar als je iets hebt gekozen. In stap 6 kijk je of je voorspelling klopt.", klaar: gekozen("voorspel"), maak: () => [kaart({ klas: "uitleg" }, p("Bijna alles wat je koopt, bevat [[btw]]. Als klant betaal je die mee aan de kassa. Maar ook de winkel betaalt btw als de winkel zelf iets aankoopt.")),
      kaart({}, keuze({ id: "voorspel", q: "Wat denk jij: is btw een kost voor de onderneming?", opties: [["ja", "Ja"], ["nee", "Nee"], ["weetniet", "Ik weet het niet"]] }), open({ id: "voorspel.waarom", q: "Waarom denk je dat?", rijen: 2, optioneel: true }))] },
    { id: "doelen", soort: "Lees", titel: "Je doelen", nu: "Bekijk wat je straks kunt", als: "Klaar als je het bekeken hebt. Bij elke stap zie je jouw doel opnieuw.", klaar: altijd, maak: () => doelenScherm() }] },

  { id: "stap1", nr: 1, plan: 1, snel: true, les: 1, min: 14, titel: "Toegevoegde waarde", schermen: () => [
    denkScherm("stap1.denk", () => ({ intro: "Alle prijzen in stap 1 zijn zonder btw.", q: C().denk1, opties: [["waarde", C().denkwaarde], ["btw", "Omdat er btw op zit"], ["zomaar", "Omdat een onderneming zomaar elke prijs vraagt"]], na: "Klanten betalen meer als een onderneming iets toevoegt. Hoe dat heet, lees je op het volgende scherm." })),
    { id: "uitleg", soort: "Lees", titel: "Uitleg", nu: "Lees wat toegevoegde waarde is", klaar: altijd, maak: () => [kaart({ klas: "uitleg" }, p("De onderneming doet iets waardoor het product meer waard wordt voor jou. " + C().doet), p("Die extra waarde heet de **toegevoegde waarde**."), p("**Toegevoegde waarde = verkoopprijs − aankoopprijs**")),
      kaart({}, waardeSom(C().stap1, C().som), h("p", { class: "klein tussenkop" }, "We doen alsof dit de enige aankoop is. In het echt koopt de onderneming nog veel meer aan."))] },
    schermStart(1, G.start1.vraag, [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: G.start1.verkoop - G.start1.aankoop }], `${euro(G.start1.verkoop)} − ${euro(G.start1.aankoop)} = ${euro(G.start1.verkoop - G.start1.aankoop)}.`, null, Inhoud.plannen[1].goed),
    schermOefenen(1, () => { const r = R("stap1"), x = C().stap1, n = G.naaister1, o = G.omgekeerd1; return [
      r === "samen" && voorbeelden[1],
      r === "samen" && stuk(mk.waarde("stap1.naaister", n, { titel: "Half ingevuld", vraag: `Een naaister koopt stof voor ${euro(n.aankoop)} en verkoopt een jurk voor ${euro(n.verkoop)}. Vul aan.`, opmaak: (e) => h("div", { class: "somrij" }, h("span", {}, euro(n.verkoop)), "−", e.a, "=", e.w),
        velden: [{ k: "a", label: "Aankoopprijs", kort: true, antw: n.aankoop }, { k: "w", label: "Toegevoegde waarde", kort: true, antw: n.verkoop - n.aankoop, fout: (w) => Reken.fouten.waarde(w, n) }] })),
      r === "kracht" && stuk({ id: "stap1.omgekeerd", plan: 1, titel: "Omgekeerd probleem", goed: "Je werkte van achter naar voor.", vraag: `Een onderneming voegt ${euro(o.waarde)} waarde toe en verkoopt voor ${euro(o.verkoop)}. Voor hoeveel kocht de onderneming aan?`, velden: [{ k: "a", label: "Aankoopprijs", kleur: "groen", antw: o.verkoop - o.waarde }], oplossing: [`Verkoopprijs − aankoopprijs = toegevoegde waarde`, `${euro(o.verkoop)} − aankoopprijs = ${euro(o.waarde)}`, `Aankoopprijs: ${euro(o.verkoop)} − ${euro(o.waarde)} = **${euro(o.verkoop - o.waarde)}**`] }),
      reeksStuk(mk.waarde(`stap1.${productNaam()}`, x, { titel: C().naam, hints: r === "duwtje" ? ["Welke prijs betaalt de onderneming? Welke prijs betaalt de klant?"] : null }), G.extra1.map((e, i) => mk.waarde(`stap1.extra${i}`, e)), 1)].filter(Boolean); }),
    { id: "eigen", soort: "Oefen", titel: "Eigen voorbeelden", nu: "Bedenk twee eigen voorbeelden", als: "Klaar als je bij allebei iets hebt geschreven.", klaar: () => ["stap1.eigen0", "stap1.eigen1"].every((i) => antwoord(i)), maak: () => [kaart({ titel: "Twee eigen voorbeelden" }, p("Kies twee ondernemingen die je zelf kent, liefst uit je eigen buurt. Ze mogen niet over je gekozen nieuws gaan. Schrijf telkens op: wat de onderneming aankoopt, wat de onderneming ermee doet, en waarom jij daarvoor wilt betalen.")),
      [0, 1].map((i) => kaart({}, open({ id: "stap1.eigen" + i, q: `Voorbeeld ${i + 1}`, hulp: "… koopt …, … dat, en daarom betaal ik graag meer." }))),
      kaart({ titel: "Overleg", klas: "uitleg" }, p("Lees je voorbeelden voor aan iemand. Wat doet die onderneming waardoor jij meer wilt betalen? Pas je voorbeeld aan als het nog niet duidelijk is. Is er niemand vrij? Overloop dan dit lijstje. Heb je dit genoteerd in je antwoorden hierboven?"), lijst(["Staat er een aankoop in?", "Doet de onderneming er iets mee?", "Staat er waarom jij betaalt?"]))] },
    schermCheck(1, G.check1.map((x) => ({ vraag: x.vraag, velden: mk.waarde("", x).velden, uitwerking: () => lijst(mk.waarde("", x).oplossing, "ol") })))] },

  { id: "stap2", nr: 2, plan: 2, snel: true, les: 1, min: 25, titel: "Btw en de tarieven", schermen: () => [
    denkScherm("stap2.denk", { q: "Je koopt een brood en een smartphone. Wat heeft het laagste btw-tarief, denk je?", opties: [["brood", "Het brood"], ["smartphone", "De smartphone"], ["gelijk", "Allebei hetzelfde"]], na: "Het brood. Wat je echt nodig hebt (= basisbehoefte), zoals brood, krijgt vaak een laag tarief." }),
    { id: "naam", soort: "Lees", titel: "De naam", nu: "Lees wat btw betekent", als: "Het filmpje mag, maar het moet niet.", klaar: altijd, maak: () => [kaart({ titel: "De naam", klas: "uitleg" }, p("Btw betekent **belasting op de toegevoegde waarde**. Je weet nu wat [[toegevoegde waarde]] is. Btw is de belasting die daarop geheven wordt. Met dat geld betaalt de overheid mee aan bijvoorbeeld scholen, wegen en ziekenhuizen."), p("Hoe dat precies werkt als er meerdere ondernemingen na elkaar komen, ontdek je in stap 5.")), filmpje()] },
    { id: "tarieven", soort: "Oefen", titel: "De vier tarieven", nu: `Leg ${C().opzoeken.length} producten in het juiste winkelmandje`, als: "Klaar als elk product juist ligt.", klaar: () => oefAf(`stap2.mand.${productNaam()}`), maak: () => [kaart({ titel: "De vier tarieven" }, tariefTabel()), achtereen({ maak: () => kaart({ titel: "Vul de mandjes" }, oefening(opzoekOefening(`stap2.mand.${productNaam()}`, C().opzoeken))), klaar: () => oefAf(`stap2.mand.${productNaam()}`) },
      () => kaart({ klas: "uitleg" }, p("**Wat valt je op?** Het tarief hangt af van wat je koopt. Zelfs hetzelfde eten kan een ander tarief krijgen, afhankelijk van waar je het eet.")))] },
    { id: "procenten", soort: "Oefen", titel: "Procenten opfrissen", nu: "Fris procenten op in 2 minuten", als: "Kun je dit al goed? Klik dan meteen op Volgende.", klaar: altijd, maak: () => kaart({ titel: "Even procenten" }, p("Zo reken je een procent uit: **bedrag × procent ÷ 100**.\nVoorbeeld: 5% van € 200 = € 200 × 5 ÷ 100 = € 10."), h("div", { "data-mag": "" }, oefening(procentOefening()))) },
    { id: "uitleg", soort: "Lees", titel: "Btw berekenen", nu: "Lees hoe je btw berekent", als: "Klaar als je de blokken met een ander tarief hebt bekeken.", klaar: altijd, maak: () => { const { prijs, tarief: t } = G.uitleg2, b = btwVan(prijs, t); return [kaart({ klas: "uitleg", titel: "Van exclusief (excl.) naar inclusief (incl.) btw" },
      p("De prijs die de ondernemer wil ontvangen voor het product is de prijs [[exclusief btw]].\nDaar komt de btw bovenop.\nDe prijs exclusief btw + het btw-bedrag is de prijs [[inclusief btw]]. Die prijs betaalt de klant."),
      p("We korten deze woorden vaak af.\n**Excl.** = exclusief (btw nog niet toegevoegd)\n**Incl.** = inclusief (btw wel toegevoegd)"),
      p(`Je berekent het zo voor een concertticket met ${t}% btw:`),
      formule([["Prijs excl. btw", "", euro(prijs)], ["Btw-bedrag", "prijs excl. btw × btw-tarief ÷ 100", `${euro(prijs)} × ${t} ÷ 100 = **${euro(b)}**`], ["Prijs incl. btw", "prijs excl. btw + btw-bedrag", `${euro(prijs)} + ${euro(b)} = **${euro(prijs + b)}**`]])), kaart({ titel: "Hetzelfde in blokken" }, schuifStrook(prijs, t))]; } },
    schermStart(2, G.start2.vraag, [{ k: "b", label: `6% van ${euro(G.start2.prijs)}`, kleur: "rood", antw: btwVan(G.start2.prijs, 6) }], `6% van ${euro(G.start2.prijs)} = ${euro(G.start2.prijs)} × 6 ÷ 100 = ${euro(btwVan(G.start2.prijs, 6))}.`, 1, "Je nam 6 euro per 100 euro."),
    schermOefenen(2, () => { const r = R("stap2"), t = C().tarief, x = C().stap2, id = productNaam(), u = Instel.nu.unizoOpdracht, z = G.zoektarief2; return [
      r === "samen" && (() => h("div", {}, p(A().label, "klein"), voorbeelden[2]())),
      r === "kracht" && stuk({ id: "stap2.zoektarief", plan: 2, algemeen: "Hoeveel btw zit er in de prijs incl. btw?", titel: "Zoek het tarief", goed: "Je zocht eerst de btw, en dan hoeveel procent dat is.", vraag: `Een product kost ${euro(z.excl)} excl. btw en ${euro(z.incl)} incl. btw. Welk btw-tarief is dit?`, velden: [{ k: "t", label: "Btw-tarief", eenheid: "%", antw: z.tarief * 100 }], oplossing: [`Btw-bedrag = ${euro(z.incl)} − ${euro(z.excl)} = ${euro(z.incl - z.excl)}`, `Btw-tarief = ${euro(z.incl - z.excl)} ÷ ${euro(z.excl)} × 100 = **${z.tarief}%**`] }),
      r === "kracht" && openStuk({ id: "stap2.hoetarief", q: "Hoe kun je controleren of het tarief op een kasticket juist is? Leg uit in je eigen woorden.", model: "Trek de prijs excl. btw af van de prijs incl. btw. Dat is het btw-bedrag. Kijk dan hoeveel procent dat is van de prijs excl. btw, en vergelijk met de tariefwijzer." }),
      /* Een volgende oefening komt enkel als de vorige niet meteen juist was. */
      (() => { const alle = [r === "samen" && mk.btw(`stap2.half.${id}`, x.half, t, { titel: C().naam, vraag: zinPrijs(x.half) }, { gegeven: 1 }),
        mk.btw(`stap2.zelf.${id}`, x.zelf, t, { titel: C().naam, vraag: zinPrijs(x.zelf), beeld: r === "samen" ? null : () => p(A().label, "klein"), hints: r === "duwtje" ? Inhoud.plannen[2].stappen.slice(1) : null }), ...x.extra.map((e, i) => mk.btw(`stap2.extra${i}.${id}`, e, t, { vraag: zinPrijs(e) }))].filter(Boolean);
        return reeksStuk(alle[0], alle.slice(1), 2); })(),
      r === "kracht" && u.tonen && u.link && { maak: () => kaart({ titel: "Welke bron klopt?" }, h("p", {}, "Zoek het tarief voor een hotel op bij ", h("a", { href: u.link, target: "_blank", rel: "noopener noreferrer" }, "UNIZO"), " en vergelijk met de tariefwijzer. In de gewone lijst van UNIZO staat nog 6%, met verderop een update over 12%."), tariefwijzer(), open({ id: "stap2.unizo", q: "Welke bron klopt vandaag, en hoe kom je daarachter?", model: "Kijk naar de datum." })), klaar: openKlaar("stap2.unizo", true) }].filter(Boolean); }),
    { id: "kasticket", soort: "Oefen", titel: "Jouw kasticket", nu: "Zoek de btw op een echt kasticket", als: "Geen ticket bij? Gebruik het voorbeeld, of doe dit thuis.", klaar: altijd, maak: () => kasticketScherm() },
    schermCheck(2, G.check2.map((x) => ({ vraag: x.vraag, velden: [{ k: "i", label: "Prijs incl. btw", kort: true, antw: inclVan(x.prijs, x.tarief) }], opmaak: (e) => schema(["Prijs incl. btw = ?"], [e.i]), uitwerking: () => schema(mk.btw("", x.prijs, x.tarief).oplossing) })))] },

  { id: "terugblik1", les: 1, min: 5, titel: "Terugblik", schermen: () => [
    { id: "vragen", soort: "Test", titel: "Zonder terug te kijken", nu: "Beantwoord 3 vragen uit je hoofd", als: "Klaar als de drie vragen een antwoord hebben.", zonderHulp: true, klaar: () => ["tb1.1", "tb1.3"].every(toetsGedaan) && !!antwoord("tb1.2"), maak: () => [
      toetsvraag({ id: "tb1.1", nr: 1, tweedeKans: true, terug: 2, vraag: "Som de vier btw-tarieven op.", velden: [{ k: "v", soort: "vier", label: "De vier tarieven" }] }),
      kaart({}, h("p", { class: "klein" }, vet("Vraag 2")), open({ id: "tb1.2", q: "Geef een voorbeeld van toegevoegde waarde dat je nog niet gebruikte.", criteria: ["Staat er een aankoop in?", "Doet de onderneming er iets mee?", "Staat er waarom jij betaalt?"] })),
      toetsvraag({ id: "tb1.3", nr: 3, tweedeKans: true, terug: 2, goed: Inhoud.plannen[2].goed, vraag: "Een lamp kost € 70 excl. btw, het tarief is 21%. Hoeveel betaal je?", velden: [{ k: "i", label: "Je betaalt", kleur: "blauw", antw: inclVan(G.lamp.prijs, 21) }] })] },
    { id: "kijk", soort: "Denk", titel: "Kijk terug", nu: "Kijk terug en bewaar je werk", als: "Deze vragen mogen, maar moeten niet.", klaar: altijd, maak: () => [kaart({ titel: "Kijk terug" }, open({ id: "tb1.zeker", q: "Bij welke vraag was je zeker, maar klopte het niet? Wat dacht je toen?", rijen: 2, optioneel: true }), open({ id: "tb1.route", q: "Paste de route die je koos?", rijen: 2, optioneel: true })), herhaalScherm(1),
      kaart({ klas: "uitleg" }, p("**Slim leren:** test jezelf morgen nog eens, zonder te spieken. Iets terug proberen te vinden in je hoofd werkt beter dan het herlezen."), p("**Voor de volgende les:** breng een kasticket van thuis mee.")), bewaarKaart()] }] },

  { id: "fris2", les: 2, min: 5, titel: "Even opfrissen!", schermen: () => [
    { id: "vragen", soort: "Test", titel: "Drie vragen", nu: "Beantwoord 3 vragen over les 1", als: "Klaar als de drie vragen een antwoord hebben.", zonderHulp: true, klaar: () => ["fr2.1", "fr2.2", "fr2.3"].every(toetsGedaan), maak: () => { const x = G.fris2; return [
      toetsvraag({ id: "fr2.1", nr: 1, goed: Inhoud.plannen[1].goed, bijFout: () => opfrisOefeningen("fris2.waarde", "waarde"), vraag: `Een onderneming koopt voor ${euro(x.aankoop)} en verkoopt voor ${euro(x.verkoop)}. Hoeveel waarde voegt de onderneming toe?`, velden: [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: x.verkoop - x.aankoop }] }),
      toetsvraag({ id: "fr2.2", nr: 2, goed: "Je koos bij elk product het juiste tarief.", bijFout: () => [tariefwijzer(true), opfrisOefeningen("fris2.tarieven", "tarieven")], vraag: "Welk tarief hoort bij: een boek, een jas, een maaltijd op restaurant?", velden: [["boek", "Een boek", "6%"], ["jas", "Een jas", "21%"], ["resto", "Een maaltijd op restaurant", "12%"]].map(([k, label, antw]) => ({ k, label, antw, soort: "keuze", lijst: true, opties: ["0%", "6%", "12%", "21%"] })) }),
      toetsvraag({ id: "fr2.3", nr: 3, goed: Inhoud.plannen[2].goed, bijFout: () => opfrisOefeningen("fris2.btw", "btw"), vraag: `Een jas kost ${euro(x.jas)} excl. 21% btw. Hoeveel betaal je?`, velden: [{ k: "i", label: "Je betaalt", kleur: "blauw", antw: inclVan(x.jas, 21) }] })]; } }] },

  { id: "stap3", nr: 3, plan: 3, snel: true, les: 2, min: 14, titel: "Terugrekenen", schermen: () => { const a = G.actie3; return [
    denkScherm("stap3.denk", { intro: "Een winkel heeft een actie: **“Vandaag betalen wij je 21% btw!”**\nJe koopt iets van € 121, incl. 21% btw. Vandaag betaal je dus enkel de prijs zonder btw.", q: "Krijg je dan 21% korting?", opties: [["ja", "Ja, precies 21%"], ["minder", "Nee, minder dan 21%"], ["meer", "Nee, meer dan 21%"]],
      na: "Minder. Je betaalt € 100 in plaats van € 121. Dat is € 21 minder, en € 21 ÷ € 121 × 100 is maar **17,4%** korting." }, "Een winkelactie"),
    { id: "uitleg", soort: "Lees", titel: "Uitleg", nu: "Lees hoe je de btw weer uit een prijs haalt", klaar: altijd, maak: () => [kaart({ klas: "uitleg" }, p(`Neem je 21% van € 121, dan kom je uit op ${euro(btwVan(a.incl, a.tarief))}. Dat is te veel.\nDe 21% werd berekend op de prijs **zonder** btw, op € 100.\nDe prijs [[inclusief btw]] is dus geen 100%, maar 121%.`), p(`Zo reken je terug voor het concertticket uit stap 2, met ${G.uitleg2.tarief}% btw:`),
      (({ prijs, tarief: t }) => formule([["Prijs incl. btw", "", euro(inclVan(prijs, t))], ["Prijs excl. btw", "prijs incl. btw ÷ (100 + btw-tarief) × 100", `${euro(inclVan(prijs, t))} ÷ ${100 + t} × 100 = **${euro(prijs)}**`], ["Btw-bedrag", "prijs incl. btw − prijs excl. btw", `${euro(inclVan(prijs, t))} − ${euro(prijs)} = **${euro(btwVan(prijs, t))}**`]]))(G.uitleg2)), kaart({ titel: "Hetzelfde in blokken" }, strook(G.uitleg2.prijs, G.uitleg2.tarief, { terug: true }))] },
    schermStart(3, G.start3.vraag, [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(G.start3.totaal, G.start3.tarief) }], "€ 31,80 ÷ 106 × 100 = € 30.", 2, Inhoud.plannen[3].goed),
    schermOefenen(3, () => { const r = R("stap3"), t = C().tarief, x = C().stap3, id = productNaam(), z = G.zwembril3; return [
      r === "samen" && (() => { const k = voorbeelden[3](); k.append(terugTabel()); return k; }),
      r === "samen" && stuk(mk.terug("stap3.zwembril", z.totaal, 21, { titel: "Half ingevuld", vraag: `Een zwembril kost ${euro(z.totaal)} incl. 21% btw.\nBereken de prijs excl. btw.` }, { gegeven: 1, tot: 2 })),
      r === "kracht" && stuk({ id: "stap3.tabel", plan: 3, titel: "Stel zelf de tabel op", vraag: "Vul voor elk tarief in door welk getal je deelt, en wat de prijs excl. btw is.",
        velden: Object.entries(G.tabel3).flatMap(([q, prijs]) => [{ k: "d" + q, label: `Delen door, bij ${q}%`, eenheid: "÷", kort: true, antw: (100 + Number(q)) * 100 }, { k: "x" + q, label: `Prijs excl. ${q}% btw`, kort: true, antw: exclVan(prijs, Number(q)) }]),
        opmaak: terugTabel,
        oplossing: Object.entries(G.tabel3).map(([q, prijs]) => `${q}%: ${euro(prijs)} ÷ ${100 + Number(q)} × 100 = **${euro(exclVan(prijs, Number(q)))}**`) }),
      reeksStuk(mk.terug(`stap3.zelf.${id}`, x.zelf, t, { titel: C().naam, vraag: zinTerug(x.zelf), goed: "Je haalde de btw weer uit de prijs. Controle: tel de btw op bij de prijs excl. btw. Kom je terug uit op de prijs incl. btw?", hints: r === "duwtje" ? ["Hoeveel procent is de prijs mét btw?", () => terugTabel()] : null }), x.extra.map((e, i) => mk.terug(`stap3.extra${i || ""}.${id}`, e, t, { vraag: zinTerug(e) })), 3)].filter(Boolean); }),
    schermCheck(3, G.check3.map((x) => ({ vraag: x.vraag, velden: [{ k: "e", label: "Prijs excl. btw", kort: true, antw: exclVan(x.totaal, x.tarief) }], opmaak: (e) => schema(["Prijs excl. btw = ?"], [e.e]), uitwerking: () => schema(mk.terug("", x.totaal, x.tarief, {}, { tot: 2 }).oplossing) })))]; } },

  { id: "stap4", nr: 4, plan: 4, snel: true, les: 2, min: 12, titel: "De factuur", schermen: () => [
    denkScherm("stap4.denk", { intro: "Als jij iets koopt, krijg je een kasticket. Maar ook de winkel koopt aan, en krijgt daar een document voor. Dit document heet de factuur.", q: "Welke bedragen verwacht je daarop?", opties: [["een", "Enkel de prijs met btw"], ["twee", "Enkel de prijs zonder btw"], ["drie", "De prijs zonder btw, de btw en de prijs met btw"]], na: "Alle drie. Zo ziet de winkel precies hoeveel btw er betaald is." }),
    { id: "uitleg", soort: "Lees", titel: "Uitleg", nu: "Lees wat er op een factuur staat", klaar: altijd, maak: () => [kaart({ klas: "uitleg" }, p("Als een onderneming iets koopt van een andere onderneming, krijgt de koper een [[factuur]]. Daarop staat precies hoeveel btw de koper betaalt."), p("De [[maatstaf van heffing]] is het bedrag waarop de btw berekend wordt. In dit leerpad is dat altijd het bedrag [[exclusief btw]].")), kaart({}, factuurMetBlokken(G.skatefactuur))] },
    schermStart(4, "Op een factuur staat € 100 en daaronder 21% btw, € 21. Welk bedrag betaalt de koper?", [{ k: "i", label: "De koper betaalt", kleur: "blauw", antw: 12100 }], "€ 100 + € 21 = € 121.", 3, Inhoud.plannen[2].goed),
    schermOefenen(4, () => { const r = R("stap4"), f = C().factuur, id = productNaam(), x = G.foutefactuur, b = btwVan(x.excl, x.tarief);
      const opl = [`Bedrag excl. btw en maatstaf van heffing: allebei bij **${euro(f.excl)}**`, `Btw-bedrag: bij **${euro(btwVan(f.excl, f.tarief))}**`, `Bedrag incl. btw: bij **${euro(inclVan(f.excl, f.tarief))}**`];
      const eerste = r === "kracht"
        ? { id: "stap4.fout", plan: 4, titel: "Er zit een fout in deze factuur", goed: "Je vond de fout en verbeterde ze.", vraag: "Zoek ze en verbeter ze. Vul de juiste bedragen in.", beeld: () => factuur(x), velden: [{ k: "btw", label: "Juist btw-bedrag", kleur: "rood", antw: b, fout: (w) => w === x.tarief * 100 && b !== x.tarief * 100 ? Reken.fouten.btwbedrag(w, x) : null }, { k: "incl", label: "Juist te betalen", kleur: "blauw", antw: x.excl + b }], oplossing: [`Maatstaf van heffing: ${euro(x.excl)}`, `Btw: 21% van ${euro(x.excl)} = **${euro(b)}**`, `Te betalen: ${euro(x.excl)} + ${euro(b)} = **${euro(x.excl + b)}**`] }
        : { id: `stap4.plaats.${id}.${r}`, plan: 4, titel: "De factuur van jouw context", q: "Zet de vier begrippen op de factuur", vraag: "Zet de vier begrippen op de juiste plaats.", velden: [mk.begrippen(f), ...(r === "duwtje" ? [{ k: "klopt", soort: "keuze", label: "Reken de btw na. Klopt ze?", opties: ["Ja", "Nee"], antw: "Ja" }] : [])], opmaak: (e) => h("div", {}, e.plaats, e.klopt),
          oplossing: [...opl, ...(r === "duwtje" ? [`De btw klopt: ${f.tarief}% van ${euro(f.excl)} is ${euro(btwVan(f.excl, f.tarief))}`] : [])] };
      return [reeksStuk(eerste, G.extra4.map((e, i) => mk.factuur(`stap4.extra${i}`, e)), 4),
        r === "kracht" && openStuk({ id: "stap4.uitleg", q: "Wat ging er mis bij die foute factuur?", model: "De btw werd berekend op € 121 in plaats van op € 100. Juist: € 21 en € 121." }),
        { maak: () => h("div", {}, r === "kracht" && factuur(f), open({ id: "stap4.waarom21", q: C().vraag21, model: C().waarom21 })), klaar: openKlaar("stap4.waarom21", true) }].filter(Boolean); }),
    schermCheck(4, G.check4.map((f) => ({ q: `Factuur ${f.verkoper} aan ${f.koper}`, vraag: "Vul de ontbrekende bedragen in en zet de vier begrippen op de juiste plaats.", velden: [...mk.factuurvelden(f), mk.begrippen(f)], opmaak: (e) => e.plaats, uitwerking: () => factuurMetUitleg(f) })))] },

  { id: "stap5", nr: "5a", plan: 5, snel: true, les: 2, min: 18, titel: "Het geld volgen", schermen: () => [
    denkScherm("stap5.denk", { intro: "Je betaalt € 121 aan de winkel voor een skateboard. Dat is € 100 voor het skateboard zelf en € 21 btw.\nBedenk: de winkel betaalde zelf ook btw, toen de winkel het skateboard aankocht.", q: "Stort de winkel die € 21 helemaal door aan de overheid, denk je?", opties: [["alles", "Ja, de volledige € 21"], ["deel", "Nee, maar een deel"], ["niets", "Nee, de winkel houdt de € 21"]], na: "Een deel. De winkel trekt af wat de winkel zelf al betaalde. Hoeveel dat is, ontdek je in deze stap." }),
    { id: "uitleg", soort: "Lees", titel: "Uitleg", nu: "Lees welke weg de btw volgt", klaar: altijd, maak: () => kaart({ klas: "uitleg" }, p("In stap 1 keek je naar één onderneming. Maar een product gaat meestal door meerdere handen.\nAlle ondernemingen na elkaar, van grondstof tot klant, vormen de [[bedrijfskolom]]. Eén onderneming in die rij is een [[schakel]]."), p("Elke onderneming **ontvangt btw** van de klant en **betaalt btw** bij de aankoop.\nDe betaalde btw gaat af van de ontvangen btw.\nEnkel het verschil gaat naar de overheid. Dat heet **doorstorten**."), p("**Doorstorten = ontvangen btw − betaalde btw**")) },
    { id: "skate", soort: "Oefen", titel: "Het skateboard", nu: "Volg het geld van één skateboard", als: "Klaar als je bij de overheid bent aangekomen.", klaar: () => KIJK || stapperKlaar(skateStappen()), maak: skateScherm },
    schermCheck(5, G.check5.map((x) => ({ vraag: x.vraag, velden: [{ k: "d", label: x.door, kleur: "rood", antw: x.ontvangen - x.betaald, fout: (w) => Reken.fouten.doorstorten(w, x) },
      { k: "wie", soort: "keuze", label: x.droeg, opties: [x.wie[0].toUpperCase() + x.wie.slice(1), "De klanten", "De overheid"], antw: "De klanten", fout: (v) => v.toLowerCase() === x.wie ? `Trek de btw af die binnenkwam en buitenging. Wat kostte het ${x.wie}?` : null }], opmaak: (e) => h("div", {}, e.d, e.wie), uitwerking: () => lijst([...mk.door("", x).oplossing, `**De klanten** betaalden de ${euro(x.ontvangen)} echt. Zij krijgen niets terug.`], "ol") })))] },

  { id: "terugblik2", les: 2, min: 6, titel: "Terugblik", schermen: () => [
    { id: "teken", soort: "Test", titel: "Teken de weg", nu: "Teken de weg van de btw op papier", als: "Klaar als je “Mijn tekening is klaar” aanvinkt.", zonderHulp: true, klaar: () => !!S().antw["tb2.vink"]?.v.includes("0"), maak: () => achtereen({ klaar: () => !!S().antw["tb2.vink"]?.v.includes("0"), maak: () => kaart({ titel: "Teken de weg van de btw" }, p("Neem een blad papier. Teken zonder terug te kijken."), p("**Het skateboard:** de houthakker verkoopt voor € 20, de fabrikant voor € 50 en de winkel voor € 100. Alles is excl. 21% btw. De houthakker koopt zelf niets aan."),
      lijst(["Teken de houthakker, de fabrikant, de winkel, jezelf en de overheid.", "Teken een pijl voor de btw die elke koper betaalt aan de verkoper. Schrijf het bedrag erbij.", "Teken een pijl voor de btw die elke onderneming doorstort naar de overheid. Schrijf het bedrag erbij.", "Schrijf bij de juiste personen: **stort btw door** en **betaalt de btw echt**."], "ol"),
      vinkjes("tb2", ["Mijn tekening is klaar."], "Klaar?")) },
      () => kaart({ titel: "Zo kan je tekening eruitzien" }, p("Vergelijk met jouw tekening. Verbeter op je blad wat anders is."), btwWeg("De btw van het skateboard", Inhoud.skateboard))) },
    { id: "herhaal", soort: "Denk", titel: "Herhalen", nu: "Kies wat je wilt herhalen en bewaar je werk", als: "Kiezen mag, maar het moet niet.", klaar: altijd, maak: () => [herhaalScherm(2), bewaarKaart()] }] },

  { id: "fris3", les: 3, min: 4, titel: "Even opfrissen!", schermen: () => [
    { id: "vragen", soort: "Test", titel: "Drie vragen", nu: "Beantwoord 3 vragen over les 1 en 2", als: "Klaar als de drie vragen een antwoord hebben.", zonderHulp: true, klaar: () => ["fr3.1", "fr3.2", "fr3.3"].every(toetsGedaan), maak: () => { const x = G.fris3; return [
      toetsvraag({ id: "fr3.1", nr: 1, terug: 2, vraag: "Welke vier btw-tarieven bestaan er?", velden: [{ k: "v", soort: "vier", label: "De vier tarieven" }] }),
      toetsvraag({ id: "fr3.2", nr: 2, terug: 3, goed: Inhoud.plannen[3].goed, vraag: `Een prijs is ${euro(x.totaal)} inclusief 21% btw. Wat is de prijs exclusief btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(x.totaal, 21) }] }),
      toetsvraag({ id: "fr3.3", nr: 3, terug: 4, goed: "Op dat bedrag wordt de btw berekend.", vraag: `Op een factuur staat: ${euro(x.factuur[0])}, ${euro(x.factuur[1])} en ${euro(x.factuur[2])}. Welk bedrag is de maatstaf van heffing?`, velden: [{ k: "m", soort: "keuze", label: "Maatstaf van heffing", opties: x.factuur.map((b) => euro(b)), antw: euro(x.factuur[0]) }] })]; } }] },

  { id: "stap5b", nr: "5b", plan: 5, les: 3, min: 15, titel: "Het geld in jouw nieuws", schermen: () => [
    schermStart("5b", G.start5.vraag, [{ k: "d", label: "Door te storten", kleur: "rood", antw: G.start5.ontvangen - G.start5.betaald }], "€ 30 − € 12 = € 18.", 4, Inhoud.plannen[5].goed),
    schermTabel("5b", "Jouw bedrijfskolom", "Volg de btw in jouw nieuws", ketenVerhaal, ketenStukken, ketenExtra),
    { id: "ontdek", soort: "Denk", titel: "Wie betaalt echt?", nu: "Ontdek wie de btw echt betaalt", als: "Klaar als je de vraag beantwoordde en het juiste woord koos.", klaar: () => openKlaar("stap5b.o3", true)() && S().antw["stap5b.soort"]?.v === "indirecte", maak: () => achtereen(
      openStuk({ id: "stap5b.o3", q: "Alle ondernemingen storten btw door. Wie heeft de btw echt betaald?", model: "De consument.", rijen: 2 }),
      () => kaart({ titel: "Conclusie", klas: "uitleg" }, p("Elke onderneming stort een stukje van de btw door. De [[consument]] betaalt het volledige bedrag en krijgt niets terug. De consument is de [[drager van de btw]]."), p("Daarom is btw een [[indirecte belasting]]: jij betaalt ze niet rechtstreeks aan de overheid, maar via de winkel. De personenbelasting is een **directe belasting**: die hangt af van jouw eigen inkomen en gaat van jou naar de overheid, zonder winkel ertussen.")),
      () => kaart({ titel: "Check in één zin" }, keuze({ id: "stap5b.soort", q: "“Btw is een … belasting”", opties: [["directe", "directe"], ["indirecte", "indirecte"]], juist: "indirecte", goed: "Btw is een indirecte belasting, want je betaalt ze niet rechtstreeks aan de overheid, maar via de winkel.", fout: "Betaal jij de btw zelf aan de overheid, of via de winkel?" })),
      () => h("details", { "data-mag": "" }, h("summary", {}, "Nog een denkvraag (mag, moet niet)"), ketenTabel(C().ketenTitel, C().keten), open({ id: "stap5b.oextra." + productNaam(), q: C().extra5.vraag, model: C().extra5.model, rijen: 2, optioneel: true }))) }] },

  { id: "stap6", nr: 6, plan: 6, les: 3, min: 19, titel: "Kassa en portemonnee", schermen: () => { const b6 = `stap6.${productNaam()}.`, r = Reken.keten(C().keten).laatste; return [
    { id: "kassa", soort: "Oefen", titel: "De kassa", nu: "Volg het geld in de kassa van de fabrikant", als: "Klaar als de vragen onder de tabel beantwoord zijn.", klaar: () => S().antw["stap6.kostopbrengst"]?.v === "nee" && oefAf("stap6.meer") && ["stap6.nog", "stap6.stemt"].every((i) => openKlaar(i, true)()), maak: () => kassaVoorbeeld() },
    schermStart(6, G.start6.vraag, [{ k: "e", label: "Van de onderneming", kleur: "groen", antw: G.start6.antwoord }, { k: "w", soort: "keuze", label: "Waarom?", onder: true, opties: G.start6.waarom, antw: G.start6.waarom[G.start6.juist] }], "€ 100. De € 21 btw moet de onderneming nog doorstorten naar de overheid.", "5b", "De € 21 btw is voor de overheid."),
    schermTabel(6, "Jouw kassa", "Vul de kassa van jouw onderneming aan", kassaVerhaal, kassaStukken),
    { id: "merk", soort: "Denk", titel: "Wat merk je?", nu: "Zeg wat er met de btw gebeurde", als: "Klaar als je je antwoord hebt vergeleken.", klaar: openKlaar("stap6.merk", true), maak: () => achtereen(
      openStuk({ id: "stap6.merk", q: "Wat merk je?", hulp: "Op het einde zit er … meer in de kassa. Er is … btw over, dus btw is voor de onderneming …", model: "Er blijft geen btw over in de kassa. De btw kwam binnen en ging weer buiten. Ze maakte de onderneming niet rijker en niet armer. Wat er extra in de kassa zit, is precies de toegevoegde waarde." }),
      () => kaart({ klas: "uitleg" }, p("De onderneming geeft de btw gewoon door. Daarom noemen we een onderneming een [[doorgeefluik]].")),
      () => kaart({}, open({ id: "stap6.zonder", q: "Wat zou er extra in de kassa zitten als er geen btw bestond?", rijen: 2, optioneel: true, model: "Precies hetzelfde bedrag, bij dezelfde prijzen exclusief btw." }))) },
    { id: "portemonnee", soort: "Oefen", titel: "De portemonnee", nu: "Vergelijk jouw portemonnee met de kassa", als: "Klaar als beide schema’s juist zijn.", klaar: () => oefAf(b6 + "portemonnee") && oefAf("stap6.schema"), maak: () => achtereen(
      { maak: () => kaart({}, oefening({ id: b6 + "portemonnee", titel: "De portemonnee van de consument", goed: "Jij betaalt de btw en krijgt niets terug.", vraag: `Jij bent nu de klant van ${C().onderneming}. ${C().wat2} ${euro(r.vExcl)} excl. ${r.tarief}% btw. Vul in.`, algemeen: Inhoud.plannen[6].vraag, velden: [{ k: "t", label: "Betaald", kleur: "blauw", antw: r.vIncl }, { k: "b", label: "Waarvan btw", kleur: "rood", antw: r.vBtw }, { k: "x", label: "Btw die de consument terugkrijgt", kleur: "rood", antw: 0 }, { k: "k", label: "Btw die een kost is voor de consument", kleur: "rood", antw: r.vBtw }],
        oplossing: [`Betaald: **${euro(r.vIncl)}**`, `Waarvan btw: **${euro(r.vBtw)}**`, "De consument krijgt **€ 0** btw terug", `Btw is een kost van **${euro(r.vBtw)}**`] })), klaar: () => oefAf(b6 + "portemonnee") },
      { maak: () => kaart({}, oefening(schemaOefening())), klaar: () => oefAf("stap6.schema") }) },
    { id: "leguit", soort: "Oefen", titel: "Leg het uit", nu: "Kies: verbeter de AI, of leg het zelf uit", als: "Klaar als je één van de twee hebt gedaan.", klaar: () => { const k = S().antw["stap6.kies"]?.v; return k === "ai" ? openKlaar("stap6.chat", true)() : k === "uitleg" && gekozen("stap6.vorm")() && !!antwoord("stap6.uitleg"); }, maak: () => legUitScherm() },
    { id: "beter", soort: "Oefen", titel: "Maak het beter", nu: "Verbeter enkel je zwakste punt", als: "Klaar als je één punt verbeterde en aanduidde waar je staat.", klaar: () => gekozen("stap6.zwak")() && openKlaar("stap6.poging2", true)() && gekozen("stap6.niveau")(), maak: () => beterScherm(r) }]; } },

  { id: "stap7", nr: 7, les: 3, min: 8, titel: "Terug naar het nieuws", schermen: () => [
    { id: "artikel", soort: "Lees", titel: "Je nieuws", nu: "Kijk opnieuw naar je nieuws", als: "Vul aan wat je nu beter weet. Dat mag, maar het moet niet.", klaar: altijd, maak: () => [kaart({ titel: "Kijk opnieuw naar je nieuws" }, p("Lees je drie antwoorden van bij de start opnieuw. Vul aan of verbeter wat je nu beter weet."), NIEUWSVRAGEN.map((q, i) => h("div", { style: "margin-bottom:1rem" }, h("h3", {}, q), h("p", {}, "Bij de start schreef je: ", vet(antwoord("nieuws" + i) || "nog niets")), open({ id: "stap7.nieuws" + i, q: `Nu zeg ik: ${q}`, rijen: 2, toonVraag: false, optioneel: true })))),
      kaart({ titel: "Wat is er van het plan geworden?", klas: "uitleg" }, h("p", {}, A().afloop))] },
    { id: "opdracht", soort: "Oefen", titel: "Kies één opdracht", nu: "Kies één opdracht en maak ze", als: "Klaar als die ene opdracht af is.", klaar: () => { const k = S().antw["stap7.keuze"]?.v; return !!k && OPDRACHT[k].klaar(); }, maak: () => { const el = h("div", {}), doos = h("div", {}), toon = () => { const k = S().antw["stap7.keuze"]?.v; leeg(doos, KIJK ? Object.values(OPDRACHT).map((o) => o.maak()) : k ? OPDRACHT[k].maak() : ""); };
      const kz = kaart({ titel: "Kies één opdracht" }, keuze({ id: "stap7.keuze", q: "Welke opdracht maak jij?", opties: [["A", "A. Wat doet de ondernemer met de prijs?"], ["B", "B. Eén préparé, alstublieft"], ["C", "C. Jij bent minister"]], onder: true })); kz.addEventListener("voortgang", toon); toon(); el.append(kz, doos); return el; } },
    { id: "deel", soort: "Denk", titel: "Deel het", nu: "Vertel iemand over jouw nieuws", als: "Klaar als je erover gepraat hebt.", klaar: altijd, maak: () => kaart({ titel: "Deel het met iemand" }, p("Leg aan iemand uit waar jouw nieuws over gaat. Kies iemand die **ander** nieuws koos. Zoek samen één gelijkenis en één verschil tussen jullie voorbeelden."), open({ id: "stap7.gelijk", q: "Eén gelijkenis:", rijen: 2, optioneel: true }), open({ id: "stap7.verschil", q: "Eén verschil:", rijen: 2, optioneel: true })) }] },

  { id: "quiz", les: 3, min: 9, titel: "Eindquiz en slotreflectie", schermen: () => { const start = S().antw["quiz.start"]?.v, door = S().antw["quiz.door"]?.v, vanaf = start === "ontwikkeling"; const af = (n) => QUIZ[n].every((q) => toetsGedaan(q.id)); return [
    { id: "begin", soort: "Lees", titel: "Begin", nu: "Start de eindquiz", als: "Je hoeft hier niets in te vullen.", klaar: altijd, maak: () => kaart({ titel: "Eindquiz: een fietsenwinkel" }, p("6 vragen, en daarna 5 bonusvragen voor wie wil. Geen punten. Fout? Dan mag je opnieuw."),
      h("details", { "data-mag": "" }, h("summary", {}, "Meer info"), p("Iedereen krijgt dezelfde vragen. Er zijn geen hints. De app kijkt je antwoorden pas na als je alle vragen van een niveau hebt beantwoord. Lukt een vraag niet? Dan zie je naar welke stap je teruggaat."), h("h3", {}, "Wanneer haal je een niveau?"), lijst(Inhoud.quizniveaus.map(([n, v, t]) => `**${n}** (${v}): ${t}`)), p("Een niveau is gehaald als al je antwoorden van dat niveau juist zijn. Je mag een vraag opnieuw proberen."), keuze({ id: "quiz.start", q: "Waar begin je?", opties: [["starter", "Bij vraag 1 (Starter)"], ["ontwikkeling", "Ik ben al zeker: bij vraag 7 (In ontwikkeling)"]], onder: true }))) },
    (KIJK || !vanaf) && { id: "starter", soort: "Test", titel: "6 vragen", nu: "Beantwoord vraag 1 tot 6", als: "Klaar als je nagekeken hebt en kiest wat je hierna doet.", zonderHulp: true, klaar: () => af("Starter") && !!door, maak: () => [achtereen({ maak: () => toetsgroep(QUIZ.Starter), klaar: () => af("Starter") }, () => kaart({}, niveauStand("Starter"), keuze({ id: "quiz.door", q: "Wil je bonusvragen?", opties: [["stop", "Nee, ik ga naar de slotreflectie"], ["9", "Ja, tot vraag 9 (In ontwikkeling)"], ["11", "Ja, tot vraag 11 (Gevorderd)"]], onder: true })))] },
    (KIJK || vanaf || door === "9" || door === "11") && { id: "ontwikkeling", soort: "Test", titel: "Bonus: In ontwikkeling", nu: "Beantwoord vraag 7 tot 9", als: "Klaar als je nagekeken hebt.", zonderHulp: true, klaar: () => af("In ontwikkeling") && (!vanaf || !!door), maak: () => [achtereen({ maak: () => toetsgroep(QUIZ["In ontwikkeling"]), klaar: () => af("In ontwikkeling") }, () => kaart({}, niveauStand("In ontwikkeling"), vanaf && [keuze({ id: "quiz.door", q: "Groei je door?", opties: [["11", "Ja, tot vraag 11 (Gevorderd)"], ["stop", "Nee, ik ga naar de slotreflectie"]], onder: true }), h("button", { type: "button", class: "tekstknop", onclick: () => { S().antw["quiz.start"] = { v: "starter", q: "Waar begin je?", t: "Bij vraag 1 (Starter)" }; Werk.bewaar(); App.naar("quiz", "starter"); } }, "Ik maak toch eerst de vragen van Starter")]))] },
    (KIJK || door === "11") && { id: "gevorderd", soort: "Test", titel: "Bonus: Gevorderd", nu: "Beantwoord vraag 10 en 11", als: "Klaar als je nagekeken hebt.", zonderHulp: true, klaar: () => af("Gevorderd"), maak: () => [achtereen({ maak: () => toetsgroep(QUIZ.Gevorderd), klaar: () => af("Gevorderd") }, () => kaart({}, niveauStand("Gevorderd")))] },
    { id: "reflectie", soort: "Denk", titel: "Slotreflectie", nu: "Kijk terug op het hele leerpad", als: "Klaar als je vraag 1 en 2 hebt beantwoord.", klaar: () => ["slot.1", "slot.2"].every((i) => antwoord(i)), maak: () => kaart({ titel: "Slotreflectie" }, ["Welke fout heeft je het meest geleerd?", "Welke route hielp jou het best, en wanneer?", "Wat wil je nog vragen of herhalen?"].map((q, i) => h("div", { style: "margin-bottom:1rem" }, open({ id: "slot." + (i + 1), q, rijen: 2, optioneel: i === 2 })))) }].filter(Boolean); } },

  { id: "week", les: 4, min: 5, titel: "Een week later: vijf vragen", schermen: () => { const x = G.week; return [
    { id: "vragen", soort: "Test", titel: "Vijf vragen", nu: "Beantwoord 5 vragen uit je hoofd", als: "Klaar als je alles hebt nagekeken.", zonderHulp: true, klaar: () => [1, 2, 3, 4, 5].every((n) => toetsGedaan("week." + n)), maak: () => toetsgroep([
      { id: "week.1", nr: 1, terug: 2, vraag: "Som de vier btw-tarieven op.", velden: [{ k: "v", soort: "vier", label: "De vier tarieven" }] },
      { id: "week.2", nr: 2, terug: 3, goed: Inhoud.plannen[3].goed, vraag: `Een sleutelhanger kost ${euro(x.sleutelhanger)} incl. 21% btw. Wat is de prijs excl. btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(x.sleutelhanger, 21) }] },
      { id: "week.3", nr: 3, terug: 5, goed: Inhoud.plannen[5].goed, vraag: `Een winkel betaalt ${euro(x.betaald)} btw en ontvangt ${euro(x.ontvangen)} btw. Hoeveel btw stort de winkel door?`, velden: [{ k: "d", label: "Door te storten", kleur: "rood", antw: x.ontvangen - x.betaald }] },
      { id: "week.4", nr: 4, terug: "5b", goed: "De consument krijgt niets terug.", vraag: "Wie draagt de btw?", velden: [{ k: "w", soort: "keuze", label: "Kies", opties: ["De fabriek", "De winkel", "De consument"], antw: "De consument" }] },
      { id: "week.5", nr: 5, terug: 4, goed: "Op dat bedrag wordt de btw berekend.", vraag: `Op een factuur staat: ${euro(x.factuur[0])}, ${euro(x.factuur[1])} en ${euro(x.factuur[2])}. Welk bedrag is de maatstaf van heffing?`, velden: [{ k: "m", soort: "keuze", label: "Maatstaf van heffing", opties: x.factuur.map((b) => euro(b)), antw: euro(x.factuur[0]) }] }]) }]; } },
];

/* ---------- Grotere schermen ---------- */
/* Het eerste scherm: een gok met een schuiver. Het bedrag komt uit de echte Pukkelpopprijzen van opdracht A. */
function gokScherm() {
  const { incl: prijs, tarief, excl } = Inhoud.contexten.pukkelpop.opdrachtA.echt[0], btw = prijs - excl, uit = h("div", {}), waarde = h("strong", {}), id = uniek("gok"), vorige = Number(S().antw.gok?.v) || 0;
  const inp = h("input", { type: "range", id, min: 0, max: prijs / 100, step: 1, oninput: () => zet() }); inp.value = vorige;
  const zet = () => { waarde.textContent = euro(inp.value * 100); inp.setAttribute("aria-valuetext", waarde.textContent); };
  const el = h("div", {}), toon = (focus) => {
    const g = S().antw.gok; inp.disabled = !!g?.gezien;
    leeg(uit, !g?.gezien && !KIJK ? h("button", { type: "button", class: "knop", onclick: () => { S().antw.gok = { v: String(inp.value), q: `Hoeveel van een dagticket van ${plat(euro(prijs))} mag het festival niet houden?`, t: "Mijn gok: " + euro(inp.value * 100), gezien: true }; toon(true); meld(el); } }, "Toon het antwoord")
      : h("div", { class: "feedback", tabindex: "-1" }, mascotte([p(`Het festival mag **${euro(btw)}** niet houden. Dat is btw, voor de overheid.`), p(`In de ${euro(prijs)} zit namelijk ${tarief}% btw. In dit leerpad leer je hoe je dat zelf berekent.`)])));
    if (focus) uit.firstChild.focus();
  };
  zet(); toon();
  el.append(kaart({ titel: `Dit ticket kost ${euro(prijs)}.` }, h("div", { class: "gok" }, h("div", { class: "gokticket" }, h("span", {}, "DAGTICKET"), h("strong", {}, euro(prijs))),
    h("div", {}, h("label", { for: id }, "Hoeveel daarvan mag het festival ", vet("niet"), " houden?"), inp, h("p", {}, "Mijn gok: ", waarde), uit))));
  return el;
}
/* De doelen als tekstballonnen, per les. */
const doelBallon = (d) => h("div", { class: "ballon doel-ballon" }, h("span", { class: "klein" }, "Stap " + deel(d.stap).nr), d.kan.map((t) => h("p", {}, vet(t))), h("p", { class: "klein" }, d.zodat + "."));
const doelenScherm = () => [mascotte([p("**Dit kun je na dit leerpad.**"), p("Zo zie je of de rekening echt klopt.")]),
  [1, 2, 3].map((l) => h("section", { class: "doelles les" + l }, h("h2", {}, "Les " + l), h("div", { class: "ballonnen" }, Inhoud.doelen.filter((d) => d.les === l).map(doelBallon)))),
  h("details", {}, h("summary", {}, "En daarna?"), p("Hierna leer je de boekhouding van een onderneming. Daar kom je btw op bijna elke factuur tegen, en moet je weten van wie dat geld is."))];
const procentOefening = () => { const { prijs, tarieven } = G.procent2; return { id: "stap2.procent", algemeen: "Bedrag × procent ÷ 100. Reken het nog eens na.", goed: "Je nam telkens een deel van de 200 euro.", vraag: "Bereken.", velden: tarieven.map((t) => ({ k: "p" + t, label: `${t}% van ${euro(prijs)}`, antw: btwVan(prijs, t) })), plan: null, oplossing: tarieven.map((t) => `${t}% van ${euro(prijs)} = ${euro(prijs)} × ${t} ÷ 100 = **${euro(btwVan(prijs, t))}**`) }; };
const kasticketScherm = () => { const s = Object.entries(G.ticket2).reduce((t, [k, e]) => t + btwVan(e, Number(k)), 0); return [kaart({ titel: "Jouw kasticket" }, p("Neem een echt kasticket van thuis. Kijk onderaan: daar staat de btw, vaak per tarief."),
    open({ id: "stap2.ticket", q: "Welke btw-tarieven staan op jouw ticket, en hoeveel btw is er betaald?", rijen: 2, hulp: "Op het ticket van … staat … % btw. In totaal is er € … btw betaald.", optioneel: true })),
  kaart({ titel: "Geen ticket bij je?" }, p("Zoek de btw dan op dit voorbeeld."), voorbeeldTicket(G.ticket2), h("div", { "data-mag": "" }, oefening({ id: "stap2.ticketvb", vraag: "Hoeveel btw is er in totaal betaald?", algemeen: "Kijk naar de laatste kolom. Er staan twee tarieven op het ticket.", goed: "Je telde de btw van beide tarieven op.", velden: [{ k: "b", label: "Totaal aan btw", kleur: "rood", antw: s }], plan: null, oplossing: [`${Object.entries(G.ticket2).map(([k, e]) => euro(btwVan(e, Number(k)))).join(" + ")} = **${euro(s)}**`] })))]; };
const NIEUWSVRAGEN = ["Wat wordt er duurder, of zou er duurder worden?", "Wie voelt dat in de portemonnee?", "Naar wie gaat het extra geld?"];
const niveauTabel = () => h("dl", { class: "woorden" }, Inhoud.niveaus.map(([n, t]) => h("div", {}, h("dt", {}, n), h("dd", {}, t))));
/* Filmpje in Het Archief voor Onderwijs: opent in een nieuw tabblad */
const filmpje = () => {
  const naar = naarBuiten("https://onderwijs.hetarchief.be/opdrachten/646a64a3-e8d1-4ba9-93e1-3dcd319b84c9"), nieuw = nieuwTabblad;
  return kaart({ titel: "Bekijk het filmpje", klas: "film" },
    h("a", naar, h("img", { src: "afbeeldingen/filmpje-btw.png", width: 910, height: 504, alt: "Filmpje van VRT: belastingen over de toegevoegde waarde" }), nieuw()),
    h("p", {}, h("a", { ...naar, class: "knop" }, "Bekijk het filmpje", nieuw())),
    p("Dit filmpje is extra. Kun je niet inloggen? Geen probleem: alles wat je nodig hebt, staat ook in de uitleg."),
    h("p", { class: "klein" }, "Je kan dit enkel bekijken met je leerID. Die heb je eerder al gekregen, bv. bij de Vlaamse Toetsen. Heb je die toch niet meer? Contacteer dan het secretariaat."));
};
/* De som onder elkaar, zoals op papier */
const waardeSom = (x, [koop, verkoop]) => h("table", { class: "som" }, h("tbody", {},
  h("tr", {}, h("th", { scope: "row" }, `Verkoopprijs van ${verkoop}`), h("td", {}, euro(x.verkoop))),
  h("tr", {}, h("th", { scope: "row" }, `Aankoopprijs van ${koop}`), h("td", {}, euro(x.aankoop))),
  h("tr", { class: "uitkomst" }, h("th", { scope: "row" }, "Toegevoegde waarde"), h("td", {}, `${euro(x.verkoop)} − ${euro(x.aankoop)} = `, vet(euro(x.verkoop - x.aankoop))))));

/* De kassa van de fabrikant: rij per rij, met uitleg. De laatste rij komt pas na de stopvraag. */
function kassaVoorbeeld() {
  const r = Reken.keten(Inhoud.skateboard).rijen[1], rij = kassaRijen(G.kassastart.voorbeeld, r, "Aankoop hout", "Verkoop skate\u00adboard"), s = rij.map((x) => euro(x.saldo)), extra = rij[3].saldo - rij[0].saldo;
  const uitleg = [`**Start.** In de kassa van de fabrikant zit ${s[0]}.`,
    `**Aankoop hout.** De fabrikant koopt hout van de houthakker en betaalt ${euro(r.aExcl)} voor het hout en ${euro(r.aBtw)} btw. Er gaat dus ${euro(r.aIncl)} uit de kassa. Het saldo daalt van ${s[0]} naar ${s[1]}.`,
    `**Verkoop skateboard.** De fabrikant verkoopt het skateboard aan de winkel en ontvangt ${euro(r.vExcl)} voor het skateboard en ${euro(r.vBtw)} btw. Er komt dus ${euro(r.vIncl)} in de kassa. Het saldo stijgt van ${s[1]} naar ${s[2]}.`,
    `**Btw naar overheid.** De fabrikant ontving ${euro(r.vBtw)} btw en betaalde zelf ${euro(r.aBtw)} btw. Het verschil, ${euro(r.door)}, gaat naar de overheid. Het saldo daalt van ${s[2]} naar ${s[3]}.`];
  const stopOk = () => S().antw["stap6.stop"]?.v === "nee", nogOk = openKlaar("stap6.nog", true), aantal = () => (KIJK || (stopOk() && nogOk()) ? 4 : stopOk() ? 3 : Math.min(3, S().scherm["stap6.moment"] || 1));
  const vak = h("div", {}), vragen = h("div", {}), knop = h("button", { type: "button", class: "knop", onclick: () => { S().scherm["stap6.moment"] = aantal() + 1; Werk.bewaar(); teken(); } }, "Toon het volgende moment");
  const teken = () => {
    const n = aantal();
    const m = Reken.kassa(G.kassastart.voorbeeld, r)[n - 1];
    leeg(vak, kassaTabel(rij.slice(0, n)), h("h3", {}, "Van wie is het geld in de kassa?"), tweeVakken("de fabrikant", euro(m.eigen), euro(m.potje), ["Nog geen btw.", "De fabrikant betaalde al btw. Die gaat er straks af.", "Dit moet nog naar de overheid.", "Alles is doorgestort."][n - 1]), n === 3 && strook(r.vExcl, r.tarief), h("h3", {}, "Wat verandert er?"), lijst(uitleg.slice(0, n), "ol")); knop.hidden = n >= 3;
    if (n >= 3 && !vragen.firstChild) vragen.append(achtereen(
      { klaar: stopOk, maak: () => kaart({ klas: "stop" }, keuze({ id: "stap6.stop", q: `Stop! In moment 3 zit er ${s[2]} in de kassa. Is al dit geld van de fabrikant?`, opties: [["ja", "Ja"], ["nee", "Nee"]], juist: "nee", goed: "Nee, niet al dit geld is van de fabrikant.", fout: "Kijk naar de kolom met de btw. Voor wie is dat geld?" })) },
      openStuk({ id: "stap6.nog", q: "Wat moet er nog gebeuren?", rijen: 2, model: `De btw moet nog naar de overheid: ${euro(r.vBtw)} − ${euro(r.aBtw)} = **${euro(r.door)}**. Kijk in de tabel: er kwam een rij bij.` }),
      { klaar: () => oefAf("stap6.meer"), maak: () => kaart({}, oefening({ id: "stap6.meer", vraag: "Hoeveel heeft de fabrikant nu meer dan in het begin?", algemeen: "Vergelijk het laatste saldo met het startbedrag.", velden: [{ k: "x", label: "Extra in de kassa", kleur: "groen", antw: extra }], oplossing: [`${s[3]} − ${s[0]} = **${euro(extra)}**`] })) },
      openStuk({ id: "stap6.stemt", q: `Met wat stemt die ${euro(extra)} overeen?`, rijen: 2, model: `Met de toegevoegde waarde van de fabrikant: ${euro(r.vExcl)} − ${euro(r.aExcl)} = **${euro(r.waarde)}**.` }),
      { klaar: () => S().antw["stap6.kostopbrengst"]?.v === "nee", maak: () => kaart({}, keuze({ id: "stap6.kostopbrengst", q: "Is de btw een kost of een opbrengst geweest voor de fabrikant?", opties: [["kost", "Ja, een kost"], ["opbrengst", "Ja, een opbrengst"], ["nee", "Nee"]], juist: "nee", goed: "De btw kwam binnen en ging weer buiten. De fabrikant werd er niet rijker en niet armer van.", fout: "Kijk naar het laatste saldo. Zit er nog btw in de kassa?" })) }));
  };
  vragen.addEventListener("voortgang", teken);
  teken();
  return [kaart({ titel: "De kassa van de fabrikant" }, p("We volgen de kassa van de skateboardfabrikant. Het [[saldo]] is het geld dat in de kassa zit. Bekijk moment per moment wat er verandert."), vak, h("div", { class: "knoppen" }, knop)), vragen];
}

function schemaOefening() {
  const rij = [["Betaalt btw bij aankoop?", ["Ja", "Nee"], "Ja", "Ja"], ["Mag die btw afgetrokken worden?", ["Ja", "Nee"], "Nee", "Ja"], ["Ontvangt btw bij verkoop?", ["Ja", "Nee"], "Nee", "Ja"], ["Is btw een kost?", ["Ja: drager van de btw", "Nee: doorgeefluik"], "Ja: drager van de btw", "Nee: doorgeefluik"], ["Is btw een opbrengst?", ["Ja", "Nee", "Niet van toepassing"], "Niet van toepassing", "Nee"]];
  const veld = (kant, i) => ({ k: kant + i, soort: "keuze", lijst: true, label: rij[i][0], opties: rij[i][1], antw: rij[i][kant === "c" ? 2 : 3], ook: kant === "c" && i === 4 ? "Nee" : null });
  const ids = rij.map((_, i) => i);
  return { id: "stap6.schema", titel: "Naast elkaar: consument en onderneming", vraag: "Vul het schema in.", algemeen: "Denk terug aan jouw kassa. Bleef er btw over? En kreeg de consument iets terug?",
    velden: ids.flatMap((i) => [veld("c", i), veld("o", i)]),
    opmaak: (e) => h("div", { class: "kostschema" }, h("div", { class: "vak w" }, h("h3", {}, "De portemonnee: consument"), ids.map((i) => h("div", { class: "vraag" }, e["c" + i]))), h("div", { class: "vak w" }, h("h3", {}, "De kassa: onderneming"), ids.map((i) => h("div", { class: "vraag" }, e["o" + i])))),
    oplossing: rij.map(([q, , c, o], i) => `${q} Consument: **${c}**${i === 4 ? " (of **Nee**)" : ""}. Onderneming: **${o}**`), goed: "Consument: drager van de btw. Onderneming: doorgeefluik." };
}

function legUitScherm() {
  const v = S().antw.voorspel, vorm = h("div", {}), doos = h("div", {});
  const teksten = { vertel: ["Vertel het in één minuut aan een medeleerling of je leerkracht. Een kaartje met vier trefwoorden mag.", "Mijn vier trefwoorden"], teken: ["Teken de weg van het geld op papier en licht je tekening kort toe aan iemand.", "Dit zeg ik bij mijn tekening"], schrijf: ["Schrijf het in drie of vier zinnen en beantwoord daarna één mondelinge vraag.", "Mijn uitleg"] };
  const uitleg = () => {
    const toon = () => { const k = S().antw["stap6.vorm"]?.v; leeg(vorm, k ? [p(teksten[k][0]), open({ id: "stap6.uitleg", q: teksten[k][1], rijen: k === "schrijf" ? 6 : 3, hulp: ["Bij de aankoop betaalt de onderneming … btw. Die mag de onderneming …", "Bij de verkoop ontvangt de onderneming … btw. Die moet …", "Daarom is btw voor de onderneming geen …", "Bij de consument is dat anders, want …"] }), p("Is er niemand vrij? Neem jezelf één minuut op. Later luistert er iemand naar."),
      h("details", { "data-mag": "" }, h("summary", {}, "Voor wie luistert (mag, moet niet)"), p("Stel één extra vraag. Geef daarna een medal en een mission."),
        [["En als de winkel niets verkoopt aan klanten, wat gebeurt er dan met de btw die de winkel betaalde?", "Die mag de winkel nog steeds aftrekken of terugvragen."], ["Waarom mag jij als consument de btw niet aftrekken?", "Je verkoopt niet door: bij jou stopt de keten."]].map(([q, a]) => h("details", {}, h("summary", {}, q), p("Mogelijk antwoord, pas na de uitleg openen: " + a))),
        open({ id: "stap6.medal", q: "Medal: “Dit legde je sterk uit: …”", rijen: 2, optioneel: true }), open({ id: "stap6.mission", q: "Mission: “Je uitleg wordt nog sterker als je ook …”", rijen: 2, optioneel: true }))] : ""); };
    const kz = kaart({ titel: "Leg het uit" }, p("**Voor wie is btw een kost, en voor wie niet? Hoe komt dat?** Gebruik cijfers uit jouw kassa."), keuze({ id: "stap6.vorm", q: "Kies hoe je het uitlegt:", opties: [["vertel", "Vertel"], ["teken", "Teken"], ["schrijf", "Schrijf"]] }), vorm);
    kz.addEventListener("voortgang", (e) => { if (!vorm.contains(e.target)) toon(); });
    toon();
    return kz;
  };
  const ai = () => { const rt = R("stap6"), m = (t) => (rt === "samen" ? h("mark", {}, t) : t); return kaart({ titel: "Verbeter de AI" }, p("Een leerling vroeg aan AI of btw een kost is voor een winkel. Dit was het antwoord:"),
    h("div", { class: "chat" }, "“", m("Ja, btw is een kost voor de winkel."), " De winkel betaalt btw aan de leverancier ", m("en krijgt die nooit terug."), " ", m("De btw die klanten betalen, is een opbrengst, waardoor de winkel er meestal toch iets aan verdient."), "”"),
    rt === "samen" && p("De foute stukken zijn onderstreept."), rt === "duwtje" && p("Er zitten drie fouten in."), open({ id: "stap6.chat", q: "Zoek de fouten en verbeter ze.", rijen: 5, model: [h("div", {}, lijst(["Btw is geen kost voor de winkel.", "De winkel mag de betaalde btw aftrekken.", "De ontvangen btw is geen opbrengst, want ze moet worden doorgestort. Dus verdient de winkel er niets aan."])), "Klopt jouw verbetering? Pas ze aan waar nodig."], modelKnop: "Vergelijk met de oplossing" })); };
  const toonKeuze = () => { const k = S().antw["stap6.kies"]?.v; leeg(doos, KIJK ? [ai(), uitleg()] : k === "ai" ? ai() : k === "uitleg" ? uitleg() : ""); };
  const kies = keuze({ id: "stap6.kies", q: "Wat doe jij?", opties: [["ai", "Ik verbeter een fout antwoord van AI"], ["uitleg", "Ik leg het zelf uit"]], onder: true });
  kies.addEventListener("voortgang", toonKeuze); toonKeuze();
  return [kaart({ titel: "Jouw voorspelling" }, h("p", {}, "Is btw een kost voor de onderneming? Bij de start koos je: ", vet(v?.t || "nog niets"), ". Zou je nu hetzelfde kiezen?"), kies),
    h("details", {}, h("summary", {}, "Hier letten we op"), niveauTabel(), lijst(Inhoud.controle)), doos];
}
function beterScherm(r) {
  const b = { betaald: euro(r.aBtw), ontvangen: euro(r.vBtw), door: euro(r.door) }, eerder = S().antw["stap6.kies"]?.v === "ai" ? antwoord("stap6.chat") : antwoord("stap6.uitleg");
  return [achtereen({ klaar: gekozen("stap6.zwak"), maak: () => kaart({ titel: "Zoek je zwakste punt" }, eerder && h("div", {}, p("Dit schreef je:"), h("blockquote", {}, eerder)), keuze({ id: "stap6.zwak", q: "Welk punt ontbreekt nog, of kan duidelijker?", opties: Inhoud.controle.map((t, i) => [String(i), plat(t)]), onder: true })) },
    { klaar: openKlaar("stap6.poging2", true), maak: () => kaart({}, open({ id: "stap6.poging2", q: "Verbeter enkel dat ene punt. Dit zeg ik nu:", rijen: 3, model: C().model6(b), modelKnop: "Vergelijk met een voorbeeld" })) },
    () => kaart({ titel: "Waar sta jij?" }, niveauTabel(), keuze({ id: "stap6.niveau", q: "Waar sta jij nu?", opties: Inhoud.niveaus.map(([n]) => [n, n]) }), open({ id: "stap6.nodig", q: "Wat heb je nodig voor het volgende niveau?", rijen: 2, optioneel: true })))];
}

const OPDRACHT = {
  A: { klaar: () => oefAf("stap7.a." + productNaam()) && openKlaar("stap7.a1", true)() && !!antwoord("stap7.a2"), maak: () => { const a = C().opdrachtA, id = "stap7.a." + productNaam();
    const o = a.echt ? { vraag: `Pukkelpop gaf echte prijzen voor een dagticket: ${euro(a.echt[0].incl)} met 6% btw en ${euro(a.echt[1].incl)} met 12% btw. Bereken bij allebei de prijs excl. btw. Rond af op de cent.`, velden: a.echt.map((e, i) => ({ k: "e" + i, label: `Excl. btw, bij ${e.tarief}%`, kleur: "groen", antw: e.excl, fout: (w) => Reken.fouten.terug(w, { totaal: e.incl, tarief: e.tarief }) })), oplossing: a.echt.map((e) => `${euro(e.incl)} ÷ ${100 + e.tarief} × 100 = **${euro(e.excl)}**`) }
      : { vraag: `De prijs was ${euro(a.nu)} incl. ${a.van}% btw (${a.noot}). Zonder btw is dat ${euro(a.was)}. Stel dat het tarief stijgt naar ${a.naar}%. Rond af op de cent.`, velden: [{ k: "s", label: `Prijs incl. ${a.naar}% btw, als de prijs stijgt`, kleur: "blauw", antw: a.straks, fout: (w) => Reken.fouten.totaal(w, { prijs: a.was, tarief: a.naar }) }, { k: "z", label: "Prijs excl. btw, als de klant evenveel blijft betalen", kleur: "groen", antw: a.zelfdeExcl, fout: (w) => Reken.fouten.terug(w, { totaal: a.nu, tarief: a.naar }) }],
        oplossing: [`Prijs stijgt: ${euro(a.was)} + ${a.naar}% = ${euro(a.was)} + ${euro(btwVan(a.was, a.naar))} = **${euro(a.straks)}**`, `Klant betaalt evenveel: ${euro(a.nu)} ÷ ${100 + a.naar} × 100 = **${euro(a.zelfdeExcl)}**, in plaats van ${euro(a.was)}`] };
    return [kaart({ titel: "A. Wat doet de ondernemer met de prijs?" }, p(`Het tarief stijgt van ${a.van}% naar ${a.naar}%. De ondernemer kan de prijs verhogen, of de prijs gelijk houden.`), oefening({ id, plan: 3, goed: "Je ziet nu het verschil tussen een hogere prijs en minder overhouden.", ...o })),
      kaart({}, open({ id: "stap7.a1", q: "Wie voelt de verhoging als de prijs stijgt? En als de prijs gelijk blijft?", model: "Als de prijs stijgt: de klant. Als de prijs gelijk blijft: de ondernemer, want die houdt minder over." }), open({ id: "stap7.a2", q: "Wat zou jij doen als ondernemer? Waarom?" }))]; } },
  B: { klaar: () => [1, 2, 3].every((n) => antwoord("stap7.b" + n)), maak: () => { const link = Instel.nu.terzake.link; return [link && kaart({ titel: "B. Kijk of lees" }, p("Kies: bekijk het fragment van Terzake, of lees de sketch eronder. Allebei mag ook."), h("h3", {}, "Kijk: Terzake over de tarieven"), p("Zelfs politici twijfelen over de tarieven. Speel mee: weet jij het?"),
      p("Terzake vergelijkt in een winkel de btw-tarieven van verschillende producten. Daarna krijgen politici die producten voorgelegd. Zouden zij het juist hebben? Het gaat ook over een voorstel om 21% naar 22% te verhogen voor de begroting."),
      h("p", {}, h("a", { class: "knop tweede", ...naarBuiten(link) }, "Bekijk het fragment", nieuwTabblad())), h("p", { class: "klein" }, "Kijktijd: 4 min 38 s.")),
    kaart({ titel: link ? "Lees: Eén préparé, alstublieft" : "B. Eén préparé, alstublieft" }, p("Deze sketch is verzonnen. Ze gaat over het plan dat niet doorging: vers en kort houdbaar zou 12% worden, langer houdbaar bleef 6%."), h("div", { class: "sketch" }, ["**Klant:** Een broodje préparé, alstublieft.", "**Verkoper:** Welke? Die van 12% of die van 6%?", "**Klant:** Wat is het verschil?", "**Verkoper:** In die van 6% doe ik wat extra bewaarmiddelen.", "**Klant:** Dus de verse is duurder?", "**Verkoper:** Ik verkoop broodjes. De logica is van de overheid."].map((t) => p(t)))),
    kaart({}, [link ? "Welk probleem zie je in de sketch of in het fragment?" : "Welk probleem zie je in de sketch?", "Wat is lastig voor de ondernemer als er veel verschillende tarieven zijn?", "Bedenk zelf een absurd voorbeeld uit jouw context."].map((q, i) => open({ id: "stap7.b" + (i + 1), q, rijen: 2 })))]; } },
  C: { klaar: () => gekozen("stap7.c")() && !!antwoord("stap7.c1") && !!antwoord("stap7.c2"), maak: () => kaart({ titel: "C. Jij bent minister" }, p("Kies één hervorming en verdedig ze tegenover een klasgenoot. Dit zijn voorstellen, geen beslissingen."), keuze({ id: "stap7.c", q: "Welke hervorming kies je?", onder: true, opties: [["9", "6% en 12% samenvoegen tot één tarief van 9%"], ["22", "21% verhogen naar 22%"], ["0", "Basisproducten zoals groenten en fruit naar 0%"]] }),
    Instel.nu.terzake.link && h("p", { class: "klein" }, "Over 21% verhogen naar 22% gaat het ook in ", h("a", naarBuiten(Instel.nu.terzake.link), "het fragment van Terzake", nieuwTabblad()), "."),
    open({ id: "stap7.c1", q: "Wie merkt ze het meest?", hulp: "Ik kies voor …, omdat …" }), open({ id: "stap7.c2", q: "Wat antwoord je aan iemand die het niet eens is?", hulp: "Iemand kan zeggen dat …, maar …" })) },
};

/* ---------- Eindquiz ---------- */
const QUIZ = (() => { const f = G.fiets, t = f.tarief, vb = btwVan(f.verkoop, t), ab = btwVan(f.aankoop, t), fact = { lijn: "1 fiets", excl: f.aankoop, tarief: t };
  const verhaal = `De winkel koopt een fiets voor ${euro(f.aankoop)} en verkoopt hem voor ${euro(f.verkoop)}, allebei excl. 21% btw.`, tar = ["0%", "6%", "12%", "21%"];
  return {
    Starter: [
      { id: "quiz.1", nr: 1, terug: 2, vraag: "Som de vier btw-tarieven op.", velden: [{ k: "v", soort: "vier", label: "De vier tarieven" }] },
      { id: "quiz.2", nr: 2, terug: 2, goed: "Je kunt een tarief opzoeken.", vraag: "Zoek op in de tariefwijzer: welk tarief geldt voor een nieuwe fiets? En voor een fietsherstelling (werkuren)?", beeld: () => tariefwijzer(), velden: [{ k: "n", soort: "keuze", lijst: true, label: "Nieuwe fiets", opties: tar, antw: "21%" }, { k: "h", soort: "keuze", lijst: true, label: "Fietsherstelling", opties: tar, antw: "6%" }] },
      { id: "quiz.3", nr: 3, terug: 1, goed: Inhoud.plannen[1].goed, vraag: `${verhaal} Bereken de toegevoegde waarde.`, velden: [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: f.verkoop - f.aankoop }] },
      { id: "quiz.4", nr: 4, terug: 2, goed: Inhoud.plannen[2].goed, vraag: `${verhaal} Bereken de btw op de verkoop en de prijs incl. btw.`, velden: [{ k: "b", label: "Btw op de verkoop", kleur: "rood", antw: vb }, { k: "i", label: "Prijs incl. btw", kleur: "blauw", antw: f.verkoop + vb }] },
      { id: "quiz.5", nr: 5, terug: 4, goed: Inhoud.plannen[4].goed, vraag: "Duid op de aankoopfactuur de maatstaf van heffing, het btw-bedrag en het totaal aan.", velden: [mk.begrippen(fact, ["incl", "maatstaf", "btw"])], opmaak: (e) => e.plaats },
      { id: "quiz.6", nr: 6, terug: 6, vraag: "Voor wie is de btw een kost? Leg uit in één zin.", velden: [{ k: "w", soort: "keuze", label: "De btw is een kost voor", opties: ["De winkel", "De klant", "Allebei"], antw: "De klant" }], model: "Voor de klant. Die kan de btw niet aftrekken." }],
    "In ontwikkeling": [
      { id: "quiz.7", nr: 7, terug: 1, vraag: "Geef twee voorbeelden van hoe een fietsenwinkel waarde toevoegt. Waarom betalen klanten daarvoor?", model: "Bijvoorbeeld: advies, een proefrit, afstellen of service." },
      { id: "quiz.8", nr: 8, terug: 3, goed: Inhoud.plannen[3].goed, vraag: `Een helm kost ${euro(f.helm)} incl. 21% btw. Wat is de prijs excl. btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(f.helm, t) }] },
      { id: "quiz.9", nr: 9, terug: 5, vraag: `${verhaal} Hoeveel btw stort de winkel door voor deze fiets?`, goed: Inhoud.plannen[5].goed, velden: [{ k: "d", label: "Door te storten", kleur: "rood", antw: vb - ab }] }],
    Gevorderd: [
      { id: "quiz.10", nr: 10, terug: 6, goed: Inhoud.plannen[6].goed, vraag: `${verhaal} De kassa start met ${euro(f.kassa)}. Hoeveel zit erin na aankoop, verkoop en doorstorten? Hoeveel van dat geld is dan nog btw?`, velden: [{ k: "k", label: "In de kassa", antw: f.kassa + f.verkoop - f.aankoop }, { k: "p", label: "Daarvan is nog btw", kleur: "rood", antw: 0 }] },
      { id: "quiz.11", nr: 11, terug: 6, vraag: `“De btw kost de winkel ${euro(ab)} en de klant ${euro(vb)}.” Klopt dat? Leg uit met de bedragen.`, model: `Enkel voor de klant. De winkel trekt de ${euro(ab)} af en stort de rest (${euro(vb - ab)}) door.` }],
  }; })();
const niveauGehaald = (n) => QUIZ[n].every((q) => toetsJuist(q.id));
function niveauStand(n) {
  const el = h("div", { role: "status" }), teken = () => leeg(el, h("p", {}, vet(n + ": "), niveauGehaald(n) ? "gehaald." : "nog niet gehaald. Je mag de vragen die nog niet lukten, opnieuw proberen."));
  const luister = () => { if (el.isConnected) teken(); else document.removeEventListener("voortgang", luister); };
  setTimeout(() => document.addEventListener("voortgang", luister)); teken();
  return el;
}
