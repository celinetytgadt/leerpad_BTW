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
  /* In één keer van excl. naar incl. */
  direct(id, prijs, t, meer = {}) {
    const uit = inclVan(prijs, t), regel = [`Prijs incl. btw = ${mk.ineens(prijs, t)}`];
    return { id, plan: 2, algemeen: "Prijs incl. btw = prijs excl. btw × (100 + btw-tarief) ÷ 100", velden: [{ k: "incl", label: "Prijs incl. btw", kort: true, antw: uit, fout: (w) => Reken.fouten.totaal(w, { prijs, tarief: t }) }], oplossing: regel, opmaak: (e) => schema(regel, [e.incl]), ...meer };
  },
  ineens: (prijs, t) => `${euro(prijs)} × (100 + ${t}) ÷ 100 = ${euro(prijs)} × ${Reken.getal(100 + t)} = **${euro(inclVan(prijs, t))}**`,
  terug(id, totaal, t, meer = {}, vorm = {}) {
    const e = exclVan(totaal, t), x = { totaal, tarief: t }, som = `${euro(totaal)} ÷ (100 + ${t}) × 100 =`;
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
  h("tbody", {}, Object.entries(G.tabel3).map(([t, prijs]) => h("tr", {}, h("th", { scope: "row" }, t + "%"), h("td", {}, euro(prijs)), h("td", {}, e ? h("span", { class: "bewerking" }, euro(prijs), e["d" + t], " × 100 = ", e["x" + t]) : rijk(`${euro(prijs)} ÷ (100 + ${t}) × 100 = **${euro(exclVan(prijs, Number(t)))}**`)))))));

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

/* Schermen die in stap 1 tot 5 gelijk zijn */
const schermStart = (nr, vraag, velden, oplossing) => ({ id: "route", titel: "Kies je route", klaar: routeKlaar("stap" + nr),
  maak: () => achtereen({ maak: () => kaart({ titel: "Startvraag" }, startvraag("stap" + nr, { vraag, velden, oplossing })), klaar: startKlaar("stap" + nr) }, () => routekeuze("stap" + nr, nr > 1 ? "stap" + (nr - 1) : null)) });
const schermOefenen = (nr, stukken) => ({ id: "oefenen", titel: "Oefenen", klaar: () => stukken().every((s) => typeof s === "function" || !s.klaar || s.klaar()),
  maak: () => [routewissel("stap" + nr), achtereen(...stukken().map((s) => { const f = typeof s === "function" ? { maak: s } : s; return { ...f, maak: () => { const n = f.maak(); return n.matches(".kaart, :has(> .kaart)") ? n : kaart({}, n); } }; }))] });
const schermCheck = (nr, versies) => ({ id: "check", titel: KEN, zonderHulp: true, klaar: () => !!S().klaar["stap" + nr], maak: (snel) => stapcheck(nr, versies, snel) });

/* ---------- Uitgewerkte voorbeelden bij Samen op weg ---------- */
const voorbeelden = {
  1: () => uitgewerkt(`Een bakker koopt ingrediënten voor ${euro(G.bakker1.aankoop)} en verkoopt taarten voor ${euro(G.bakker1.verkoop)}.`, lijst(mk.waarde("", G.bakker1).oplossing, "ol")),
  2: () => { const prijs = C().stap2.voorbeeld; return h("div", {}, uitgewerkt(`${C().wat2} ${euro(prijs)} excl. ${C().tarief}% btw.`, schema(mk.btw("", prijs, C().tarief).oplossing)), kaart({}, strook(prijs, C().tarief))); },
  3: () => uitgewerkt("Een product kost € 121 incl. 21% btw.", schema(mk.terug("", 12100, 21, {}, { tot: 2 }).oplossing)),
};

/* ---------- Bedrijfskolom: de tabel stap voor stap ---------- */
/* Eén vraag tegelijk. De volgende komt pas als deze klaar is en de leerling zelf verder klikt. */
function stapper(sleutel, stappen) {
  if (KIJK) return h("div", {}, stappen.map((s, i) => kaart({ titel: `Vraag ${i + 1} van ${stappen.length}` }, s.maak())));
  const el = h("div", { class: "kaart" }), eerste = stappen.findIndex((s) => !s.klaar());
  let n = Math.min(S().scherm[sleutel] || 0, eerste < 0 ? stappen.length - 1 : eerste);
  const ga = (d) => { n += d; S().scherm[sleutel] = n; Werk.bewaar(); teken(); el.querySelector("h2").focus(); };
  const vorige = h("button", { type: "button", class: "knop tweede", onclick: () => ga(-1) }, "Vorige vraag"), volgende = h("button", { type: "button", class: "knop", onclick: () => ga(1) }, "Volgende vraag");
  const knoppen = () => { vorige.hidden = n === 0; volgende.hidden = n === stappen.length - 1 || !stappen[n].klaar(); };
  const teken = () => { leeg(el, leesKnop(() => el), h("h2", { tabindex: "-1" }, `Vraag ${n + 1} van ${stappen.length}`), stappen[n].maak(), h("div", { class: "knoppen wissel" }, vorige, volgende)); knoppen(); };
  el.addEventListener("voortgang", knoppen);
  teken();
  return el;
}
const stapperKlaar = (stappen) => stappen.every((s) => s.klaar());
/* Een vraag van de stapper. Na de uitgewerkte oplossing staat er bij wie je hulp kunt vragen. hulp: extra oefening na een fout. */
const vraagStap = (o, hulp) => ({ klaar: () => oefAf(o.id), maak: () => {
  const onder = h("div", {}), el = h("div", {}, oefening(o), onder); let staat = "";
  const kijk = () => { const s = S().oef[o.id], nu = s?.s === "getoond" ? "expert" : hulp && s && (s.n > 1 || (s.n === 1 && !s.s)) ? "hulp" : "";
    if (nu === staat) return; staat = nu;
    leeg(onder, hulp && nu && h("div", { class: "hulpvraag" }, oefening(hulp)), nu === "expert" && p("Begrijp je niet waar je fout zit? Spreek dan de expert aan. Je mag ook verder werken ondertussen.")); };
  el.addEventListener("voortgang", kijk); kijk();
  return el;
} });

const KETENDEEL = {
  aankoop: ["aExcl", "aBtw", "aIncl"], verkoop: ["vExcl", "vBtw", "vIncl"], waarde: ["waarde"], door: ["door"],
};
/* De invulvelden voor een deel van de tabel, vanaf een bepaalde schakel. */
function ketenVelden(kol, deel, vanaf = 0) {
  return KETENDEEL[deel].flatMap((k) => kol.flatMap((s, i) => {
    if (i < vanaf || s[k] === undefined) return [];
    const koop = deel === "aankoop", x = { prijs: koop ? s.aExcl : s.vExcl, tarief: koop ? kol[i - 1]?.tarief : s.tarief };
    const fout = { Btw: (w) => Reken.fouten.btwbedrag(w, x), Incl: (w) => Reken.fouten.totaal(w, x), aarde: (w) => i ? Reken.fouten.waarde(w, { verkoop: s.vExcl, aankoop: s.aExcl, was: "was de aankoop" }) : null, oor: (w) => Reken.fouten.doorstorten(w, { ontvangen: s.vBtw, betaald: s.aBtw, wie: "deze onderneming" }) }[k.slice(1)];
    return [{ k: k + i, label: `${plat(KETENRIJEN.find((r) => r[0] === k)[2])}, ${plat(s.naam).toLowerCase()}`, kort: true, antw: s[k], fout: x.tarief || !koop ? fout : null }];
  }));
}
const ketenSom = (kol, deel, vanaf = 0) => kol.slice(vanaf).filter((s) => s[KETENDEEL[deel][0]] !== undefined).map((s) => {
  const i = kol.indexOf(s), bedrag = (e, b, t, tarief) => `${euro(e)} excl. btw. Btw-bedrag: ${euro(e)} × ${tarief} ÷ 100 = **${euro(b)}**. Incl. btw: ${euro(e)} + ${euro(b)} = **${euro(t)}**`;
  return `${s.naam}: ` + (deel === "aankoop" ? (s.aExcl ? bedrag(s.aExcl, s.aBtw, s.aIncl, kol[i - 1].tarief) : "koopt niets aan, dus overal **€ 0**") : deel === "verkoop" ? bedrag(s.vExcl, s.vBtw, s.vIncl, s.tarief)
    : deel === "waarde" ? `${euro(s.vExcl)} − ${euro(s.aExcl)} = **${euro(s.waarde)}**` : `${euro(s.vBtw)} − ${euro(s.aBtw)} = **${euro(s.door)}**`);
});

function skateStappen() {
  const sk = Inhoud.skateboard, kol = ketenKolommen(sk), { door, waarde } = Reken.keten(sk), id = (x) => "stap5.skate." + x;
  /* bekend = bij hoeveel schakels het bedrag voor de overheid al ingevuld is */
  const tabel = (e, delen, bekend = 0) => ketenTabel("Skateboard", sk, { delen, cel: (k, i) => e?.[k + i] || (k === "door" && i >= bekend ? "" : null) });
  const alles = ["verkoop", "aankoop", "resultaat"];
  const btwVraag = (k, i, tekst) => ({ k, label: tekst, antw: k === "ont" ? kol[i].vBtw : kol[i].aBtw });
  const rest = (e, ...weg) => h("div", { class: "velden onder" }, weg.map((k) => e[k]));
  const deur = (i) => ketenVelden(kol, "door").filter((f) => f.k === "door" + i);
  const verschil = (i) => ({ k: "ver", label: "Verschil", antw: kol[i].door, fout: deur(i)[0].fout });
  const f = kol[1], w = kol[2];
  return [
    vraagStap({ id: id("aankoop"), plan: 2, titel: "Hoeveel betalen ze bij aankoop?", vraag: "Vul de bedragen aan: excl. btw, btw-bedrag en incl. btw. Betaalt iemand niets? Vul dan 0 in.", algemeen: "Lees het verhaal hierboven nog eens. Van wie koopt deze schakel, en voor hoeveel?", velden: ketenVelden(kol, "aankoop"), oplossing: ketenSom(kol, "aankoop"), opmaak: (e) => tabel(e, ["aankoop"]) }),
    vraagStap({ id: id("verkoop"), plan: 2, titel: "Hoeveel betalen ze bij verkoop?", vraag: "Vul de bedragen aan: excl. btw, btw-bedrag en incl. btw.\n**Tip:** als de fabrikant koopt voor € 20 bij de houthakker, betekent dit dat de houthakker het verkoopt voor € 20.", algemeen: "Kijk bij de volgende schakel. Wat betaalt die bij de aankoop?", velden: ketenVelden(kol, "verkoop"), oplossing: ketenSom(kol, "verkoop"), opmaak: (e) => tabel(e, ["verkoop", "aankoop"]) }),
    vraagStap({ id: id("waarde"), plan: 1, titel: "Hoeveel is de toegevoegde waarde?", vraag: "Vul aan in de tabel.", velden: ketenVelden(kol, "waarde"), oplossing: ketenSom(kol, "waarde"), opmaak: (e) => tabel(e, alles) }),
    { klaar: openKlaar(id("opvallen"), true), maak: () => [tabel(null, alles), open({ id: id("opvallen"), q: "Wat valt je op?", rijen: 2, model: `Tel alle toegevoegde waarden op: ${kol.slice(0, 3).map((s) => euro(s.waarde)).join(" + ")} = **${euro(waarde)}**. Dat is precies de prijs excl. btw die jij betaalt.` })] },
    vraagStap({ id: id("hout1"), plan: 5, titel: "De houthakker", q: "De houthakker: ontvangen en betaalde btw", vraag: "De btw is een belasting, dus moeten de ondernemingen die betalen aan de overheid. Laten we dit schakel per schakel bekijken. Je kan de antwoorden uit de tabel halen.", algemeen: "Kijk in de kolom van de houthakker, bij de rode rijen.", velden: [btwVraag("ont", 0, "Hoeveel btw heeft ze ontvangen bij de verkoop?"), btwVraag("bet", 0, "Hoeveel btw heeft ze betaald bij de aankoop?")],
      oplossing: [`Ontvangen bij de verkoop: **${euro(kol[0].vBtw)}**`, `Betaald bij de aankoop: **${euro(0)}**`], opmaak: (e) => h("div", {}, rest(e, "ont", "bet"), tabel(e, alles)) }),
    vraagStap({ id: id("hout2"), plan: 5, titel: "De houthakker", q: "De houthakker: btw naar de overheid", vraag: `Verschil: ${euro(kol[0].vBtw)} − ${euro(0)} = **${euro(kol[0].door)}**.\nZij mag dat geld niet bijhouden en moet het doorstorten naar de overheid. Vul dit aan in de tabel.`, velden: deur(0), oplossing: ketenSom(kol, "door").slice(0, 1), opmaak: (e) => tabel(e, alles) }),
    vraagStap({ id: id("fabrikant"), plan: 5, titel: "De fabrikant", vraag: "Ook de fabrikant moet het verschil doorstorten naar de overheid. Vul aan, ook in de tabel.", algemeen: "Kijk in de kolom van de fabrikant, bij de rode rijen.", velden: [btwVraag("ont", 1, "Hoeveel btw heeft hij ontvangen bij de verkoop?"), btwVraag("bet", 1, "Hoeveel btw heeft hij betaald bij de aankoop?"), verschil(1), ...deur(1)],
      oplossing: [`Ontvangen bij de verkoop: **${euro(f.vBtw)}**`, `Betaald bij de aankoop: **${euro(f.aBtw)}**`, `Verschil: ${euro(f.vBtw)} − ${euro(f.aBtw)} = **${euro(f.door)}**`, `In de tabel, bij btw naar overheid: **${euro(f.door)}**`], opmaak: (e) => h("div", {}, rest(e, "ont", "bet", "ver"), tabel(e, alles, 1)) }),
    vraagStap({ id: id("winkel"), titel: "De winkelier", vraag: "En de winkelier, hoeveel betaalt die aan de overheid? Vul aan in de tabel.", algemeen: "Beantwoord eerst de vragen onder de tabel. Verbeter daarna je antwoord in de tabel.", plan: 5, velden: deur(2), oplossing: ketenSom(kol, "door").slice(2), opmaak: (e) => tabel(e, alles, 2) },
      { id: id("winkelhulp"), plan: 5, titel: "Zo vind je het", q: "De winkelier: ontvangen en betaalde btw", velden: [btwVraag("ont", 2, "Hoeveel btw heeft de winkelier ontvangen bij de verkoop?"), btwVraag("bet", 2, "Hoeveel btw heeft de winkelier betaald bij de aankoop?"), verschil(2)], opmaak: (e) => rest(e, "ont", "bet", "ver"),
        oplossing: [`Ontvangen bij de verkoop: **${euro(w.vBtw)}**`, `Betaald bij de aankoop: **${euro(w.aBtw)}**`, `Verschil: ${euro(w.vBtw)} − ${euro(w.aBtw)} = **${euro(w.door)}**`] }),
    { klaar: openKlaar(id("jij"), true), maak: () => [tabel(null, alles, 3), open({ id: id("jij"), q: "En jij? Wat doe jij met de btw?", rijen: 2, model: `Niets. Jij moet die gewoon betalen aan de winkelier. Dit maakt deel uit van de prijs. Je betaalt ${euro(kol[3].aIncl)}.` })] },
    vraagStap({ id: id("totaal"), titel: "Hoeveel heeft de overheid dan gekregen in totaal?", algemeen: "Tel de onderste rij van de tabel op.", velden: [{ k: "t", label: "Totaal voor de overheid", kleur: "rood", antw: door }], oplossing: [`${kol.slice(0, 3).map((s) => euro(s.door)).join(" + ")} = **${euro(door)}**`],
      goed: `Dat is exact 21% van de toegevoegde waarde, ${euro(waarde)}. De overheid krijgt het volledige bedrag via de verschillende schakels in de bedrijfskolom.`, opmaak: (e) => h("div", {}, rest(e, "t"), tabel(null, alles, 3)) }),
  ];
}
const skateScherm = () => { const x = Inhoud.skateverhaal; return [kaart({ titel: "Het pad van een skateboard", klas: "uitleg" }, p(x.intro), lijst(x.schakels), p(x.tarief)), stapper("stap5.skate", skateStappen())]; };

/* Dezelfde tabel voor de eigen context. De route bepaalt hoeveel schakels al ingevuld zijn. */
function ketenStappen(route) {
  const keten = C().keten, kol = ketenKolommen(keten), vanaf = { samen: 2, duwtje: 1, kracht: 0 }[route], id = (x) => `stap5.${productNaam()}.${x}.${route}`, samen = route === "samen";
  const tabel = (e, delen) => ketenTabel(C().ketenTitel, keten, { delen, cel: (k, i) => e[k + i] });
  const maak = (deel, delen, meer) => ({ id: id(deel), velden: ketenVelden(kol, deel, vanaf), oplossing: ketenSom(kol, deel, vanaf), opmaak: (e) => tabel(e, delen), ...meer });
  const laatste = { id: id("resultaat"), plan: 5, titel: "Toegevoegde waarde en btw naar de overheid", vraag: "Vul de onderste twee rijen aan." + (samen ? "\nToegevoegde waarde = verkoopprijs − aankoopprijs\nBtw naar overheid = ontvangen btw − betaalde btw" : ""), velden: [...ketenVelden(kol, "waarde", vanaf), ...ketenVelden(kol, "door", vanaf)], oplossing: [...ketenSom(kol, "waarde", vanaf).map((r) => "Toegevoegde waarde. " + r), ...ketenSom(kol, "door", vanaf).map((r) => "Btw naar overheid. " + r)], opmaak: (e) => tabel(e, ["verkoop", "aankoop", "resultaat"]) };
  const formule = samen ? "\nBtw-bedrag = prijs excl. btw × btw-tarief ÷ 100" : "", hint = route === "duwtje" ? ["Wat de ene schakel betaalt, ontvangt de vorige schakel."] : null;
  return [
    vraagStap(maak("aankoop", ["aankoop"], { plan: 2, titel: "Hoeveel betalen ze bij aankoop?", vraag: "Vul de lege vakken aan. Let op het tarief van de verkoper." + formule, algemeen: "Van wie koopt deze schakel, en voor hoeveel? Welk tarief gebruikt die verkoper?", hints: hint })),
    vraagStap(maak("verkoop", ["verkoop", "aankoop"], { plan: 2, titel: "Hoeveel betalen ze bij verkoop?", vraag: "Vul de lege vakken aan." + formule, algemeen: "Kijk bij de volgende schakel. Wat betaalt die bij de aankoop?", hints: hint })),
    reeksStuk(laatste, G.extra5.map((x, i) => mk.door(`stap5.extra${i}`, x)), 5),
  ];
}
const ketenVerhaal = () => kaart({ titel: C().ketenTitel, klas: "uitleg" }, lijst(C().keten.map((s, i) => `**${plat(s.naam)}** verkoopt ${i === C().keten.length - 1 ? "aan jou" : "aan de volgende schakel"} voor ${euro(s.verkoop)} excl. ${s.tarief}% btw.${i ? "" : " In dit voorbeeld koopt die zelf niets aan."}`)));

/* ---------- Kassa van de laatste schakel ---------- */
function kassaStukken(route) {
  const r = Reken.keten(C().keten).laatste, m = Reken.kassa(G.kassastart.eigen, r), basis = `stap6.${productNaam()}.`;
  const uit = "Uit de kassa", inn = "In de kassa";
  const acties = [
    null,
    { titel: "2. Aankoop betalen", vraag: `De onderneming betaalt haar aankoop: ${euro(r.aIncl)}, inclusief btw. Zonder btw was dat ${euro(r.aExcl)}.`, kant: uit, splits: `App: ${euro(-r.aExcl)} bij het eigen geld en ${euro(-r.aBtw)} bij het btw-potje.`, op: [`Aankoop: ${euro(r.aIncl)} = ${euro(r.aExcl)} zonder btw + ${euro(r.aBtw)} btw`] },
    { titel: "3. Verkoop ontvangen", vraag: `De onderneming ontvangt van haar klanten: ${euro(r.vIncl)}, inclusief btw. Zonder btw was dat ${euro(r.vExcl)}.`, kant: inn, splits: `App: ${euro(r.vExcl)} bij het eigen geld en ${euro(r.vBtw)} bij het btw-potje.`, op: [`Verkoop: ${euro(r.vIncl)} = ${euro(r.vExcl)} zonder btw + ${euro(r.vBtw)} btw`] },
    { titel: "4. Btw doorstorten", vraag: "De onderneming stort het btw-potje door aan de overheid.", kant: uit, splits: `App: ${euro(-r.door)} bij het btw-potje. Het eigen geld verandert niet.`, op: [`Het potje van ${euro(r.door)} gaat naar de overheid`] },
  ];
  const vak = (i) => ({ titel: i ? acties[i].titel : "1. Start", ...m[i] });
  const stap = (i) => {
    const a = acties[i], id = `${basis}moment${i}.${route}`;
    return stuk({ id, plan: 6, titel: a.titel, q: a.titel, vraag: a.vraag,
      velden: [{ k: "kant", soort: "keuze", label: "Waar gaat dit geld naartoe?", opties: [inn, uit], antw: a.kant },
        { k: "eigen", label: "Eigen geld na " + a.titel.slice(3).toLowerCase(), kort: true, antw: m[i].eigen }, { k: "potje", label: "Btw-potje na " + a.titel.slice(3).toLowerCase(), kort: true, min: true, antw: m[i].potje }],
      oplossing: [...a.op, `Eigen geld: **${euro(m[i].eigen)}**`, `Btw-potje: **${euro(m[i].potje)}**`], goed: `In de kassa zit nu ${euro(m[i].samen)}.`,
      opmaak: (e) => h("div", {}, e.kant, route === "samen" && p(a.splits.replace("App: ", "Zo splits je het bedrag: ")), i === 1 && p("Gaat het potje onder nul? Zet dan een minteken voor het bedrag."), h("div", { class: "kassas" }, m.slice(0, i).map((_, j) => kassaVak(vak(j))), kassaVak({ titel: a.titel, eigen: e.eigen, potje: e.potje, samen: S().oef[id]?.s ? m[i].samen : "?" }))) });
  };
  return [
    route === "kracht" && raadStuk({ id: basis + "voorspel", q: "Voorspel eerst: hoeveel zit er op het einde in elk vakje?", velden: [{ k: "e", label: "Eigen geld", kleur: "groen" }, { k: "p", label: "Btw-potje", kleur: "rood", min: true }] }),
    stap(1), stap(2),
    { maak: () => kaart({ klas: "stop" }, keuze({ id: basis + "stop", q: `Stop! Er zit ${euro(m[2].samen)} in de kassa. Is al dit geld van de onderneming?`, opties: [["ja", "Ja"], ["nee", "Nee"]], juist: "nee", goed: `Het btw-potje, ${euro(m[2].potje)}, is voor de overheid.`, fout: "Kijk naar het btw-potje. Voor wie is dat geld?" })), klaar: () => S().antw[basis + "stop"]?.v === "nee" },
    stap(3),
    stuk({ id: `${basis}extra`, plan: 6, algemeen: "Vergelijk het eigen geld op het einde met het bedrag bij de start.", titel: "Vergelijk met de start", vraag: `De kassa startte met ${euro(m[0].samen)}. Hoeveel zit er nu extra in?`, velden: [{ k: "x", label: "Extra in de kassa", kleur: "groen", antw: r.waarde }], oplossing: [`${euro(m[3].samen)} − ${euro(m[0].samen)} = **${euro(r.waarde)}**`], goed: `De toegevoegde waarde uit stap 1 was ook ${euro(r.waarde)}.` }),
    route === "kracht" && openStuk({ id: basis + "verschil", q: "Vergelijk met je voorspelling. Hoe verklaar je het verschil?" }),
  ].filter(Boolean);
}

const herhaalKeuzes = { 1: [["waarde", "Toegevoegde waarde"], ["tarieven", "Tarieven"], ["btw", "Btw berekenen"]], 2: [["btw", "Btw berekenen"], ["terug", "Terugrekenen"], ["factuur", "Factuur"], ["kolom", "Bedrijfskolom"]] };
const HERHAALSTAP = { waarde: 1, tarieven: 2, btw: 2, terug: 3, factuur: 4, kolom: 5 };
/* Wat de leerling koos om te herhalen: [[sleutel, naam], ...]. Bewaard als "waarde,btw". */
const herhaalGekozen = (les) => { const g = (S().herhaal["les" + les] || "").split(","); return herhaalKeuzes[les].filter(([k]) => g.includes(k)); };
const naarStap = (nr, tekst) => [p(tekst), h("button", { type: "button", class: "knop tweede", onclick: () => App.naar("stap" + nr) }, `Naar stap ${nr} in het pad`)];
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
    tarieven: () => Object.entries(Inhoud.contexten).filter(([id]) => id !== productNaam()).map(([id, c]) => ({ ...opzoekOefening(i(id + "2"), c.opzoeken.filter(([n]) => n !== "Krant")), vraag: "Welk tarief hoort bij deze goederen en diensten?" })),
  }[keuzeId]();
}
function opzoekOefening(id, rijen) {
  return { id, vraag: "Als je twijfelt, doe maar een gokje.", algemeen: "Zoek het product op in de tariefwijzer. Kijk ook of je het meeneemt of ter plaatse gebruikt.", bijFout: () => tariefwijzer(true),
    velden: rijen.map(([naam, t], n) => ({ k: "t" + n, soort: "keuze", lijst: true, label: naam, opties: ["0%", "6%", "12%", "21%"], antw: t + "%" })), oplossing: rijen.map(([naam, t]) => `${naam}: **${t}%**`) };
}
const herhaalScherm = (les) => kaart({ titel: "Wil je nog iets herhalen voor de volgende les?" }, h("fieldset", {}, h("legend", { class: "gewoon" }, "Duid het dan hier aan, zodat je dit sneller terugvindt."), h("div", { class: "opties" }, herhaalKeuzes[les].map(([k, naam]) => h("label", { class: "optie" },
  h("input", { type: "checkbox", value: k, checked: herhaalGekozen(les).some((x) => x[0] === k), onchange: (e) => { const g = new Set(herhaalGekozen(les).map((x) => x[0])); e.target.checked ? g.add(k) : g.delete(k); S().herhaal["les" + les] = [...g].join(","); Werk.bewaar(); App.teken(`input[value=${k}]`); } }), h("span", {}, naam))))),
  herhaalGekozen(les).length > 0 && h("button", { type: "button", class: "knop tweede", onclick: () => App.ga(`herhaal/${les}`) }, "Toon de oefeningen"));
const bewaarKaart = () => kaart({ titel: "Klaar voor vandaag? Bewaar je werk." }, p("Je krijgt een bestand in je map Downloads. Daarmee kun je later verder, ook op een andere computer."), h("button", { type: "button", class: "knop", onclick: () => App.download() }, "Bewaar mijn werk"));

/* ---------- Alle onderdelen ---------- */
const ONDERDELEN = [
  { id: "start", les: 1, min: 8, titel: "Start: kies je nieuws", schermen: () => [
    { id: "kies", titel: "Kies", klaar: () => !!S().context, maak: () => [p("Btw is vaak in het nieuws. Kies het nieuws dat jou het meest interesseert."),
      h("div", { class: "drie twee" }, Object.keys(Inhoud.contexten).map((id) => kaart({ klas: id === S().context ? "gekozen" : "" }, nieuwsbeeld(id), h("h2", {}, Instel.nu.artikels[id].titel),
        h("button", { type: "button", class: "knop", "data-c": id, "aria-pressed": String(id === S().context), onclick: () => { S().context = id; Werk.bewaar(); App.teken(`[data-c=${id}]`); } }, id === S().context ? "Gekozen" : "Kies dit nieuws"))))] },
    { id: "nieuws", titel: "Je nieuws", klaar: altijd, maak: () => [nieuwskaart(productNaam(), A()),
      kaart({ titel: "Drie vragen" }, p("Weet je iets niet? Dat is oké. Laat het open, je komt er in stap 7 op terug."), NIEUWSVRAGEN.map((q, i) => open({ id: "nieuws" + i, q, rijen: 2 })))] }] },

  { id: "voorspel", les: 1, min: 6, titel: "Voorspel en bekijk je doelen", schermen: () => [
    { id: "voorspel", titel: "Voorspel", klaar: () => gekozen("voorspel")() && !!antwoord("voorspel.waarom"), maak: () => [kaart({ klas: "uitleg" }, p("Bijna alles wat je koopt, bevat [[btw]]. Als klant betaal je die mee aan de kassa. Maar ook de winkel betaalt btw als ze zelf iets aankoopt.")),
      kaart({}, keuze({ id: "voorspel", q: "Wat denk jij: is btw een kost voor de onderneming?", opties: [["ja", "Ja"], ["nee", "Nee"], ["weetniet", "Ik weet het niet"]] }), open({ id: "voorspel.waarom", q: "Waarom denk je dat?", rijen: 2 }))] },
    { id: "doelen", titel: "Je doelen", klaar: altijd, maak: () => [kaart({ titel: "Na dit leerpad kun je:" }, Inhoud.doelen.map((d) => h("div", { class: "doelgroep" }, lijst(d.kan), p(d.zodat))), p("**Waarom leer je dit?** Hierna leer je de boekhouding van een onderneming. Daar kom je btw op bijna elke factuur tegen, en moet je weten van wie dat geld is. Hoe beter je het btw-systeem snapt, hoe sneller je het boekhoudsysteem doorhebt."))] }] },

  { id: "stap1", nr: 1, les: 1, min: 15, titel: "Toegevoegde waarde", schermen: () => [
    { id: "denk", titel: "Denkvraag", klaar: openKlaar("stap1.denk"), maak: () => kaart({ titel: "Denkvraag" }, p("Alle prijzen in stap 1 zijn zonder btw."), open({ id: "stap1.denk", q: C().denk1 })) },
    { id: "uitleg", titel: "Uitleg", klaar: altijd, maak: () => [kaart({ klas: "uitleg" }, p("De onderneming doet iets waardoor het product meer waard wordt voor jou. " + C().doet), p("Die extra waarde heet de **toegevoegde waarde**."), p("**Toegevoegde waarde = verkoopprijs − aankoopprijs**")),
      kaart({}, waardeSom(C().stap1, C().som))] },
    schermStart(1, G.start1.vraag, [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: G.start1.verkoop - G.start1.aankoop }], `${euro(G.start1.verkoop)} − ${euro(G.start1.aankoop)} = ${euro(G.start1.verkoop - G.start1.aankoop)}.`),
    schermOefenen(1, () => { const r = R("stap1"), x = C().stap1, n = G.naaister1, o = G.omgekeerd1; return [
      r === "samen" && voorbeelden[1],
      r === "samen" && stuk(mk.waarde("stap1.naaister", n, { titel: "Half ingevuld", vraag: `Een naaister koopt stof voor ${euro(n.aankoop)} en verkoopt een jurk voor ${euro(n.verkoop)}. Vul aan.`, opmaak: (e) => h("div", { class: "somrij" }, h("span", {}, euro(n.verkoop)), "−", e.a, "=", e.w),
        velden: [{ k: "a", label: "Aankoopprijs", kort: true, antw: n.aankoop }, { k: "w", label: "Toegevoegde waarde", kort: true, antw: n.verkoop - n.aankoop, fout: (w) => Reken.fouten.waarde(w, n) }] })),
      r === "kracht" && stuk({ id: "stap1.omgekeerd", plan: 1, titel: "Omgekeerd probleem", vraag: `Een onderneming voegt ${euro(o.waarde)} waarde toe en verkoopt voor ${euro(o.verkoop)}. Voor hoeveel kocht ze aan?`, velden: [{ k: "a", label: "Aankoopprijs", kleur: "groen", antw: o.verkoop - o.waarde }], oplossing: [`Verkoopprijs − aankoopprijs = toegevoegde waarde`, `${euro(o.verkoop)} − aankoopprijs = ${euro(o.waarde)}`, `Aankoopprijs: ${euro(o.verkoop)} − ${euro(o.waarde)} = **${euro(o.verkoop - o.waarde)}**`] }),
      reeksStuk(mk.waarde(`stap1.${productNaam()}`, x, { titel: C().naam, hints: r === "duwtje" ? ["Welke prijs betaalt de onderneming? Welke prijs betaalt de klant?"] : null }), G.extra1.map((e, i) => mk.waarde(`stap1.extra${i}`, e)), 1)].filter(Boolean); }),
    { id: "eigen", titel: "Eigen voorbeelden", klaar: () => ["stap1.eigen0", "stap1.eigen1"].every((i) => antwoord(i)), maak: () => [kaart({ titel: "Twee eigen voorbeelden" }, p("Kies twee ondernemingen die je zelf kent, liefst uit je eigen buurt. Ze mogen niet over je gekozen nieuws gaan. Schrijf telkens op: wat de onderneming aankoopt, wat ze ermee doet, en waarom jij daarvoor wilt betalen.")),
      [0, 1].map((i) => kaart({}, open({ id: "stap1.eigen" + i, q: `Voorbeeld ${i + 1}`, hulp: "… koopt …, … dat, en daarom betaal ik graag meer." }))),
      kaart({ titel: "Overleg", klas: "uitleg" }, p("Lees je voorbeelden voor aan iemand. Wat doet die onderneming waardoor jij meer wilt betalen? Pas je voorbeeld aan als het nog niet duidelijk is. Is er niemand vrij? Overloop dan dit lijstje. Heb je dit genoteerd in je antwoorden hierboven?"), lijst(["Staat er een aankoop in?", "Doet de onderneming er iets mee?", "Staat er waarom jij betaalt?"]))] },
    schermCheck(1, G.check1.map((x) => ({ vraag: x.vraag, velden: mk.waarde("", x).velden, uitwerking: () => lijst(mk.waarde("", x).oplossing, "ol") })))] },

  { id: "stap2", nr: 2, les: 1, min: 22, titel: "Btw en de tarieven", schermen: () => [
    { id: "naam", titel: "De naam", klaar: altijd, maak: () => [kaart({ titel: "De naam", klas: "uitleg" }, p("Btw betekent **belasting op de toegevoegde waarde**. Je weet nu wat [[toegevoegde waarde]] is. Btw is de belasting die daarop geheven wordt. Met dat geld betaalt de overheid mee aan bijvoorbeeld scholen, wegen en ziekenhuizen."), p("Hoe dat precies werkt als er meerdere ondernemingen na elkaar komen, ontdek je in stap 5.")), filmpje()] },
    { id: "denk", titel: "Denkvraag", klaar: openKlaar("stap2.denk", true), maak: () => kaart({ titel: "Denkvraag" }, open({ id: "stap2.denk", q: "Je koopt een brood en een smartphone. Wat heeft het laagste btw-tarief, denk je? Waarom zou de overheid dat zo kiezen?", model: "Het brood. Basisbehoeftes hebben meestal het laagste tarief." })) },
    { id: "tarieven", titel: "De vier tarieven", klaar: () => oefAf(`stap2.zoek2.${productNaam()}`), maak: () => [kaart({ titel: "De vier tarieven" }, tariefTabel()), achtereen({ maak: () => kaart({ titel: "Welk tarief hoort bij deze goederen en diensten?" }, oefening(opzoekOefening(`stap2.zoek2.${productNaam()}`, C().opzoeken))), klaar: () => oefAf(`stap2.zoek2.${productNaam()}`) },
      () => kaart({ klas: "uitleg" }, p("**Wat valt je op?** Hetzelfde eten kan een ander tarief krijgen, afhankelijk van waar je het eet.")))] },
    { id: "uitleg", titel: "Btw berekenen", klaar: altijd, maak: () => { const { prijs, tarief: t } = G.uitleg2, b = btwVan(prijs, t); return [kaart({ klas: "uitleg", titel: "Van exclusief (excl.) naar inclusief (incl.) btw" },
      p("De prijs die de ondernemer wil ontvangen voor het product is de prijs [[exclusief btw]].\nDaar moet de btw op berekend worden.\nDe prijs exclusief btw + het btw-bedrag is het bedrag [[inclusief btw]]. Dat is de prijs die de klant moet betalen."),
      p("We korten deze woorden vaak af.\n**Excl.** = exclusief (btw nog niet toegevoegd)\n**Incl.** = inclusief (btw wel toegevoegd)"),
      p(`Je berekent het zo voor een concertticket met ${t}% btw:`),
      formule([["Prijs excl. btw", "", euro(prijs)], ["Btw-bedrag", "prijs excl. btw × btw-tarief ÷ 100", `${euro(prijs)} × ${t} ÷ 100 = **${euro(b)}**`], ["Prijs incl. btw", "prijs excl. btw + btw-bedrag", `${euro(prijs)} + ${euro(b)} = **${euro(prijs + b)}**`]]),
      p("Je kan ook de tussenstap overslaan:"),
      formule([["Prijs excl. btw", "", euro(prijs)], ["Prijs incl. btw", "prijs excl. btw × (100 + btw-tarief) ÷ 100", mk.ineens(prijs, t)]])), kaart({}, strook(prijs, t))]; } },
    schermStart(2, G.start2.vraag, [{ k: "b", label: "6% van € 200", kleur: "rood", antw: btwVan(G.start2.prijs, 6) }], "6% van € 200 = € 200 × 6 ÷ 100 = € 12."),
    schermOefenen(2, () => { const r = R("stap2"), t = C().tarief, x = C().stap2, id = productNaam(), u = Instel.nu.unizoOpdracht; return [
      () => h("p", { class: "klein" }, A().label),
      r === "samen" && voorbeelden[2],
      r === "kracht" && stuk({ id: `stap2.factor.${id}`, plan: 2, algemeen: "Hoeveel procent is de prijs mét btw?", titel: "In één bewerking", vraag: `Zoek een manier om de prijs incl. ${t}% btw in **één** bewerking te vinden. Met welk getal doe je de prijs excl. btw maal?`, velden: [{ k: "f", label: "Prijs excl. btw maal", eenheid: "×", antw: 100 + t }], oplossing: [`De prijs incl. btw is 100% + ${t}% = ${100 + t}%`, `${100 + t}% is ${100 + t} ÷ 100 = ${Reken.getal(100 + t)}`, `Dus: prijs excl. btw **× ${Reken.getal(100 + t)}**`] }),
      r === "kracht" && openStuk({ id: "stap2.waarom", q: "Waarom werkt die manier?" }),
      /* Een volgende oefening komt enkel als de vorige niet meteen juist was. */
      (() => { const alle = [r === "samen" && mk.btw(`stap2.half.${id}`, x.half, t, { titel: C().naam, vraag: zinPrijs(x.half) }, { gegeven: 1 }),
        mk.btw(`stap2.zelf.${id}`, x.zelf, t, { titel: C().naam, vraag: zinPrijs(x.zelf), hints: r === "duwtje" ? Inhoud.plannen[2].stappen.slice(1) : null }), ...x.extra.map((e, i) => mk.btw(`stap2.extra${i}.${id}`, e, t, { vraag: zinPrijs(e) }))].filter(Boolean);
        return reeksStuk(alle[0], alle.slice(1), 2); })(),
      r === "samen" && stuk(mk.direct(`stap2.direct.${id}`, x.direct, t, { titel: "In één keer", vraag: `${C().wat2} ${euro(x.direct)} excl. ${t}% btw.\nBereken nu meteen de prijs incl. btw, zonder tussenstap.\n**Prijs incl. btw = prijs excl. btw × (100 + btw-tarief) ÷ 100**` })),
      r === "kracht" && u.tonen && u.link && { maak: () => kaart({ titel: "Welke bron klopt?" }, h("p", {}, "Zoek het tarief voor een hotel op bij ", h("a", { href: u.link, target: "_blank", rel: "noopener noreferrer" }, "UNIZO"), " en vergelijk met de tariefwijzer. In de gewone lijst van UNIZO staat nog 6%, met verderop een update over 12%."), tariefwijzer(), open({ id: "stap2.unizo", q: "Welke bron klopt vandaag, en hoe kom je daarachter?", model: "Kijk naar de datum." })), klaar: openKlaar("stap2.unizo", true) }].filter(Boolean); }),
    schermCheck(2, G.check2.map((x) => ({ vraag: x.vraag, velden: [{ k: "i", label: "Prijs incl. btw", kort: true, antw: inclVan(x.prijs, x.tarief) }], opmaak: (e) => schema(["Prijs incl. btw = ?"], [e.i]),
      uitwerking: () => [schema(mk.btw("", x.prijs, x.tarief).oplossing), p(`Of zonder tussenstap: ${mk.ineens(x.prijs, x.tarief)}`)] })))] },

  { id: "terugblik1", les: 1, min: 4, titel: "Terugblik", schermen: () => [
    { id: "vragen", titel: "Zonder terug te kijken", zonderHulp: true, klaar: () => ["tb1.1", "tb1.3"].every(toetsGedaan) && !!antwoord("tb1.2"), maak: () => [
      toetsvraag({ id: "tb1.1", nr: 1, tweedeKans: true, terug: 2, vraag: "Som de vier btw-tarieven op.", velden: [{ k: "v", soort: "vier", label: "De vier tarieven" }] }),
      kaart({}, h("p", { class: "klein" }, vet("Vraag 2")), open({ id: "tb1.2", q: "Geef een voorbeeld van toegevoegde waarde dat je nog niet gebruikte.", criteria: ["Staat er een aankoop in?", "Doet de onderneming er iets mee?", "Staat er waarom jij betaalt?"] })),
      toetsvraag({ id: "tb1.3", nr: 3, tweedeKans: true, terug: 2, vraag: "Een lamp kost € 70 excl. btw, het tarief is 21%. Hoeveel betaal je?", velden: [{ k: "i", label: "Je betaalt", kleur: "blauw", antw: inclVan(G.lamp.prijs, 21) }] })] },
    { id: "kijk", titel: "Kijk terug", klaar: altijd, maak: () => [kaart({ titel: "Kijk terug" }, open({ id: "tb1.zeker", q: "Bij welke vraag was je zeker, maar klopte het niet? Wat dacht je toen?", rijen: 2 }), open({ id: "tb1.route", q: "Paste de route die je koos?", rijen: 2 })), herhaalScherm(1),
      kaart({ klas: "uitleg" }, p("**Slim leren:** test jezelf morgen nog eens, zonder te spieken. Iets terug proberen te vinden in je hoofd werkt beter dan het herlezen.")), bewaarKaart()] }] },

  { id: "fris2", les: 2, min: 5, titel: "Even opfrissen!", schermen: () => [
    { id: "vragen", titel: "Drie vragen", zonderHulp: true, klaar: () => ["fr2.1", "fr2.2", "fr2.3"].every(toetsGedaan), maak: () => { const x = G.fris2; return [
      toetsvraag({ id: "fr2.1", nr: 1, bijFout: () => opfrisOefeningen("fris2.waarde", "waarde"), vraag: `Een onderneming koopt voor ${euro(x.aankoop)} en verkoopt voor ${euro(x.verkoop)}. Hoeveel waarde voegt ze toe?`, velden: [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: x.verkoop - x.aankoop }] }),
      toetsvraag({ id: "fr2.2", nr: 2, bijFout: () => [tariefwijzer(true), opfrisOefeningen("fris2.tarieven", "tarieven")], vraag: "Welk tarief hoort bij: een boek, een jas, een maaltijd op restaurant?", velden: [["boek", "Een boek", "6%"], ["jas", "Een jas", "21%"], ["resto", "Een maaltijd op restaurant", "12%"]].map(([k, label, antw]) => ({ k, label, antw, soort: "keuze", lijst: true, opties: ["0%", "6%", "12%", "21%"] })) }),
      toetsvraag({ id: "fr2.3", nr: 3, bijFout: () => opfrisOefeningen("fris2.btw", "btw"), vraag: `Een jas kost ${euro(x.jas)} excl. 21% btw. Hoeveel betaal je?`, velden: [{ k: "i", label: "Je betaalt", kleur: "blauw", antw: inclVan(x.jas, 21) }] })]; } }] },

  { id: "stap3", nr: 3, les: 2, min: 12, titel: "Terugrekenen", schermen: () => [
    { id: "denk", titel: "Denkvraag", klaar: openKlaar("stap3.denk"), maak: () => kaart({ titel: "Denkvraag" }, p("Een product kost € 121 inclusief 21% btw.\nSam trekt 21% af van € 121 en komt uit op € 95,59.\nMaar zonder btw kost het product € 100."), open({ id: "stap3.denk", q: "Wat deed Sam fout?" })) },
    { id: "uitleg", titel: "Uitleg", klaar: altijd, maak: () => [kaart({ klas: "uitleg" }, p("Sam nam 21% van de verkeerde prijs.\nDe 21% werd berekend op de prijs **zonder** btw.\nDe prijs [[inclusief btw]] is dus geen 100%, maar 121%."), p(`Zo reken je terug voor het concertticket uit stap 2, met ${G.uitleg2.tarief}% btw:`),
      (({ prijs, tarief: t }) => formule([["Prijs incl. btw", "", euro(inclVan(prijs, t))], ["Prijs excl. btw", "prijs incl. btw ÷ (100 + btw-tarief) × 100", `${euro(inclVan(prijs, t))} ÷ (100 + ${t}) × 100 = ${euro(inclVan(prijs, t))} ÷ ${Reken.getal(100 + t)} = **${euro(prijs)}**`]]))(G.uitleg2)), kaart({}, strook(G.uitleg2.prijs, G.uitleg2.tarief, { terug: true }))] },
    schermStart(3, G.start3.vraag, [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(G.start3.totaal, G.start3.tarief) }], "€ 31,80 ÷ (100 + 6) × 100 = € 30."),
    schermOefenen(3, () => { const r = R("stap3"), t = C().tarief, x = C().stap3, id = productNaam(), z = G.zwembril3; return [
      r === "samen" && (() => { const k = voorbeelden[3](); k.append(terugTabel()); return k; }),
      r === "samen" && stuk(mk.terug("stap3.zwembril", z.totaal, 21, { titel: "Half ingevuld", vraag: `Een zwembril kost ${euro(z.totaal)} incl. 21% btw.\nBereken de prijs excl. btw.` }, { gegeven: 1, tot: 2 })),
      r === "kracht" && stuk({ id: "stap3.tabel", plan: 3, titel: "Stel zelf de tabel op", vraag: "Vul voor elk tarief in door welk getal je deelt, en wat de prijs excl. btw is.",
        velden: Object.entries(G.tabel3).flatMap(([q, prijs]) => [{ k: "d" + q, label: `Delen door, bij ${q}%`, eenheid: "÷", kort: true, antw: (100 + Number(q)) * 100 }, { k: "x" + q, label: `Prijs excl. ${q}% btw`, kort: true, antw: exclVan(prijs, Number(q)) }]),
        opmaak: terugTabel,
        oplossing: Object.entries(G.tabel3).map(([q, prijs]) => `${q}%: ${euro(prijs)} ÷ (100 + ${q}) × 100 = **${euro(exclVan(prijs, Number(q)))}**`) }),
      r === "kracht" && stuk({ id: `stap3.factor.${id}`, plan: 3, titel: "In één bewerking", vraag: `Zoek een manier om de prijs excl. btw in **één** bewerking te vinden, bij ${t}% btw. Door welk getal deel je de prijs incl. btw?`, velden: [{ k: "f", label: "Prijs incl. btw gedeeld door", eenheid: "÷", antw: 100 + t }], oplossing: [`÷ (100 + ${t}) × 100`, `is hetzelfde als delen door ${100 + t} ÷ 100 = ${Reken.getal(100 + t)}`, `Dus: prijs incl. btw **÷ ${Reken.getal(100 + t)}**`] }),
      reeksStuk(mk.terug(`stap3.zelf.${id}`, x.zelf, t, { titel: C().naam, vraag: zinTerug(x.zelf), hints: r === "duwtje" ? ["Hoeveel procent is de prijs mét btw?", () => terugTabel()] : null }), x.extra.map((e, i) => mk.terug(`stap3.extra${i || ""}.${id}`, e, t, { vraag: zinTerug(e) })), 3),
      () => kaart({ klas: "uitleg" }, p("**Controleer jezelf.** Tel de btw weer op bij je antwoord. Kom je opnieuw uit op de prijs inclusief btw?"))].filter(Boolean); }),
    schermCheck(3, G.check3.map((x) => ({ vraag: x.vraag, velden: [{ k: "e", label: "Prijs excl. btw", kort: true, antw: exclVan(x.totaal, x.tarief) }], opmaak: (e) => schema(["Prijs excl. btw = ?"], [e.e]), uitwerking: () => schema(mk.terug("", x.totaal, x.tarief, {}, { tot: 2 }).oplossing) })))] },

  { id: "stap4", nr: 4, les: 2, min: 10, titel: "De factuur", schermen: () => [
    { id: "denk", titel: "Denkvraag", klaar: openKlaar("stap4.denk", true), maak: () => kaart({ titel: "Denkvraag" }, p("Als jij iets koopt, krijg je een kasticket. Maar ook de winkel koopt aan, en krijgt daar een document voor. Dit document heet de factuur."), open({ id: "stap4.denk", q: "Welke drie bedragen verwacht je daarop?", model: "Prijs zonder btw, btw, prijs met btw." })) },
    { id: "uitleg", titel: "Uitleg", klaar: altijd, maak: () => [kaart({ klas: "uitleg" }, p("Als een onderneming iets koopt van een andere onderneming, krijgt ze een [[factuur]]. Daarop staat precies hoeveel btw ze betaalt."), p("De [[maatstaf van heffing]] is het bedrag waarop de btw berekend wordt. In dit leerpad is dat altijd het bedrag [[exclusief btw]].")), kaart({}, factuurMetUitleg(G.skatefactuur))] },
    schermStart(4, "Op een factuur staat € 100 en daaronder 21% btw, € 21. Welk bedrag betaalt de koper?", [{ k: "i", label: "De koper betaalt", kleur: "blauw", antw: 12100 }], "€ 100 + € 21 = € 121."),
    schermOefenen(4, () => { const r = R("stap4"), f = C().factuur, id = productNaam(), x = G.foutefactuur, b = btwVan(x.excl, x.tarief);
      const opl = [`Bedrag excl. btw en maatstaf van heffing: allebei bij **${euro(f.excl)}**`, `Btw-bedrag: bij **${euro(btwVan(f.excl, f.tarief))}**`, `Bedrag incl. btw: bij **${euro(inclVan(f.excl, f.tarief))}**`];
      const eerste = r === "kracht"
        ? { id: "stap4.fout", plan: 4, titel: "Er zit een fout in deze factuur", vraag: "Zoek ze en verbeter ze. Vul de juiste bedragen in.", beeld: () => factuur(x), velden: [{ k: "btw", label: "Juist btw-bedrag", kleur: "rood", antw: b, fout: (w) => w === x.tarief * 100 && b !== x.tarief * 100 ? Reken.fouten.btwbedrag(w, x) : null }, { k: "incl", label: "Juist te betalen", kleur: "blauw", antw: x.excl + b }], oplossing: [`Maatstaf van heffing: ${euro(x.excl)}`, `Btw: 21% van ${euro(x.excl)} = **${euro(b)}**`, `Te betalen: ${euro(x.excl)} + ${euro(b)} = **${euro(x.excl + b)}**`] }
        : { id: `stap4.plaats.${id}.${r}`, plan: 4, titel: "De factuur van jouw context", q: "Zet de vier begrippen op de factuur", vraag: "Zet de vier begrippen op de juiste plaats.", velden: [mk.begrippen(f), ...(r === "duwtje" ? [{ k: "klopt", soort: "keuze", label: "Reken de btw na. Klopt ze?", opties: ["Ja", "Nee"], antw: "Ja" }] : [])], opmaak: (e) => h("div", {}, e.plaats, e.klopt),
          oplossing: [...opl, ...(r === "duwtje" ? [`De btw klopt: ${f.tarief}% van ${euro(f.excl)} is ${euro(btwVan(f.excl, f.tarief))}`] : [])] };
      return [reeksStuk(eerste, G.extra4.map((e, i) => mk.factuur(`stap4.extra${i}`, e)), 4),
        r === "kracht" && openStuk({ id: "stap4.uitleg", q: "Wat ging er mis bij die foute factuur?", model: "De btw werd berekend op € 121 in plaats van op € 100. Juist: € 21 en € 121." }),
        { maak: () => kaart({ titel: "Denkvraag" }, r === "kracht" && factuur(f), open({ id: "stap4.waarom21", q: C().vraag21, model: C().waarom21 })), klaar: openKlaar("stap4.waarom21", true) }].filter(Boolean); }),
    schermCheck(4, G.check4.map((f) => ({ q: `Factuur ${f.verkoper} aan ${f.koper}`, vraag: "Vul de ontbrekende bedragen in en zet de vier begrippen op de juiste plaats.", velden: [...mk.factuurvelden(f), mk.begrippen(f)], opmaak: (e) => e.plaats, uitwerking: () => factuurMetUitleg(f) })))] },

  { id: "stap5", nr: 5, les: 2, min: 22, titel: "De bedrijfskolom", schermen: () => [
    { id: "denk", titel: "Denkvraag", klaar: openKlaar("stap5.denk"), maak: () => kaart({ titel: "Denkvraag" }, p("Je betaalt € 121 aan de winkel voor een skateboard. Dat is € 100 voor het skateboard zelf en € 21 btw.\nBedenk: de winkel betaalde zelf ook btw, toen ze het skateboard aankocht."), open({ id: "stap5.denk", q: "Stort de winkel die € 21 helemaal door aan de overheid, denk je?" })) },
    { id: "uitleg", titel: "Uitleg", klaar: altijd, maak: () => kaart({ klas: "uitleg" }, p("In stap 1 keek je naar één onderneming. Maar een product gaat meestal door meerdere handen.\nAlle ondernemingen na elkaar, van grondstof tot [[consument]], vormen de [[bedrijfskolom]]."), p("Elke onderneming **ontvangt btw** van haar klant en **betaalt btw** aan haar leverancier.\nDe btw die ze betaalde, mag ze [[aftrekken]].\nAlleen het verschil stort ze door aan de overheid."), p("**Door te storten = ontvangen btw − betaalde btw**")) },
    { id: "skate", titel: "Het skateboard", klaar: () => KIJK || stapperKlaar(skateStappen()), maak: skateScherm },
    schermStart(5, G.start5.vraag, [{ k: "d", label: "Door te storten", kleur: "rood", antw: G.start5.ontvangen - G.start5.betaald }], "€ 30 − € 12 = € 18."),
    schermOefenen(5, () => { const r = R("stap5"), stappen = ketenStappen(r); return [
      ketenVerhaal,
      r === "kracht" && raadStuk({ id: `stap5.voorspel.${productNaam()}`, q: "Voorspel: hoeveel btw ontvangt de overheid in totaal?", velden: [{ k: "t", label: "Totaal voor de overheid", kleur: "rood" }], na: "Controleer het straks in de tabel." }),
      { maak: () => stapper(`stap5.${productNaam()}.${r}`, stappen), klaar: () => stapperKlaar(stappen) }].filter(Boolean); }),
    { id: "ontdek", titel: "Ontdekvragen", klaar: () => ["stap5.o1", "stap5.o2", "stap5.o3", "stap5.oextra." + productNaam()].every((i) => openKlaar(i, true)()) && S().antw["stap5.soort"]?.v === "indirecte" && !!antwoord("stap5.want"), maak: () => achtereen(
      () => kaart({}, ketenTabel(C().ketenTitel, C().keten)),
      ...[["stap5.o1", "Tel alle toegevoegde waarden op. Waar zie je dat bedrag nog?", "Het is de verkoopprijs excl. btw aan de consument."], ["stap5.o2", "Tel alle btw op die naar de overheid gaat. Waar zie je dat bedrag nog?", "Het is de btw die de consument betaalt."], ["stap5.o3", "Alle ondernemingen storten btw door. Wie heeft ze uiteindelijk echt betaald?", "De consument."], ["stap5.oextra." + productNaam(), C().extra5.vraag, C().extra5.model]].map(([id, q, model]) => openStuk({ id, q, model, rijen: 2 })),
      () => kaart({ titel: "Conclusie", klas: "uitleg" }, p("Elke onderneming stort een stukje van de btw door. De consument betaalt het volledige bedrag en kan niets aftrekken. De consument is de [[drager van de btw]]. De onderneming is enkel een **doorgeefluik**."), p("Daarom is btw een [[indirecte belasting]]: jij betaalt ze niet rechtstreeks aan de overheid, maar via de winkel. De personenbelasting is een **directe belasting**: die hangt af van jouw eigen inkomen en gaat van jou naar de overheid, zonder winkel ertussen.")),
      () => kaart({ titel: "Check in één zin" }, keuze({ id: "stap5.soort", q: "“Btw is een … belasting”", opties: [["directe", "directe"], ["indirecte", "indirecte"]], juist: "indirecte", goed: "Btw is een indirecte belasting.", fout: "Betaal jij de btw zelf aan de overheid, of via de winkel?" }), open({ id: "stap5.want", q: "“… want …”", rijen: 2 }))) },
    schermCheck(5, G.check5.map((x) => ({ vraag: x.vraag, velden: [{ k: "d", label: x.door, kleur: "rood", antw: x.ontvangen - x.betaald, fout: (w) => Reken.fouten.doorstorten(w, x) },
      { k: "wie", soort: "keuze", label: x.droeg, opties: [x.wie[0].toUpperCase() + x.wie.slice(1), "De klanten", "De overheid"], antw: "De klanten", fout: (v) => v.toLowerCase() === x.wie ? `Trek de btw af die binnenkwam en buitenging. Wat kostte het ${x.wie}?` : null }], opmaak: (e) => h("div", {}, e.d, e.wie), uitwerking: () => lijst([...mk.door("", x).oplossing, `**De klanten** droegen de ${euro(x.ontvangen)}.`], "ol") })))] },

  { id: "terugblik2", les: 2, min: 6, titel: "Terugblik", schermen: () => [
    { id: "teken", titel: "Teken de weg", zonderHulp: true, klaar: () => !!S().antw["tb2.vink"]?.v.includes("0"), maak: () => kaart({ titel: "Zonder terug te kijken" }, p("Neem een blad papier. Teken de weg van de btw van het skateboard, van houthakker tot consument. Gebruik de woorden **ontvangen**, **betalen**, **doorstorten** en **consument**."), vinkjes("tb2", ["Mijn tekening is klaar."])) },
    { id: "vergelijk", titel: "Vergelijk", klaar: altijd, maak: () => [kaart({ titel: "Vergelijk met deze tekening" }, btwWeg("De btw van het skateboard", Inhoud.skateboard), p("Vul je tekening aan in een andere kleur.")),
      kaart({ titel: "Leg je tekening naast die van iemand anders" }, p("Is er niemand vrij? Vergelijk dan enkel met het beeld."), open({ id: "tb2.zelfde", q: "Eén ding dat bij allebei klopt:", rijen: 2 }), open({ id: "tb2.over", q: "Eén ding dat ik overneem:", rijen: 2 }))] },
    { id: "herhaal", titel: "Herhalen", klaar: altijd, maak: () => [herhaalScherm(2), bewaarKaart()] }] },

  { id: "fris3", les: 3, min: 4, titel: "Even opfrissen!", schermen: () => [
    { id: "vragen", titel: "Drie vragen", zonderHulp: true, klaar: () => ["fr3.1", "fr3.2", "fr3.3"].every(toetsGedaan), maak: () => { const x = G.fris3; return [
      toetsvraag({ id: "fr3.1", nr: 1, terug: 2, vraag: "Welke vier btw-tarieven bestaan er?", velden: [{ k: "v", soort: "vier", label: "De vier tarieven" }] }),
      toetsvraag({ id: "fr3.2", nr: 2, terug: 3, vraag: `Een prijs is ${euro(x.totaal)} inclusief 21% btw. Wat is de prijs exclusief btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(x.totaal, 21) }] }),
      toetsvraag({ id: "fr3.3", nr: 3, terug: 4, vraag: `Op een factuur staat: ${euro(x.factuur[0])}, ${euro(x.factuur[1])} en ${euro(x.factuur[2])}. Welk bedrag is de maatstaf van heffing?`, velden: [{ k: "m", soort: "keuze", label: "Maatstaf van heffing", opties: x.factuur.map((b) => euro(b)), antw: euro(x.factuur[0]) }] })]; } }] },

  { id: "stap6", nr: 6, les: 3, min: 24, titel: "Kassa en portemonnee", schermen: () => { const b6 = `stap6.${productNaam()}.`, r = Reken.keten(C().keten).laatste; return [
    { id: "kassa", titel: "De kassa", klaar: () => S().antw["stap6.stop"]?.v === "nee", maak: () => kassaVoorbeeld() },
    { ...schermStart(6, G.start6.vraag, [{ k: "e", label: "Van de onderneming", kleur: "groen", antw: G.start6.antwoord }], "€ 100. De € 21 btw is voor de overheid."), titel: "Kies je route" },
    { ...schermOefenen(6, () => kassaStukken(R("stap6"))), id: "oefenen", titel: "Jouw kassa", intro: true },
    { id: "merk", titel: "Wat merk je?", klaar: () => openKlaar("stap6.merk", true)() && openKlaar("stap6.zonder", true)(), maak: () => achtereen(
      openStuk({ id: "stap6.merk", q: "Wat merk je?", hulp: "Het btw-potje is op het einde …, dus btw is voor de onderneming …", model: "Het btw-potje is weer leeg. De btw kwam binnen en ging weer buiten. Ze maakte de onderneming niet rijker en niet armer. Wat er extra in de kassa zit, is precies de toegevoegde waarde." }),
      openStuk({ id: "stap6.zonder", q: "Wat zou er extra in de kassa zitten als er geen btw bestond?", rijen: 2, model: "Precies hetzelfde bedrag, bij dezelfde prijzen exclusief btw." })) },
    { id: "portemonnee", titel: "De portemonnee", klaar: () => oefAf(b6 + "portemonnee") && oefAf("stap6.schema"), maak: () => achtereen(
      { maak: () => kaart({}, oefening({ id: b6 + "portemonnee", titel: "De portemonnee van de consument", vraag: `Jij bent nu de klant van ${C().onderneming}. Vul in.`, algemeen: Inhoud.plannen[6].vraag, velden: [{ k: "t", label: "Betaald", kleur: "blauw", antw: r.vIncl }, { k: "b", label: "Waarvan btw", kleur: "rood", antw: r.vBtw }, { k: "x", label: "Btw die de consument terugkrijgt", kleur: "rood", antw: 0 }, { k: "k", label: "Btw die een kost is voor de consument", kleur: "rood", antw: r.vBtw }],
        oplossing: [`Betaald: **${euro(r.vIncl)}**`, `Waarvan btw: **${euro(r.vBtw)}**`, "De consument krijgt **€ 0** btw terug", `Btw is een kost van **${euro(r.vBtw)}**`] })), klaar: () => oefAf(b6 + "portemonnee") },
      { maak: () => kaart({}, oefening(schemaOefening())), klaar: () => oefAf("stap6.schema") }) },
    { id: "chatbot", titel: "Verbeter de chatbot", klaar: openKlaar("stap6.chat", true), maak: () => { const rt = R("stap6"), m = (t) => (rt === "samen" ? h("mark", {}, t) : t); return [kaart({ titel: "Verbeter de chatbot" }, p("Een leerling vroeg aan een chatbot of btw een kost is voor een winkel. Dit was het antwoord:"),
      h("div", { class: "chat" }, "“", m("Ja, btw is een kost voor de winkel."), " Ze betaalt btw aan haar leverancier ", m("en krijgt die nooit terug."), " ", m("De btw die klanten betalen, is een opbrengst, waardoor de winkel er meestal toch iets aan verdient."), "”"),
      rt === "samen" && p("De foute stukken zijn onderstreept."), rt === "duwtje" && p("Er zitten drie fouten in."), open({ id: "stap6.chat", q: "Zoek de fouten en verbeter ze met cijfers uit jouw kassa.", rijen: 5, model: [h("div", {}, lijst(["Btw is geen kost voor de winkel.", "De winkel mag de betaalde btw aftrekken.", "De ontvangen btw is geen opbrengst, want ze moet worden doorgestort. Dus verdient de winkel er niets aan."])), "Klopt jouw verbetering? Pas ze aan waar nodig."], modelKnop: "Vergelijk met de oplossing" }))]; } },
    { id: "leguit", titel: "Leg het uit", klaar: () => gekozen("stap6.vorm")() && !!antwoord("stap6.uitleg"), maak: () => legUitScherm() },
    { id: "beter", titel: "Maak het beter", klaar: () => openKlaar("stap6.poging2", true)() && gekozen("stap6.niveau")(), maak: () => beterScherm(r) }]; } },

  { id: "stap7", nr: 7, les: 3, min: 10, titel: "Terug naar het nieuws", schermen: () => [
    { id: "artikel", titel: "Je nieuws", klaar: altijd, maak: () => [kaart({ titel: "Kijk opnieuw naar je nieuws" }, p("Lees je drie antwoorden van bij de start opnieuw. Vul aan of verbeter wat je nu beter weet."), NIEUWSVRAGEN.map((q, i) => h("div", { style: "margin-bottom:1rem" }, h("h3", {}, q), h("p", {}, "Bij de start schreef je: ", vet(antwoord("nieuws" + i) || "nog niets")), open({ id: "stap7.nieuws" + i, q: `Nu zeg ik: ${q}`, rijen: 2, toonVraag: false })))),
      kaart({ titel: "Wat is er van het plan geworden?", klas: "uitleg" }, h("p", {}, A().afloop))] },
    { id: "opdracht", titel: "Kies één opdracht", klaar: () => { const k = S().antw["stap7.keuze"]?.v; return !!k && OPDRACHT[k].klaar(); }, maak: () => { const el = h("div", {}), doos = h("div", {}), toon = () => { const k = S().antw["stap7.keuze"]?.v; leeg(doos, KIJK ? Object.values(OPDRACHT).map((o) => o.maak()) : k ? OPDRACHT[k].maak() : ""); };
      const kz = kaart({ titel: "Kies één opdracht" }, keuze({ id: "stap7.keuze", q: "Welke opdracht maak jij?", opties: [["A", "A. Wat doet de ondernemer met de prijs?"], ["B", "B. Eén préparé, alstublieft"], ["C", "C. Jij bent minister"]], onder: true })); kz.addEventListener("voortgang", toon); toon(); el.append(kz, doos); return el; } },
    { id: "deel", titel: "Deel het", klaar: altijd, maak: () => kaart({ titel: "Deel het met iemand" }, p("Leg aan iemand uit waar jouw nieuws over gaat. Kies iemand die **ander** nieuws koos. Zoek samen één gelijkenis en één verschil tussen jullie voorbeelden."), open({ id: "stap7.gelijk", q: "Eén gelijkenis:", rijen: 2 }), open({ id: "stap7.verschil", q: "Eén verschil:", rijen: 2 })) }] },

  { id: "quiz", les: 3, min: 17, titel: "Eindquiz en slotreflectie", schermen: () => { const start = S().antw["quiz.start"]?.v, door = S().antw["quiz.door"]?.v, vanaf = start === "ontwikkeling"; return [
    { id: "begin", titel: "Begin", klaar: gekozen("quiz.start"), maak: () => kaart({ titel: "Eindquiz: een fietsenwinkel" }, p("Iedereen krijgt dezelfde vragen. Er zijn geen hints en er is geen score. Lukt een vraag niet? Dan zie je naar welke stap je teruggaat, en daarna mag je opnieuw proberen."),
      h("h3", {}, "Wanneer haal je een niveau?"), lijst(Inhoud.quizniveaus.map(([n, v, t]) => `**${n}** (${v}): ${t}`)), p("Een niveau is gehaald als al je antwoorden van dat niveau juist zijn. Je mag een vraag opnieuw proberen."), keuze({ id: "quiz.start", q: "Waar begin je?", opties: [["starter", "Bij vraag 1 (Starter)"], ["ontwikkeling", "Ik ben al zeker: bij vraag 7 (In ontwikkeling)"]], onder: true })) },
    (KIJK || !vanaf) && { id: "starter", titel: "Starter", zonderHulp: true, klaar: () => QUIZ.Starter.every((q) => toetsGedaan(q.id)) && !!door, maak: () => [achtereen({ maak: () => QUIZ.Starter.map(toetsvraag), klaar: () => QUIZ.Starter.every((q) => toetsGedaan(q.id)) }, () => kaart({}, niveauStand("Starter"), keuze({ id: "quiz.door", q: "Groei je door?", opties: [["9", "Ja, tot vraag 9 (In ontwikkeling)"], ["11", "Ja, tot vraag 11 (Gevorderd)"], ["stop", "Nee, ik ga naar de slotreflectie"]], onder: true })))] },
    (KIJK || vanaf || door === "9" || door === "11") && { id: "ontwikkeling", titel: "In ontwikkeling", zonderHulp: true, klaar: () => QUIZ["In ontwikkeling"].every((q) => toetsGedaan(q.id)) && (!vanaf || !!door), maak: () => [achtereen({ maak: () => QUIZ["In ontwikkeling"].map(toetsvraag), klaar: () => QUIZ["In ontwikkeling"].every((q) => toetsGedaan(q.id)) }, () => kaart({}, niveauStand("In ontwikkeling"), vanaf && [keuze({ id: "quiz.door", q: "Groei je door?", opties: [["11", "Ja, tot vraag 11 (Gevorderd)"], ["stop", "Nee, ik ga naar de slotreflectie"]], onder: true }), h("button", { type: "button", class: "tekstknop", onclick: () => { S().antw["quiz.start"] = { v: "starter", q: "Waar begin je?", t: "Bij vraag 1 (Starter)" }; Werk.bewaar(); App.naar("quiz", "starter"); } }, "Ik maak toch eerst de vragen van Starter")]))] },
    (KIJK || door === "11") && { id: "gevorderd", titel: "Gevorderd", zonderHulp: true, klaar: () => QUIZ.Gevorderd.every((q) => toetsGedaan(q.id)), maak: () => [achtereen({ maak: () => QUIZ.Gevorderd.map(toetsvraag), klaar: () => QUIZ.Gevorderd.every((q) => toetsGedaan(q.id)) }, () => kaart({}, niveauStand("Gevorderd")))] },
    { id: "reflectie", titel: "Slotreflectie", klaar: () => ["slot.1", "slot.2"].every((i) => antwoord(i)), maak: () => kaart({ titel: "Slotreflectie" }, ["Welke fout heeft je het meest geleerd?", "Welke route hielp jou het best, en wanneer?", "Wat wil je nog vragen of herhalen?"].map((q, i) => h("div", { style: "margin-bottom:1rem" }, open({ id: "slot." + (i + 1), q, rijen: 2 })))) }].filter(Boolean); } },

  { id: "week", les: 4, min: 5, titel: "Een week later: vijf vragen", schermen: () => { const x = G.week; return [
    { id: "vragen", titel: "Vijf vragen", zonderHulp: true, klaar: () => [1, 2, 3, 4, 5].every((n) => toetsGedaan("week." + n)), maak: () => [
      toetsvraag({ id: "week.1", nr: 1, terug: 2, vraag: "Som de vier btw-tarieven op.", velden: [{ k: "v", soort: "vier", label: "De vier tarieven" }] }),
      toetsvraag({ id: "week.2", nr: 2, terug: 3, vraag: `Een sleutelhanger kost ${euro(x.sleutelhanger)} incl. 21% btw. Wat is de prijs excl. btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(x.sleutelhanger, 21) }] }),
      toetsvraag({ id: "week.3", nr: 3, terug: 5, vraag: `Een winkel betaalt ${euro(x.betaald)} btw en ontvangt ${euro(x.ontvangen)} btw. Hoeveel stort ze door?`, velden: [{ k: "d", label: "Door te storten", kleur: "rood", antw: x.ontvangen - x.betaald }] }),
      toetsvraag({ id: "week.4", nr: 4, terug: 5, vraag: "Wie draagt de btw?", velden: [{ k: "w", soort: "keuze", label: "Kies", opties: ["De fabriek", "De winkel", "De consument"], antw: "De consument" }] }),
      toetsvraag({ id: "week.5", nr: 5, terug: 6, vraag: "Je koopt aan voor je onderneming en betaalt € 21 btw. De verkoop komt pas volgende maand. Van wie krijg je die € 21 terug?", model: "Van de overheid. En dat heet in de boekhouding een **vordering**." })] }]; } },
];

/* ---------- Grotere schermen ---------- */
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

function kassaVoorbeeld() {
  const r = Reken.keten(Inhoud.skateboard).rijen[1], m = Reken.kassa(G.kassastart.voorbeeld, r), el = h("div", { class: "kassas" });
  const info = [["1. Start", "", "leeg"], ["2. Aankoop", `betaalt ${euro(r.aIncl)}`, "voorgeschoten"], ["3. Verkoop", `ontvangt ${euro(r.vIncl)}`, "voor de overheid"], ["4. Doorstorten", `stort ${euro(r.door)}`, "weer leeg"]];
  const klaar = () => S().antw["stap6.stop"]?.v === "nee";
  let n = klaar() || KIJK ? 4 : Math.min(3, S().scherm["stap6.moment"] || 1);
  const knop = h("button", { type: "button", class: "knop", onclick: () => { n++; S().scherm["stap6.moment"] = Math.min(3, n); Werk.bewaar(); teken(); } }, "Toon het volgende moment"), stop = h("div", {});
  const teken = () => {
    leeg(el, info.slice(0, n).map(([titel, onder, noot], i) => kassaVak({ titel, onder, noot, ...m[i] })));
    knop.hidden = n >= 3;
    if (n >= 3 && !stop.firstChild) stop.append(kaart({ klas: "stop" }, keuze({ id: "stap6.stop", q: `Stop! In moment 3 zit er ${euro(m[2].samen)} in de kassa. Is al dit geld van de fabrikant?`, opties: [["ja", "Ja"], ["nee", "Nee"]], juist: "nee", goed: `Nee. ${euro(m[2].potje)} is btw, voor de overheid. Kijk nu naar moment 4.`, fout: "Kijk naar de twee vakjes. Voor wie is het geld in het btw-potje?" })));
  };
  stop.addEventListener("voortgang", () => { n = klaar() ? 4 : 3; teken(); });
  teken();
  return [kaart({ titel: "De kassa van de onderneming" }, p("We maken in de kassa twee vakjes: het **eigen geld** en een **btw-potje**. Bekijk eerst de kassa van de skateboardfabrikant. In zijn kassa zit bij de start € 200."), el, h("div", { class: "knoppen" }, knop)), stop];
}

function schemaOefening() {
  const rij = [["Betaalt btw bij aankoop?", ["Ja", "Nee"], "Ja", "Ja"], ["Mag ze die btw aftrekken?", ["Ja", "Nee"], "Nee", "Ja"], ["Ontvangt btw bij verkoop?", ["Nee", "Ja, maar stort ze door"], "Nee", "Ja, maar stort ze door"], ["Is btw een kost?", ["Ja: drager van de btw", "Nee: doorgeefluik"], "Ja: drager van de btw", "Nee: doorgeefluik"], ["Is btw een opbrengst?", ["Ja", "Nee", "Niet van toepassing"], "Niet van toepassing", "Nee"]];
  const veld = (kant, i) => ({ k: kant + i, soort: "keuze", lijst: true, label: rij[i][0], opties: rij[i][1], antw: rij[i][kant === "c" ? 2 : 3] });
  const ids = rij.map((_, i) => i);
  return { id: "stap6.schema", titel: "Naast elkaar: consument en onderneming", vraag: "Vul het schema in.", algemeen: "Denk terug aan jouw kassa. Wat gebeurde er met het btw-potje? En kreeg de consument iets terug?",
    velden: ids.flatMap((i) => [veld("c", i), veld("o", i)]),
    opmaak: (e) => h("div", { class: "kostschema" }, h("div", { class: "vak w" }, h("h3", {}, "De portemonnee: consument"), ids.map((i) => h("div", { class: "vraag" }, e["c" + i]))), h("div", { class: "vak w" }, h("h3", {}, "De kassa: onderneming"), ids.map((i) => h("div", { class: "vraag" }, e["o" + i])))),
    oplossing: rij.map(([q, , c, o]) => `${q} Consument: **${c}**. Onderneming: **${o}**`), goed: "Consument: drager van de btw. Onderneming: doorgeefluik." };
}

function legUitScherm() {
  const v = S().antw.voorspel, vorm = h("div", {});
  const teksten = { vertel: ["Vertel het in één minuut aan een medeleerling of je leerkracht. Een kaartje met vier trefwoorden mag.", "Mijn vier trefwoorden"], teken: ["Teken de weg van het geld op papier en licht je tekening kort toe aan iemand.", "Dit zeg ik bij mijn tekening"], schrijf: ["Schrijf het in drie of vier zinnen en beantwoord daarna één mondelinge vraag.", "Mijn uitleg"] };
  const toon = () => { const k = S().antw["stap6.vorm"]?.v; leeg(vorm, k ? [p(teksten[k][0]), open({ id: "stap6.uitleg", q: teksten[k][1], rijen: k === "schrijf" ? 6 : 3, hulp: ["Bij de aankoop betaalt de onderneming … btw. Die mag ze …", "Bij de verkoop ontvangt ze … btw. Die moet ze …", "Daarom is btw voor haar geen …", "Bij de consument is dat anders, want …"] }), p("Is er niemand vrij? Neem jezelf één minuut op. Later luistert er iemand naar.")] : ""); };
  const kz = kaart({ titel: "Leg het uit" }, p("**Voor wie is btw een kost, en voor wie niet? Hoe komt dat?** Gebruik cijfers uit jouw kassa."), keuze({ id: "stap6.vorm", q: "Kies hoe je het uitlegt:", opties: [["vertel", "Vertel"], ["teken", "Teken"], ["schrijf", "Schrijf"]] }), vorm);
  kz.addEventListener("voortgang", (e) => { if (!vorm.contains(e.target)) toon(); });
  toon();
  return [kaart({ titel: "Je voorspelling" }, p("Bij de start voorspelde je of btw een kost is voor de onderneming, en waarom. Lees je antwoord opnieuw."), h("p", {}, "Je koos: ", vet(v?.t || "nog niets"), ". Je schreef: ", vet(antwoord("voorspel.waarom") || "nog niets")), open({ id: "stap6.voorspel2", q: "Wat zou je nu veranderen?", rijen: 2 })),
    kaart({ titel: "Hier letten we op", klas: "uitleg" }, niveauTabel(), lijst(Inhoud.controle)), kz];
}
function beterScherm(r) {
  const b = { betaald: euro(r.aBtw), ontvangen: euro(r.vBtw), door: euro(r.door) };
  return [kaart({ titel: "Voor de luisteraar" }, p("Stel één extra vraag. Geef daarna een medal en een mission."),
      [["En als de winkel niets verkoopt aan klanten, wat gebeurt er dan met de btw die ze betaalde?", "Die mag ze nog steeds aftrekken of terugvragen."], ["Waarom mag jij als consument de btw niet aftrekken?", "Je verkoopt niet door: bij jou stopt de keten."]].map(([q, a]) => h("details", {}, h("summary", {}, q), p("Mogelijk antwoord, pas na de uitleg openen: " + a))),
      open({ id: "stap6.medal", q: "Medal: “Dit legde je sterk uit: …”", rijen: 2 }), open({ id: "stap6.mission", q: "Mission: “Je uitleg wordt nog sterker als je ook …”", rijen: 2 })),
    kaart({ titel: "Jouw tweede poging" }, vinkjes("stap6.zelf", Inhoud.controle),
      open({ id: "stap6.poging2", q: "Pas je uitleg nog één keer aan. Dit zeg ik nu:", rijen: 5, model: C().model6(b), modelKnop: "Vergelijk met een voorbeeld" })),
    kaart({ titel: "Waar sta jij?" }, niveauTabel(), keuze({ id: "stap6.niveau", q: "Waar sta jij nu?", opties: Inhoud.niveaus.map(([n]) => [n, n]) }), open({ id: "stap6.nodig", q: "Wat heb je nodig voor het volgende niveau?", rijen: 2 }))];
}

const OPDRACHT = {
  A: { klaar: () => oefAf("stap7.a." + productNaam()) && openKlaar("stap7.a1", true)() && !!antwoord("stap7.a2"), maak: () => { const a = C().opdrachtA, id = "stap7.a." + productNaam();
    const o = a.echt ? { vraag: `Pukkelpop gaf echte prijzen voor een dagticket: ${euro(a.echt[0].incl)} met 6% btw en ${euro(a.echt[1].incl)} met 12% btw. Bereken bij allebei de prijs excl. btw. Rond af op de cent.`, velden: a.echt.map((e, i) => ({ k: "e" + i, label: `Excl. btw, bij ${e.tarief}%`, kleur: "groen", antw: e.excl, fout: (w) => Reken.fouten.terug(w, { totaal: e.incl, tarief: e.tarief }) })), oplossing: a.echt.map((e) => `${euro(e.incl)} ÷ ${100 + e.tarief} × 100 = **${euro(e.excl)}**`) }
      : { vraag: `De prijs was ${euro(a.nu)} incl. 6% btw (${a.noot}). Zonder btw is dat ${euro(a.was)}. Het tarief stijgt naar 12%. Rond af op de cent.`, velden: [{ k: "s", label: "Prijs incl. 12% btw, als de prijs stijgt", kleur: "blauw", antw: a.straks, fout: (w) => Reken.fouten.totaal(w, { prijs: a.was, tarief: 12 }) }, { k: "z", label: "Prijs excl. btw, als de klant evenveel blijft betalen", kleur: "groen", antw: a.zelfdeExcl, fout: (w) => Reken.fouten.terug(w, { totaal: a.nu, tarief: 12 }) }],
        oplossing: [`Prijs stijgt: ${euro(a.was)} + 12% = ${euro(a.was)} + ${euro(btwVan(a.was, 12))} = **${euro(a.straks)}**`, `Klant betaalt evenveel: ${euro(a.nu)} ÷ 112 × 100 = **${euro(a.zelfdeExcl)}**, in plaats van ${euro(a.was)}`] };
    return [kaart({ titel: "A. Wat doet de ondernemer met de prijs?" }, p("Het tarief stijgt van 6% naar 12%. De ondernemer kan de prijs verhogen, of de prijs gelijk houden."), oefening({ id, plan: 3, ...o })),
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
      { id: "quiz.2", nr: 2, terug: 2, vraag: "Zoek op in de tariefwijzer: welk tarief geldt voor een nieuwe fiets? En voor een fietsherstelling (werkuren)?", beeld: () => tariefwijzer(), velden: [{ k: "n", soort: "keuze", lijst: true, label: "Nieuwe fiets", opties: tar, antw: "21%" }, { k: "h", soort: "keuze", lijst: true, label: "Fietsherstelling", opties: tar, antw: "6%" }] },
      { id: "quiz.3", nr: 3, terug: 1, vraag: `${verhaal} Bereken de toegevoegde waarde.`, velden: [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: f.verkoop - f.aankoop }] },
      { id: "quiz.4", nr: 4, terug: 2, vraag: `${verhaal} Bereken de btw op de verkoop en de prijs incl. btw.`, velden: [{ k: "b", label: "Btw op de verkoop", kleur: "rood", antw: vb }, { k: "i", label: "Prijs incl. btw", kleur: "blauw", antw: f.verkoop + vb }] },
      { id: "quiz.5", nr: 5, terug: 4, vraag: "Duid op de aankoopfactuur de maatstaf van heffing, het btw-bedrag en het totaal aan.", velden: [mk.begrippen(fact, ["incl", "maatstaf", "btw"])], opmaak: (e) => e.plaats },
      { id: "quiz.6", nr: 6, terug: 6, vraag: "Voor wie is de btw een kost? Leg uit in één zin.", velden: [{ k: "w", soort: "keuze", label: "De btw is een kost voor", opties: ["De winkel", "De klant", "Allebei"], antw: "De klant" }], model: "Voor de klant. Die kan de btw niet aftrekken." }],
    "In ontwikkeling": [
      { id: "quiz.7", nr: 7, terug: 1, vraag: "Geef twee voorbeelden van hoe een fietsenwinkel waarde toevoegt. Waarom betalen klanten daarvoor?", model: "Bijvoorbeeld: advies, een proefrit, afstellen of service." },
      { id: "quiz.8", nr: 8, terug: 3, vraag: `Een helm kost ${euro(f.helm)} incl. 21% btw. Wat is de prijs excl. btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(f.helm, t) }] },
      { id: "quiz.9", nr: 9, terug: 5, vraag: `${verhaal} Hoeveel btw stort de winkel door voor deze fiets?`, velden: [{ k: "d", label: "Door te storten", kleur: "rood", antw: vb - ab }] }],
    Gevorderd: [
      { id: "quiz.10", nr: 10, terug: 6, vraag: `${verhaal} De kassa start met ${euro(f.kassa)}. Hoeveel zit erin na aankoop, verkoop en doorstorten? Hoeveel zit er dan in het btw-potje?`, velden: [{ k: "k", label: "In de kassa", antw: f.kassa + f.verkoop - f.aankoop }, { k: "p", label: "In het btw-potje", kleur: "rood", min: true, antw: 0 }] },
      { id: "quiz.11", nr: 11, terug: 6, vraag: `“De btw kost de winkel ${euro(ab)} en de klant ${euro(vb)}.” Klopt dat? Leg uit met de bedragen.`, model: `Enkel voor de klant. De winkel trekt de ${euro(ab)} af en stort de rest (${euro(vb - ab)}) door.` }],
  }; })();
const niveauGehaald = (n) => QUIZ[n].every((q) => toetsJuist(q.id));
function niveauStand(n) {
  const el = h("div", { role: "status" }), teken = () => leeg(el, h("p", {}, vet(n + ": "), niveauGehaald(n) ? "gehaald." : "nog niet gehaald. Je mag de vragen die nog niet lukten, opnieuw proberen."));
  const luister = () => { if (el.isConnected) teken(); else document.removeEventListener("voortgang", luister); };
  setTimeout(() => document.addEventListener("voortgang", luister)); teken();
  return el;
}
