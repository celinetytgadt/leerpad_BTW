/* De schermen van het leerpad. Elk onderdeel heeft een lijst schermen: { id, soort, titel, maak, klaar, als }. */
"use strict";
const C = () => Inhoud.contexten[S().context || "hotel"];
const A = () => Instel.nu.artikels[S().context || "hotel"];
const G = Inhoud.samen;
/* Stap 3b heeft geen startvraag: de leerling start met de route van 3a. */
const R = (id) => S().route[id] || (id === "stap3b" && S().route.stap3a) || "samen";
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
    const x = { prijs, tarief: t, wat: meer.wat }, b = btwVan(prijs, t), som = `${euro(prijs)} * ${Reken.getal(t)} =`;
    return { id, plan: 2, ...mk.rijen([
      { k: "h", label: "Prijs excl. btw", kort: true, antw: prijs, fout: () => Inhoud.plannen[2].stappen[0] },
      { k: "btw", label: "Btw-bedrag", kort: true, antw: b, fout: (w) => w === t * 100 ? Reken.fouten.totaal(prijs + t * 100, x) : null },
      { k: "incl", label: "Prijs incl. btw", kort: true, antw: prijs + b, fout: (w) => Reken.fouten.totaal(w, x) }],
      [`Prijs excl. btw = ${euro(prijs)}`, `Btw-bedrag = ${som} **${euro(b)}**`, `Prijs incl. btw = ${euro(prijs)} + ${euro(b)} = **${euro(prijs + b)}**`],
      ["", som, `${euro(prijs)} + btw-bedrag =`], vorm), ...meer };
  },
  terug(id, totaal, t, meer = {}, vorm = {}) {
    const e = exclVan(totaal, t), x = { totaal, tarief: t }, som = `${euro(totaal)} / ${Reken.getal(100 + t)} =`;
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
  begrippen: (f, begrippen = ["maatstaf", "incl", "excl", "btw"]) => ({ k: "plaats", soort: "plaats", begrippen, factuur: f, fout: (v) => v.maatstaf === "incl" ? "Op welk bedrag is de btw berekend?" : null }),
  door: (id, x, meer) => ({ id, plan: 5, vraag: x.vraag, velden: [{ k: "d", label: "Door te storten btw", kleur: "rood", antw: x.ontvangen - x.betaald, fout: (w) => Reken.fouten.doorstorten(w, x) }],
    oplossing: [`Ontvangen btw: ${euro(x.ontvangen)}`, `Betaalde btw: ${euro(x.betaald)}`, `Door te storten: ${euro(x.ontvangen)} − ${euro(x.betaald)} = **${euro(x.ontvangen - x.betaald)}**`], ...meer }),
};
const uitgewerkt = (vraag, inhoud) => kaart({ titel: "Uitgewerkt voorbeeld", klas: "uitleg" }, p(vraag), inhoud);
const zinPrijs = (cent) => `${C().wat2} ${euro(cent)} excl. ${C().tarief}% btw.\nBereken de btw en de prijs incl. btw.`;
const zinTerug = (cent) => `${C().wat2} ${euro(cent)} incl. ${C().tarief}% btw.\nBereken de prijs excl. btw en het btw-bedrag.`;
const productNaam = () => S().context || "hotel";
/* e = de invulvelden. Zonder e staat alles ingevuld. */
const terugTabel = (e) => h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, ["Tarief", "Prijs incl. btw", e ? "Prijs excl. btw" : "Prijs excl. btw = prijs incl. btw / (1 + btw-tarief)"].map((t) => h("th", {}, t)))),
  h("tbody", {}, Object.entries(G.tabel3).map(([t, prijs]) => h("tr", {}, h("th", { scope: "row" }, t + "%"), h("td", {}, euro(prijs)), h("td", {}, e ? h("span", { class: "bewerking" }, euro(prijs), e["d" + t], " = ", e["x" + t]) : rijk(`${euro(prijs)} / ${Reken.getal(100 + Number(t))} = **${euro(exclVan(prijs, Number(t)))}**`)))))));

const openStuk = (o) => ({ maak: () => kaart({}, open(o)), klaar: openKlaar(o.id, !!o.model) });

const VIER_TARIEVEN = [{ k: "v", soort: "vier", label: "De vier tarieven", antw: "0%, 6%, 12%, 21%" }];
const maatstafVraag = ([excl, btw, incl]) => ({ vraag: `Op een factuur staat: ${euro(excl)}, ${euro(btw)} en ${euro(incl)}. Welk bedrag is de maatstaf van heffing?`, velden: [{ k: "m", soort: "keuze", label: "Maatstaf van heffing", opties: [excl, btw, incl].map((b) => euro(b)), antw: euro(excl) }] });

/* Schermen die in de stappen gelijk zijn. Elk scherm heeft een soort (Denk, Lees, Oefen of Test). Die staat bovenaan, tenzij er een kop is. als = wat de knop "Wat moet ik nog doen?" zegt. */
const stapNaam = (n) => deel("stap" + n)?.nr || n;
const denkScherm = (id, o, titel = "Wat denk jij?") => ({ id: "denk", soort: "Denk", titel, als: "Klaar als je iets hebt gekozen.", klaar: () => !!S().antw[id]?.v, maak: () => denkvraag({ id, ...(typeof o === "function" ? o() : o) }) });
/* id = "stap1", formule = "de formule = de berekening", vorige = de stap waarvan de route telt voor de tip om hoger te mikken. */
const schermStart = (id, vraag, velden, formule, vorige, boven) => ({ id: "route", soort: "Route", titel: "Kies je route", kiestRoute: true, als: "Klaar als je een route start. Zo krijg je oefeningen die bij je passen.", klaar: routeKlaar(id),
  maak: () => achtereen({ maak: () => kaart({}, startvraag(id, { vraag, velden, formule })), klaar: startKlaar(id) }, () => [boven?.(S().toets["start." + id]?.uit === "fout"), routekeuze(id, vorige)]) });
/* Eén oefening tegelijk. Een stuk zonder klaar is een voorbeeld: dat lees je, en daarna klik je verder. Het blijft staan bij de volgende oefening. */
const alsStap = (s) => (typeof s === "function" ? { maak: s, klaar: altijd, blijft: true } : { klaar: altijd, ...s });
const schermOefenen = (id, stukken) => ({ id: "oefenen", soort: "Oefen", titel: "Jouw oefeningen", als: "Klaar als alle oefeningen af zijn.", klaar: () => stukken().map(alsStap).every((s) => s.klaar()),
  maak: () => [routewissel(id), stapper(`${id}.oefenen.${R(id)}`, stukken().map(alsStap), "Oefening")] });
/* Alles op één scherm: een volgend deel verschijnt pas onderaan als het vorige klaar is. */
const schermStapel = (id, stukken, meer) => ({ id: "oefenen", soort: "Oefen", titel: "Jouw oefeningen", als: "Klaar als alle oefeningen af zijn.", klaar: () => stukken().map(alsStap).every((s) => s.klaar()),
  maak: () => [routewissel(id, R(id)), achtereen(stukken().map(alsStap))], ...meer });
/* Eén oefening in een eigen kader, voor schermStapel. */
const kaartStuk = (o) => ({ maak: () => kaart({}, oefening(o)), klaar: () => oefAf(o.id) });
/* De stapcheck. id = de stap waar de check bij hoort, delen = de vragen (zie stapcheck), herhaal = wat de leerling opnieuw oefent na een foute versie B.
   erbij = wat er nog onder de vragen staat, bijAf = wanneer dat klaar is. na = wat er na de test nog mag komen. slotBeeld: zie stapcheck. */
const schermCheck = (id, delen, herhaal, { erbij, bijAf = altijd, na, slotBeeld, ...meer } = {}) => ({ id: "check", soort: "Test", titel: "Test jezelf", als: "Klaar als alles is ingevuld en nagekeken. Je krijgt meer dan één kans.", zonderHulp: true, klaar: (snel) => checkAf(id) && bijAf(snel),
  maak: (snel) => { const check = stapcheck(id, delen(), herhaal, snel, slotBeeld); return na ? achtereen({ maak: () => check, klaar: () => checkAf(id) }, na) : !erbij ? check : snel ? achtereen({ maak: () => check, klaar: () => checkJuist(id) }, () => erbij(snel)) : [check, erbij(snel)]; }, ...meer });

/* ---------- Uitgewerkte voorbeelden ---------- */
const voorbeelden = {
  1: () => uitgewerkt(`Een bakker koopt ingrediënten voor ${euro(G.bakker1.aankoop)} en verkoopt taarten voor ${euro(G.bakker1.verkoop)}.`, lijst(mk.waarde("", G.bakker1).oplossing, "ol")),
  2: () => { const prijs = C().stap2.voorbeeld; return h("div", {}, uitgewerkt(`${C().wat2} ${euro(prijs)} excl. ${C().tarief}% btw.`, schema(mk.btw("", prijs, C().tarief).oplossing)), kaart({}, strook(prijs, C().tarief))); },
  3: () => uitgewerkt("Een product kost € 121 incl. 21% btw.", schema(mk.terug("", 12100, 21, {}, { tot: 2 }).oplossing)),
};

/* ---------- Eén vraag tegelijk ---------- */
/* Eén vraag tegelijk. De volgende komt pas als deze klaar is en de leerling zelf verder klikt. */
function stapper(sleutel, stappen, woord = "Vraag") {
  const el = h("div", { class: "kaart" }), eerste = stappen.findIndex((s) => !s.klaar()), klein = woord.toLowerCase();
  let n = Math.min(S().scherm[sleutel] || 0, KIJK || eerste < 0 ? stappen.length - 1 : eerste);
  const ga = (d) => { n += d; S().scherm[sleutel] = n; teken(); el.querySelector("h2[tabindex]").focus(); meld(el); };
  const vorige = maakKnop("tekstknop", () => ga(-1), `Vorige ${klein}`), volgende = maakKnop("knop", () => ga(1), `Volgende ${klein}`);
  /* data-bezig: er komen nog vragen. Zolang verbergt het scherm zijn eigen knop "Volgende". */
  const knoppen = () => { vorige.hidden = n === 0; volgende.hidden = n === stappen.length - 1 || !(KIJK || stappen[n].klaar()); el.toggleAttribute("data-bezig", n < stappen.length - 1); };
  const teken = () => { leeg(el, leesKnop(() => el), stappen[n - 1]?.blijft && stappen[n - 1].maak(), h("h2", { class: "teller", tabindex: "-1" }, stappen.length > 1 ? stappen[n].teller || `${woord} ${n + 1} van ${stappen.length}` : woord), stappen[n].maak(), h("div", { class: "knoppen wissel" }, vorige, volgende)); knoppen(); };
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
/* Een vraag van de stapper. Na de uitgewerkte oplossing staat er bij wie je hulp kunt vragen. */
const vraagStap = (o) => ({ klaar: () => oefAf(o.id), maak: () => {
  const onder = h("div", {}), el = h("div", {}, oefening(o), onder);
  const kijk = () => leeg(onder, S().oef[o.id]?.s === "getoond" && p(VRAAG_EXPERT));
  el.addEventListener("voortgang", kijk); kijk();
  return el;
} });

const herhaalKeuzes = { 1: [["waarde", "Toegevoegde waarde"], ["tarieven", "Tarieven"], ["btw", "Btw berekenen"], ["terug", "Terugrekenen"], ["factuur", "Factuur"]] };
const HERHAALSTAP = { waarde: "1", tarieven: "2a", btw: "2b", terug: "3a", factuur: "3b" };
/* Wat de leerling koos om te herhalen: [[sleutel, naam], ...]. Bewaard als "waarde,btw". */
const herhaalGekozen = (les) => { const g = (S().herhaal["les" + les] || "").split(","); return herhaalKeuzes[les].filter(([k]) => g.includes(k)); };
const naarStap = (nr, tekst) => [p(tekst), maakKnop("knop tweede", () => App.naar("stap" + nr), `Naar stap ${stapNaam(nr)} in het pad`)];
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
    factuur: () => G.herhaal4.map((x, n) => mk.factuur(i("b" + n), x)),
    tarieven: () => Object.entries(Inhoud.contexten).filter(([id]) => id !== productNaam()).map(([id, c]) => opzoekOefening(i(id + "3"), c.opzoeken)),
  }[keuzeId]();
}
function opzoekOefening(id, rijen) {
  return { id, vraag: "Leg elk product in het juiste mandje.", algemeen: "Zoek het product op in de tariefwijzer. Kijk ook of je het meeneemt of ter plaatse gebruikt.", bijFout: () => tariefwijzer(true),
    velden: [{ k: "mand", soort: "manden", items: rijen }], oplossing: rijen.map(([naam, t]) => `${naam}: **${t}%**`) };
}
const herhaalScherm = (les) => kaart({ titel: "Wil je nog iets herhalen voor de volgende les?" }, h("fieldset", {}, h("legend", { class: "gewoon" }, "Duid het dan hier aan, zodat je dit sneller terugvindt."), h("div", { class: "opties" }, herhaalKeuzes[les].map(([k, naam]) => h("label", { class: "optie" },
  h("input", { type: "checkbox", value: k, checked: herhaalGekozen(les).some((x) => x[0] === k), onchange: (e) => { const g = new Set(herhaalGekozen(les).map((x) => x[0])); e.target.checked ? g.add(k) : g.delete(k); S().herhaal["les" + les] = [...g].join(","); Werk.bewaar(); App.teken(`input[value=${k}]`); } }), h("span", {}, naam))))),
  herhaalGekozen(les).length > 0 && maakKnop("knop tweede", () => App.ga(`herhaal/${les}`), "Toon de oefeningen"));
const bewaarKaart = () => kaart({ titel: "Klaar voor vandaag? Bewaar je werk." }, p(App.bewaarUitleg()), p("Lever het bestand ook in via Classroom. Zo ziet je leerkracht waar je hulp kunt gebruiken."), maakKnop("knop", () => App.download(), "Bewaar mijn werk"));

/* ---------- Alle onderdelen ---------- */
/* Titel, les en minuten staan in Inhoud.pad. De schermen van stap 1 tot 3 staan in les1.js, die van stap 4 in les2.js. */
const ONDERDELEN = [
  { id: "start", schermen: () => [
    { id: "gok", soort: "Denk", titel: "Doe een gok", als: "Klaar als je het antwoord hebt gezien. Een gok kan niet mislukken.", klaar: () => !!S().antw.gok?.gezien || !!S().context, maak: () => gokScherm() },
    { id: "kies", soort: "Denk", kop: "Kies", titel: "Kies", als: "Klaar als je één kaart hebt gekozen.", klaar: () => !!S().context, maak: () => [p("Btw is vaak in het nieuws. Kies het nieuws dat jou het meest interesseert."),
      h("div", { class: "drie" }, Object.keys(Inhoud.contexten).map((id) => kaart({ klas: id === S().context ? "gekozen" : "" }, nieuwsbeeld(id), h("h2", {}, Instel.nu.artikels[id].titel),
        h("button", { type: "button", class: "knop", "data-c": id, "aria-pressed": String(id === S().context), onclick: () => { S().context = id; Werk.bewaar(); App.teken(`[data-c=${id}]`); } }, id === S().context ? "Gekozen" : "Kies dit nieuws"))))] },
    { id: "nieuws", soort: "Lees", titel: "Je nieuws", klaar: altijd, maak: () => [nieuwskaart(productNaam(), A()),
      kaart({ titel: "Drie vragen" }, p("Weet je dit nog niet? Doe gerust een gokje."), NIEUWSVRAGEN.map((q, i) => open({ id: "nieuws" + i, q, rijen: 2, optioneel: true, weetniet: false })))] }] },

  { id: "voorspel", schermen: () => [
    { id: "voorspel", soort: "Denk", titel: "Voorspel", als: "Klaar als je iets hebt gekozen.", klaar: gekozen("voorspel"), maak: () => kaart({}, p("Bijna alles wat je koopt, bevat [[btw]]. Jij betaalt die aan de kassa. Maar ook de winkel betaalt btw bij een aankoop."),
      keuze({ id: "voorspel", q: "Is btw een kost voor de onderneming?", noot: "In stap 5 kijk je of je voorspelling klopt.", opties: [["ja", "Ja"], ["nee", "Nee"]] }), open({ id: "voorspel.waarom", q: "Waarom denk je dat?", rijen: 2, optioneel: true })) },
    { id: "doelen", soort: "Lees", titel: "Je doelen", klaar: altijd, maak: () => doelenScherm() }] },

  ...LES1,

  { id: "terugblik1", schermen: () => [
    { id: "vragen", soort: "Test", titel: "Zonder terug te kijken", als: "Klaar als de vier vragen een antwoord hebben.", zonderHulp: true, klaar: () => ["tb1.1", "tb1.3", "tb1.4", "tb1.5"].every(toetsGedaan), maak: () => [
      toetsvraag({ id: "tb1.1", nr: 1, tweedeKans: true, terug: "2a", vraag: "Som de vier btw-tarieven op.", velden: VIER_TARIEVEN }),
      toetsvraag({ id: "tb1.3", nr: 2, tweedeKans: true, terug: "2b", vraag: "Een lamp kost € 70 excl. btw, het tarief is 21%. Hoeveel betaal je?", velden: [{ k: "i", label: "Je betaalt", kleur: "blauw", antw: inclVan(G.lamp.prijs, 21) }] }),
      toetsvraag({ id: "tb1.4", nr: 3, tweedeKans: true, terug: "3a", vraag: `Een strip kost ${euro(G.strip.totaal)} incl. ${G.strip.tarief}% btw. Wat is de prijs excl. btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(G.strip.totaal, G.strip.tarief) }] }),
      toetsvraag({ id: "tb1.5", nr: 4, tweedeKans: true, terug: "3b", ...maatstafVraag(G.terugfactuur) })] },
    { id: "kijk", soort: "Denk", titel: "Kijk terug", klaar: altijd, maak: () => [kaart({ titel: "Kijk terug" }, open({ id: "tb1.zeker", q: "Bij welke vraag was je zeker, maar klopte het niet? Wat dacht je toen?", rijen: 2, optioneel: true, weetniet: false }), keuze({ id: "tb1.route", q: "Paste de route die je koos?", opties: [["gemakkelijk", "Te gemakkelijk"], ["goed", "Juist goed"], ["moeilijk", "Te moeilijk"]] })), herhaalScherm(1),
      kaart({ titel: "Slim leren", klas: "uitleg" }, p("Test jezelf morgen nog eens, zonder te spieken. Dat werkt beter dan herlezen.")), bewaarKaart()] }] },

  { id: "fris2", schermen: () => [
    { id: "vragen", soort: "Test", titel: "Zes vragen", als: "Klaar als de zes vragen een antwoord hebben.", zonderHulp: true, klaar: () => ["fr2.1", "fr2.2", "fr2.3", "fr2.4", "fr2.5", "fr2.6"].every(toetsGedaan), maak: () => { const x = G.fris2; return [
      toetsvraag({ id: "fr2.1", nr: 1, bijFout: () => opfrisOefeningen("fris2.waarde", "waarde"), vraag: `Een onderneming koopt voor ${euro(x.aankoop)} en verkoopt voor ${euro(x.verkoop)}. Hoeveel waarde voegt de onderneming toe?`, velden: [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: x.verkoop - x.aankoop }] }),
      toetsvraag({ id: "fr2.2", nr: 2, bijFout: () => [tariefwijzer(true), opfrisOefeningen("fris2.tarieven", "tarieven")], vraag: "Welk tarief hoort bij: een boek, een jas, een maaltijd op restaurant?", velden: [["boek", "Een boek", "6%"], ["jas", "Een jas", "21%"], ["resto", "Een maaltijd op restaurant", "12%"]].map(([k, label, antw]) => ({ k, label, antw, soort: "keuze", lijst: true, opties: ["0%", "6%", "12%", "21%"] })) }),
      toetsvraag({ id: "fr2.3", nr: 3, bijFout: () => opfrisOefeningen("fris2.btw", "btw"), vraag: `Een jas kost ${euro(x.jas)} excl. 21% btw. Hoeveel betaal je?`, velden: [{ k: "i", label: "Je betaalt", kleur: "blauw", antw: inclVan(x.jas, 21) }] }),
      toetsvraag({ id: "fr2.4", nr: 4, bijFout: () => opfrisOefeningen("fris2.factuur", "factuur"), ...maatstafVraag(x.factuur) }),
      toetsvraag({ id: "fr2.5", nr: 5, bijFout: () => opfrisOefeningen("fris2.terug", "terug"), vraag: `Een prijs is ${euro(x.totaal)} inclusief 21% btw. Wat is de prijs exclusief btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(x.totaal, 21) }] }),
      toetsvraag({ id: "fr2.6", nr: 6, bijFout: indirectUitleg, vraag: "Waarom is btw een indirecte belasting? Antwoord in één zin.", model: "Je betaalt de btw aan de winkel, en niet rechtstreeks aan de overheid." })]; } }] },

  ...LES2,

  { id: "stap5", schermen: () => { const b6 = `stap5.${productNaam()}.`, r = Reken.keten(C().keten).laatste; return [
    { id: "kassa", soort: "Oefen", titel: "Jouw kassa", als: "Klaar als de vier vragen beantwoord zijn.", klaar: () => stapperKlaar(zesStappen()), maak: () => stapper(b6 + "kassa", zesStappen()) },
    { id: "schema", soort: "Oefen", titel: "Kassa en portemonnee", als: "Klaar als het schema juist is.", klaar: () => oefAf("stap5.schema"), maak: () => kaart({}, oefening(schemaOefening())) },
    { id: "leguit", soort: "Oefen", titel: "Leg het uit", als: "Klaar als je één opdracht maakte en je antwoord vergeleek.", klaar: () => voorspellingAf() && legUitAf(), maak: () => legUitScherm(r) }]; } },

  { id: "stap6", schermen: () => [
    { id: "artikel", soort: "Lees", titel: "Je nieuws", klaar: altijd, maak: () => [kaart({ titel: "Kijk opnieuw naar je nieuws" }, p("Lees je drie antwoorden van bij de start opnieuw. Vul aan of verbeter wat je nu beter weet."), nieuwslink(A()), NIEUWSVRAGEN.map((q, i) => h("div", { style: "margin-bottom:1rem" }, h("h3", {}, q), h("p", {}, "Bij de start schreef je: ", vet(antwoord("nieuws" + i) || "nog niets")), open({ id: "stap6.nieuws" + i, q: `Nu zeg ik: ${q}`, rijen: 2, toonVraag: false, optioneel: true })))),
      kaart({ titel: "Wat is er van het plan geworden?", klas: "uitleg" }, h("p", {}, A().afloop))] },
    { id: "opdracht", soort: "Oefen", titel: "Kies één opdracht", als: "Klaar als die ene opdracht af is.", klaar: () => { const k = S().antw["stap6.keuze"]?.v; return !!k && OPDRACHT[k].klaar(); }, maak: () => { const el = h("div", {}), doos = h("div", {}), toon = () => { const k = S().antw["stap6.keuze"]?.v; leeg(doos, KIJK ? Object.values(OPDRACHT).map((o) => o.maak()) : k ? OPDRACHT[k].maak() : ""); };
      const kz = kaart({ titel: "Kies één opdracht" }, keuze({ id: "stap6.keuze", q: "Welke opdracht maak jij?", opties: [["A", "A. Wat doet de ondernemer met de prijs?"], ["B", "B. Eén préparé, alstublieft"], ["C", "C. Jij bent minister"]], onder: true })); kz.addEventListener("voortgang", toon); toon(); el.append(kz, doos); return el; } },
    { id: "deel", soort: "Denk", titel: "Deel het", klaar: altijd, maak: () => kaart({ titel: "Deel het met iemand" }, p("Leg aan iemand uit waar jouw nieuws over gaat. Kies iemand die **ander** nieuws koos. Zoek samen één gelijkenis en één verschil tussen jullie voorbeelden."), open({ id: "stap6.gelijk", q: "Eén gelijkenis:", rijen: 2, optioneel: true, weetniet: false }), open({ id: "stap6.verschil", q: "Eén verschil:", rijen: 2, optioneel: true, weetniet: false })) }] },

  { id: "quiz", schermen: () => { const af = (n) => QUIZ[n].every((q) => toetsGedaan(q.id)); return [
    { id: "begin", soort: "Lees", titel: "Begin", klaar: altijd, maak: () => kaart({ titel: "Eindquiz: een fietsenwinkel" }, p("11 vragen. Fout? Dan mag je opnieuw."),
      h("details", { "data-mag": "" }, h("summary", {}, "Meer info"), p("Iedereen krijgt dezelfde vragen. Er zijn geen hints. De app kijkt je antwoorden pas na als je alle vragen van een niveau hebt beantwoord. Lukt een vraag niet? Dan zie je naar welke stap je teruggaat."), h("h3", {}, "Wanneer haal je een niveau?"), lijst(Inhoud.quizniveaus.map(([n, v, t]) => `**${n}** (${v}): ${t}`)), p("Een niveau is gehaald als al je antwoorden van dat niveau juist zijn. Je mag een vraag opnieuw proberen."))) },
    { ...quizScherm("starter", "Starter", "Vraag 1 tot 6", () => af("Starter")), wijzer: vraag1Nagekeken, wijzerStreng: true },
    quizScherm("ontwikkeling", "In ontwikkeling", "Vraag 7 tot 9", () => af("In ontwikkeling")),
    quizScherm("gevorderd", "Gevorderd", "Vraag 10 en 11", () => af("Gevorderd")),
    { id: "reflectie", soort: "Denk", titel: "Slotreflectie", als: "Klaar als je vraag 1 en 2 hebt beantwoord.", klaar: () => ["slot.1", "slot.2"].every((i) => antwoord(i)), maak: () => kaart({ titel: "Slotreflectie" }, ["Welke fout heeft je het meest geleerd?", "Welke route hielp jou het best, en wanneer?", "Wat wil je nog vragen of herhalen?"].map((q, i) => h("div", { style: "margin-bottom:1rem" }, open({ id: "slot." + (i + 1), q, rijen: 2, optioneel: i === 2, weetniet: false })))) }]; } },

  { id: "week", schermen: () => { const x = G.week; return [
    { id: "vragen", soort: "Test", titel: "Vijf vragen", als: "Klaar als je alles hebt nagekeken.", zonderHulp: true, klaar: () => [1, 2, 3, 4, 5].every((n) => toetsGedaan("week." + n)), maak: () => toetsgroep([
      { id: "week.1", nr: 1, terug: "2a", vraag: "Som de vier btw-tarieven op.", velden: VIER_TARIEVEN },
      { id: "week.2", nr: 2, terug: "3a", vraag: `Een sleutelhanger kost ${euro(x.sleutelhanger)} incl. 21% btw. Wat is de prijs excl. btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(x.sleutelhanger, 21) }] },
      { id: "week.3", nr: 3, terug: 4, vraag: `Een winkel betaalt ${euro(x.betaald)} btw en ontvangt ${euro(x.ontvangen)} btw. Hoeveel btw stort de winkel door?`, velden: [{ k: "d", label: "Door te storten", kleur: "rood", antw: x.ontvangen - x.betaald }] },
      { id: "week.4", nr: 4, terug: 4, vraag: "Wie draagt de btw?", velden: [{ k: "w", soort: "keuze", label: "Kies", opties: ["De fabriek", "De winkel", "De consument"], antw: "De consument" }] },
      { id: "week.5", nr: 5, terug: "3b", ...maatstafVraag(x.factuur) }]) }]; } },
].map((o) => ({ ...Inhoud.pad.find((x) => x.id === o.id), ...o }));

/* ---------- Grotere schermen ---------- */
/* Het eerste scherm: een gok met een schuiver. */
function gokScherm() {
  const { prijs, tarief } = G.gok, excl = exclVan(prijs, tarief), btw = prijs - excl, uit = h("div", {}), waarde = h("strong", {}), id = uniek("gok"), vorige = Number(S().antw.gok?.v) || 0;
  const inp = h("input", { type: "range", id, min: 0, max: prijs / 100, step: 1, oninput: () => zet() }); inp.value = vorige;
  const zet = () => { waarde.textContent = euro(inp.value * 100); inp.setAttribute("aria-valuetext", waarde.textContent); };
  const el = h("div", {}), toon = (focus) => {
    const g = S().antw.gok; inp.disabled = !!g?.gezien;
    leeg(uit, !g?.gezien && !KIJK ? maakKnop("knop", () => { S().antw.gok = { v: String(inp.value), q: `De winkel verkoopt een skateboard voor ${plat(euro(prijs))}. Hoeveel daarvan mag de winkel zelf houden?`, t: "Mijn gok: " + euro(inp.value * 100), gezien: true }; toon(true); meld(el); }, "Toon het antwoord")
      : h("div", { class: "feedback", tabindex: "-1" }, mascotte([p(`De winkel mag **${euro(excl)}** houden. De andere **${euro(btw)}** is btw, voor de overheid.`), p(`In de ${euro(prijs)} zit namelijk ${tarief}% btw. In dit leerpad leer je hoe je dat zelf berekent.`)])));
    if (focus) uit.firstChild.focus();
  };
  zet(); toon();
  el.append(kaart({}, h("div", { class: "gok" }, h("div", { class: "gokticket" }, h("span", {}, "SKATEBOARD"), h("strong", {}, euro(prijs))),
    h("div", {}, h("label", { for: id }, `De winkel verkoopt een skateboard voor ${euro(prijs)}. Hoeveel daarvan mag de winkel zelf houden?`), inp, h("p", {}, "Mijn gok: ", waarde), uit))));
  return el;
}
/* De doelen als tekstballonnen, per les. */
const doelTekst = (d) => [h("p", { class: "grotezin" }, d.groot), h("ul", { class: "details" }, d.kan.map((t) => h("li", {}, t)))];
const doelBallon = (d) => h("div", { class: "ballon doel-ballon" }, h("span", { class: "klein" }, "Stap " + d.nr), doelTekst(d));
const doelenVanLes = (l) => h("section", { class: "doelles les" + l }, h("h2", {}, "Les " + l), h("div", { class: "ballonnen" }, Inhoud.doelen.filter((d) => d.les === l).map(doelBallon)));
const doelenScherm = () => [mascotte([p("**Dit kun je na dit leerpad.**"), p("Zo zie je of de rekening echt klopt.")]),
  doelenVanLes(1), h("details", {}, h("summary", {}, "Wil je weten wat je in les 2 leert? Klap het hier open:"), doelenVanLes(2)),
  h("details", {}, h("summary", {}, "En daarna?"), p("Hierna leer je de boekhouding van een onderneming. Daar kom je btw op bijna elke factuur tegen, en moet je weten van wie dat geld is."))];
const procentOefening = () => { const { prijs, tarieven } = G.procent2; return { id: "stap2b.procent", algemeen: "Bedrag * procent / 100. Reken het nog eens na.", vraag: "Bereken.", velden: tarieven.map((t) => ({ k: "p" + t, label: `${t}% van ${euro(prijs)}`, antw: btwVan(prijs, t) })), plan: null, oplossing: tarieven.map((t) => `${t}% van ${euro(prijs)} = ${euro(prijs)} * ${t} / 100 = ${euro(prijs)} * ${Reken.getal(t)} = **${euro(btwVan(prijs, t))}**`) }; };
/* Het eigen ticket, of het voorbeeld voor wie er geen vond. Nooit allebei tegelijk. */
const kasticketScherm = () => {
  const el = h("div", {}), t = G.ticket2, k = "stap2b.geenticket", b = btwVan(t.excl, t.tarief), kies = (aan) => { S().scherm[k] = aan; Werk.bewaar(); teken(); el.querySelector("textarea, input")?.focus(); };
  const knop = (tekst, aan) => maakKnop("tekstknop weetniet geenlees", () => kies(aan), tekst);
  const eigen = () => kaart({ titel: "Jouw kasticket" }, p("Neem een kasticket van thuis. Kijk onderaan."),
    open({ id: "stap2b.ticket", q: "Welke btw-tarieven staan erop? Hoeveel btw is er betaald?", rijen: 2, optioneel: true, weetniet: false, extraKnop: knop("Ik heb geen ticket gevonden", 1) }));
  const voorbeeld = () => kaart({ titel: "Geen ticket gevonden?" }, p("Zoek de btw dan op dit voorbeeld."),
    h("img", { class: "kasticket", src: "afbeeldingen/kasticket.png", width: 1080, height: 1920, alt: `Kasticket van Borcelle Cafe, donderdag 23 oktober. Appeltaart € 5,00 en pompoensoep € 5,00. Totaal excl. btw ${euro(t.excl, true)}. Btw ${t.tarief}%: ${euro(b, true)}. Totaal incl. btw ${euro(t.excl + b, true)}.` }),
    h("div", { "data-mag": "" }, oefening({ id: "stap2b.ticket12", vraag: "Hoeveel btw is er in totaal betaald?", algemeen: "Zoek de rij waar btw en een percentage staat. Welk bedrag staat ernaast?", velden: [{ k: "b", label: "Totaal aan btw", kleur: "rood", antw: b }], plan: null, oplossing: [`Btw ${t.tarief}%: **${euro(b)}**`] })),
    knop("Ik heb toch een ticket", 0));
  const teken = () => leeg(el, KIJK ? [eigen(), voorbeeld()] : S().scherm[k] ? voorbeeld() : eigen());
  teken();
  return el;
};
const NIEUWSVRAGEN = ["Wat wordt er duurder, of zou er duurder worden?", "Wie voelt dat in de portemonnee?", "Naar wie gaat het extra geld?"];
/* Filmpje in Het Archief voor Onderwijs: opent in een nieuw tabblad */
const filmpje = () => {
  const naar = naarBuiten("https://onderwijs.hetarchief.be/opdrachten/646a64a3-e8d1-4ba9-93e1-3dcd319b84c9");
  return kaart({ titel: "Bekijk het filmpje", klas: "film" },
    p("Je hebt je leerID nodig. Heb je die niet meer? Contacteer het secretariaat."),
    p("Let bij het kijken op deze vraag: **Waar heeft Yousri voor gezorgd door het kopen van een zakje chips?**"),
    h("p", {}, h("a", { ...naar, class: "knop" }, "Bekijk het filmpje (2m12)", nieuwTabblad())),
    h("a", naar, h("img", { src: "afbeeldingen/filmpje-btw.png", width: 910, height: 504, alt: "Filmpje van VRT: belastingen over de toegevoegde waarde" }), nieuwTabblad()));
};
/* De som onder elkaar, zoals op papier */
const waardeSom = (x, [koop, verkoop]) => h("table", { class: "som" }, h("tbody", {},
  h("tr", {}, h("th", { scope: "row" }, `Verkoopprijs van ${verkoop}`), h("td", {}, euro(x.verkoop))),
  h("tr", {}, h("th", { scope: "row" }, `Aankoopprijs van ${koop}`), h("td", {}, euro(x.aankoop))),
  h("tr", { class: "uitkomst" }, h("th", { scope: "row" }, "Toegevoegde waarde"), h("td", {}, `${euro(x.verkoop)} − ${euro(x.aankoop)} = `, vet(euro(x.verkoop - x.aankoop))))));

/* Stap 5: de kassa's van het eigen nieuws. Van wie is het geld, en wat blijft er over? */
function zesStappen() {
  const { keten, onderneming: wie } = C(), { rijen, laatste: r } = Reken.keten(keten), id = (x) => `stap5.${productNaam()}.${x}`, namen = rijen.map((x) => plat(x.naam)), voor = 20000 - r.aIncl + r.vIncl;
  return [
    keuzeStap({ id: id("stop"), boven: () => h("div", {}, p(`We gaan verder met jouw nieuws. Jij betaalde net ${euro(r.vIncl)} aan ${wie}.`), kassaBord(keten, 5, 4)), q: `Er zit ${euro(voor)} in de kassa van ${wie}. Is al dit geld van ${wie}?`, opties: [["ja", "Ja"], ["nee", "Nee"]], juist: "nee", fout: "Welke betaling moet er nog gebeuren?",
      onder: () => tweeVakken(wie, euro(voor - r.door), euro(r.door), `ontvangen ${euro(r.vBtw)} − zelf al betaald ${euro(r.aBtw)}`) }),
    vraagStap({ id: id("extra"), titel: "Alle btw is doorgestort. Hoeveel heeft elke onderneming nu meer dan bij de start?", algemeen: "Vergelijk het bedrag bovenaan in elke kassa met de start: € 200.",
      velden: rijen.map((x, i) => ({ k: "x" + i, label: `Extra bij ${keten[i].wie}`, kort: true, antw: x.waarde })), oplossing: rijen.map((x, i) => `${namen[i]}: ${euro(20000 + x.waarde)} − ${euro(20000)} = **${euro(x.waarde)}**`),
      opmaak: (e) => h("div", {}, h("div", { class: "somregel" }, rijen.map((_, i) => h("label", {}, namen[i], e["x" + i]))), kassaBord(keten, 6)) }),
    keuzeStap({ id: id("waarde"), q: `${rijen.map((x) => euro(x.waarde)).join(", ").replace(/, ([^,]*)$/, " en $1")}: wat zijn die bedragen?`, opties: [["btw", "De btw die elke onderneming ontving"], ["waarde", "De toegevoegde waarde van elke onderneming"], ["prijs", "De verkoopprijs van elke onderneming"]], juist: "waarde", fout: "Denk terug aan stap 1. Trek de aankoopprijs af van de verkoopprijs, allebei excl. btw.",
      onder: () => [p("Verkoopprijs − aankoopprijs, allebei excl. btw:"), lijst(rijen.map((x, i) => `${namen[i]}: ${euro(x.vExcl)} − ${euro(x.aExcl)} = **${euro(x.waarde)}**`))] }),
    keuzeStap({ id: id("kost"), boven: () => kassaBord(keten, 6), q: `Was btw een kost of een opbrengst voor ${wie}?`, opties: [["kost", "Een kost"], ["opbrengst", "Een opbrengst"], ["geen", "Geen van beide"]], juist: "geen", fout: "Hoeveel zit er extra in de kassa? Zit daar nog btw bij?",
      onder: () => [mascotte([p("De btw kwam binnen en ging er weer uit. Een onderneming geeft de btw gewoon door: ze is een [[doorgeefluik]].")]), open({ id: "stap5.zonder", q: "Wat zou er extra in de kassa zitten als er geen btw bestond?", rijen: 2, optioneel: true, model: "Precies hetzelfde bedrag, bij dezelfde prijzen exclusief btw." })] }),
  ];
}

function schemaOefening() {
  const KOST = ["Ja: drager van de btw", "Nee: doorgeefluik", "Niet van toepassing"];
  const rij = [["Betaalt btw bij aankoop?", ["Ja", "Nee"], "Ja", "Ja"], ["Mag die btw afgetrokken worden?", ["Ja", "Nee"], "Nee", "Ja"], ["Ontvangt btw bij verkoop?", ["Ja", "Nee"], "Nee", "Ja"], ["Is btw een kost?", KOST, "Ja: drager van de btw", "Nee: doorgeefluik"], ["Is btw een opbrengst?", KOST, "Niet van toepassing", "Nee: doorgeefluik"]];
  const veld = (kant, i) => ({ k: kant + i, soort: "keuze", lijst: true, label: rij[i][0], opties: rij[i][1], antw: rij[i][kant === "c" ? 2 : 3] });
  const ids = rij.map((_, i) => i);
  return { id: "stap5.schema", titel: "Naast elkaar: consument en onderneming", vraag: "Vul het schema in.", algemeen: "Denk terug aan jouw kassa. Bleef er btw over? Kreeg de consument iets terug? En verkoopt de consument iets?",
    velden: ids.flatMap((i) => [veld("c", i), veld("o", i)]),
    opmaak: (e) => h("div", { class: "kostschema" }, h("div", { class: "vak w" }, h("h3", {}, "De portemonnee: consument"), ids.map((i) => h("div", { class: "vraag" }, e["c" + i]))), h("div", { class: "vak w" }, h("h3", {}, "De kassa: onderneming"), ids.map((i) => h("div", { class: "vraag" }, e["o" + i])))),
    oplossing: rij.map(([q, , c, o], i) => `${q} Consument: **${c}**. Onderneming: **${o}**`) };
}

/* Wie juist voorspelde, krijgt een bevestiging. De anderen kiezen opnieuw. Bij Bekijk alles staat de vraag er altijd. */
const juistVoorspeld = () => S().antw.voorspel?.v === "nee";
const voorspellingAf = () => juistVoorspeld() || S().antw["stap5.blijf"]?.v === "nee";
const legUitAf = () => { const k = S().antw["stap5.kies"]?.v; return k === "ai" ? openKlaar("stap5.chat", true)() : k === "uitleg" && gekozen("stap5.vorm")() && openKlaar("stap5.uitleg", true)(); };
function voorspellingKaart() {
  if (juistVoorspeld()) return kaart({ titel: "Jouw voorspelling" }, p("Is btw een kost voor de onderneming? Bij de start koos je: **Nee**. Dat klopt!"));
  return kaart({ titel: "Jouw voorspelling" }, p("Is btw een kost voor de onderneming? Bij de start koos je: **Ja**."),
    keuze({ id: "stap5.blijf", q: "Blijf je bij dit antwoord?", opties: [["ja", "Ja"], ["nee", "Nee"]], juist: "nee", fout: "Denk terug aan jouw kassa. Bleef er btw over, of kwam er btw te kort?" }));
}
function legUitScherm(r) {
  const vorm = h("div", {}), doos = h("div", {});
  const teksten = { vertel: ["Vertel het in één minuut aan een medeleerling of je leerkracht. Een kaartje met vier trefwoorden mag.", "Mijn vier trefwoorden"], teken: ["Teken de weg van het geld op papier en licht je tekening kort toe aan iemand.", "Dit zeg ik bij mijn tekening"], schrijf: ["Schrijf het in drie of vier zinnen en beantwoord daarna één mondelinge vraag.", "Mijn uitleg"] };
  const b = { betaald: euro(r.aBtw), ontvangen: euro(r.vBtw), door: euro(r.door) };
  const uitleg = () => {
    const toon = () => { const k = S().antw["stap5.vorm"]?.v; leeg(vorm, k ? [p(teksten[k][0]), open({ id: "stap5.uitleg", q: teksten[k][1], rijen: k === "schrijf" ? 6 : 3, hulp: ["Bij de aankoop betaalt de onderneming … btw. Die mag de onderneming …", "Bij de verkoop ontvangt de onderneming … btw. Die moet …", "Daarom is btw voor de onderneming geen …", "Bij de consument is dat anders, want …"], model: [...C().model6(b), "Ontbreekt er iets in jouw antwoord? Vul het hierboven aan."], modelKnop: "Vergelijk met een voorbeeld" }), p("Is er niemand vrij? Neem jezelf één minuut op. Later luistert er iemand naar."),
      h("details", { "data-mag": "" }, h("summary", {}, "Voor wie luistert"), p("Stel één extra vraag. Geef daarna een medal en een mission."),
        [["En als de winkel niets verkoopt aan klanten, wat gebeurt er dan met de btw die de winkel betaalde?", "Die mag de winkel nog steeds aftrekken of terugvragen."], ["Waarom mag jij als consument de btw niet aftrekken?", "Je verkoopt niet door: bij jou stopt de keten."]].map(([q, a]) => h("details", {}, h("summary", {}, q), p("Mogelijk antwoord, pas na de uitleg openen: " + a))),
        open({ id: "stap5.medal", q: "Medal: “Dit legde je sterk uit: …”", rijen: 2, optioneel: true }), open({ id: "stap5.mission", q: "Mission: “Je uitleg wordt nog sterker als je ook …”", rijen: 2, optioneel: true }))] : ""); };
    const kz = kaart({ titel: "Leg het uit" }, p("**Voor wie is btw een kost, en voor wie niet? Hoe komt dat?** Gebruik cijfers uit jouw kassa."), keuze({ id: "stap5.vorm", q: "Kies hoe je het uitlegt:", opties: [["vertel", "Vertel"], ["teken", "Teken"], ["schrijf", "Schrijf"]] }), vorm);
    kz.addEventListener("voortgang", (e) => { if (!vorm.contains(e.target)) toon(); });
    toon();
    return kz;
  };
  const ai = () => { const rt = R("stap4b"), m = (t) => (rt === "samen" ? h("mark", {}, t) : t); return kaart({ titel: "Verbeter de AI" }, p("Een leerling vroeg aan AI of btw een kost is voor een winkel. Dit was het antwoord:"),
    h("div", { class: "chat" }, "“", m("Ja, btw is een kost voor de winkel."), " De winkel betaalt btw aan de leverancier ", m("en krijgt die nooit terug."), " ", m("De btw die klanten betalen, is een opbrengst, waardoor de winkel er meestal toch iets aan verdient."), "”"),
    rt === "samen" && p("De foute stukken zijn onderstreept."), rt === "duwtje" && p("Er zitten drie fouten in."), open({ id: "stap5.chat", q: "Zoek de fouten en verbeter ze.", rijen: 5, model: [h("div", {}, lijst(["Btw is geen kost voor de winkel.", "De winkel mag de betaalde btw aftrekken.", "De ontvangen btw is geen opbrengst, want ze moet worden doorgestort. Dus verdient de winkel er niets aan."])), "Ontbreekt er iets in jouw antwoord? Vul het hierboven aan."], modelKnop: "Vergelijk met de oplossing" })); };
  const toonKeuze = () => { const k = S().antw["stap5.kies"]?.v; leeg(doos, KIJK ? [ai(), uitleg()] : k === "ai" ? ai() : k === "uitleg" ? uitleg() : ""); };
  const kies = keuze({ id: "stap5.kies", q: "Je kiest er één.", opties: [["ai", "Ik verbeter een fout antwoord van AI"], ["uitleg", "Ik leg het zelf uit"]], onder: true });
  kies.addEventListener("voortgang", toonKeuze); toonKeuze();
  return achtereen({ maak: voorspellingKaart, klaar: voorspellingAf }, () => [kaart({ titel: "Kies je opdracht" }, kies), doos]);
}
const OPDRACHT = {
  A: { klaar: () => oefAf("stap6.a." + productNaam()) && openKlaar("stap6.a1", true)() && !!antwoord("stap6.a2"), maak: () => { const a = C().opdrachtA, id = "stap6.a." + productNaam();
    const o = a.echt ? { vraag: `Pukkelpop gaf echte prijzen voor een dagticket: ${euro(a.echt[0].incl)} met 6% btw en ${euro(a.echt[1].incl)} met 12% btw. Bereken bij allebei de prijs excl. btw. Rond af op de cent.`, velden: a.echt.map((e, i) => ({ k: "e" + i, label: `Excl. btw, bij ${e.tarief}%`, kleur: "groen", antw: e.excl, fout: (w) => Reken.fouten.terug(w, { totaal: e.incl, tarief: e.tarief }) })), oplossing: a.echt.map((e) => `${euro(e.incl)} / ${Reken.getal(100 + e.tarief)} = **${euro(e.excl)}**`) }
      : { vraag: `De prijs was ${euro(a.nu)} incl. ${a.van}% btw (${a.noot}). Stel dat het tarief stijgt naar ${a.naar}%. Rond af op de cent.`, velden: [{ k: "s", label: `Prijs incl. ${a.naar}% btw, als de prijs stijgt`, kleur: "blauw", antw: a.straks, fout: (w) => Reken.fouten.totaal(w, { prijs: a.was, tarief: a.naar }) }, { k: "z", label: "Prijs excl. btw, als de klant evenveel blijft betalen", kleur: "groen", antw: a.zelfdeExcl, fout: (w) => Reken.fouten.terug(w, { totaal: a.nu, tarief: a.naar }) }],
        oplossing: [`Prijs excl. btw nu: ${euro(a.nu)} / ${Reken.getal(100 + a.van)} = ${euro(a.was)}`, `Prijs stijgt: ${euro(a.was)} + ${a.naar}% = ${euro(a.was)} + ${euro(btwVan(a.was, a.naar))} = **${euro(a.straks)}**`, `Klant betaalt evenveel: ${euro(a.nu)} / ${Reken.getal(100 + a.naar)} = **${euro(a.zelfdeExcl)}**, in plaats van ${euro(a.was)}`] };
    return [kaart({ titel: "A. Wat doet de ondernemer met de prijs?" }, p(`Het tarief stijgt van ${a.van}% naar ${a.naar}%. De ondernemer kan de prijs verhogen, of de prijs gelijk houden.`), oefening({ id, plan: 3, ...o })),
      kaart({}, open({ id: "stap6.a1", q: "Wie voelt de verhoging als de prijs stijgt? En als de prijs gelijk blijft?", model: "Als de prijs stijgt: de klant. Als de prijs gelijk blijft: de ondernemer, want die houdt minder over." }), open({ id: "stap6.a2", q: "Wat zou jij doen als ondernemer? Waarom?" }))]; } },
  B: { klaar: () => [1, 2, 3].every((n) => antwoord("stap6.b" + n)), maak: () => { const link = Instel.nu.terzake.link; return [link && kaart({ titel: "B. Kijk of lees" }, p("Kies: bekijk het fragment van Terzake, of lees de sketch eronder. Allebei mag ook."), h("h3", {}, "Kijk: Terzake over de tarieven"),
      p("Terzake legt producten voor aan politici. Kennen zij het juiste btw-tarief? Speel mee! Het gaat ook over een voorstel om 21% naar 22% te verhogen."),
      h("p", {}, h("a", { class: "knop tweede", ...naarBuiten(link) }, "Bekijk het fragment", nieuwTabblad())), h("p", { class: "klein" }, "Kijktijd: 4 min 38 s.")),
    kaart({ titel: link ? "Lees: Eén préparé, alstublieft" : "B. Eén préparé, alstublieft" }, p("Deze sketch is verzonnen. Ze gaat over het plan dat niet doorging: vers en kort houdbaar zou 12% worden, langer houdbaar bleef 6%."), h("div", { class: "sketch" }, ["**Klant:** Een broodje préparé, alstublieft.", "**Verkoper:** Welke? Die van 12% of die van 6%?", "**Klant:** Wat is het verschil?", "**Verkoper:** In die van 6% doe ik wat extra bewaarmiddelen.", "**Klant:** Dus de verse is duurder?", "**Verkoper:** Ik verkoop broodjes. De logica is van de overheid."].map((t) => p(t)))),
    kaart({}, [link ? "Welk probleem zie je in de sketch of in het fragment?" : "Welk probleem zie je in de sketch?", "Wat is lastig voor de ondernemer als er veel verschillende tarieven zijn?", "Bedenk zelf een absurd voorbeeld uit jouw context."].map((q, i) => open({ id: "stap6.b" + (i + 1), q, rijen: 2 })))]; } },
  C: { klaar: () => gekozen("stap6.c")() && !!antwoord("stap6.c1") && !!antwoord("stap6.c2"), maak: () => kaart({ titel: "C. Jij bent minister" }, p("Kies één hervorming en verdedig ze tegenover een klasgenoot. Dit zijn voorstellen, geen beslissingen."), keuze({ id: "stap6.c", q: "Welke hervorming kies je?", onder: true, opties: [["9", "6% en 12% samenvoegen tot één tarief van 9%"], ["22", "21% verhogen naar 22%"], ["0", "Basisproducten zoals groenten en fruit naar 0%"]] }),
    Instel.nu.terzake.link && h("p", { class: "klein" }, "Over 21% verhogen naar 22% gaat het ook in ", h("a", naarBuiten(Instel.nu.terzake.link), "het fragment van Terzake", nieuwTabblad()), "."),
    open({ id: "stap6.c1", q: "Wie merkt ze het meest?", hulp: "Ik kies voor …, omdat …" }), open({ id: "stap6.c2", q: "Wat antwoord je aan iemand die het niet eens is?", hulp: "Iemand kan zeggen dat …, maar …" })) },
};

/* ---------- Eindquiz ---------- */
/* De tariefwijzer bij vraag 2 verklapt vraag 1. Ze verschijnt pas als vraag 1 nagekeken is, en verdwijnt zodra de leerling vraag 1 opnieuw probeert. */
const vraag1Nagekeken = () => KIJK || (!!S().toets["quiz.1"]?.uit && !S().toets["quiz.1"].opnieuw);
function quizWijzer() {
  const el = h("div", {}); let stond = null;
  const teken = () => { const mag = vraag1Nagekeken(); if (mag !== stond) { stond = mag; leeg(el, mag ? tariefwijzer() : p("De tariefwijzer verschijnt hier als vraag 1 is nagekeken.", "klein")); } };
  const luister = () => { if (el.isConnected) teken(); else document.removeEventListener("voortgang", luister); };
  setTimeout(() => document.addEventListener("voortgang", luister)); teken();
  return el;
}
const QUIZ = (() => { const f = G.fiets, t = f.tarief, vb = btwVan(f.verkoop, t), ab = btwVan(f.aankoop, t), fact = { lijn: "1 fiets", excl: f.aankoop, tarief: t };
  const verhaal = `De winkel koopt een fiets voor ${euro(f.aankoop)} en verkoopt hem voor ${euro(f.verkoop)}, allebei excl. 21% btw.`, tar = ["0%", "6%", "12%", "21%"];
  return {
    Starter: [
      { id: "quiz.1", nr: 1, apart: true, terug: "2a", vraag: "Som de vier btw-tarieven op.", velden: VIER_TARIEVEN },
      { id: "quiz.2", nr: 2, terug: "2a", vraag: "Zoek op in de tariefwijzer: welk tarief geldt voor een nieuwe fiets? En voor een fietsherstelling (werkuren)?", beeld: quizWijzer, velden: [{ k: "n", soort: "keuze", lijst: true, label: "Nieuwe fiets", opties: tar, antw: "21%" }, { k: "h", soort: "keuze", lijst: true, label: "Fietsherstelling", opties: tar, antw: "6%" }] },
      { id: "quiz.3", nr: 3, terug: 1, vraag: `${verhaal} Bereken de toegevoegde waarde.`, velden: [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: f.verkoop - f.aankoop }] },
      { id: "quiz.4", nr: 4, terug: "2b", vraag: `${verhaal} Bereken de btw op de verkoop en de prijs incl. btw.`, velden: [{ k: "b", label: "Btw op de verkoop", kleur: "rood", antw: vb }, { k: "i", label: "Prijs incl. btw", kleur: "blauw", antw: f.verkoop + vb }] },
      { id: "quiz.5", nr: 5, terug: "3b", vraag: "Duid op de aankoopfactuur de maatstaf van heffing, het btw-bedrag en het totaal aan.", velden: [mk.begrippen(fact, ["incl", "maatstaf", "btw"])], opmaak: (e) => e.plaats },
      { id: "quiz.6", nr: 6, terug: 5, vraag: "Voor wie is de btw een kost? Leg uit in één zin.", velden: [{ k: "w", soort: "keuze", label: "De btw is een kost voor", opties: ["De winkel", "De klant", "Allebei"], antw: "De klant" }], model: "Voor de klant. Die kan de btw niet aftrekken." }],
    "In ontwikkeling": [
      { id: "quiz.7", nr: 7, terug: 1, vraag: "Geef twee voorbeelden van hoe een fietsenwinkel waarde toevoegt. Waarom betalen klanten daarvoor?", model: "Bijvoorbeeld: advies, een proefrit, afstellen of service." },
      { id: "quiz.8", nr: 8, terug: "3a", vraag: `Een helm kost ${euro(f.helm)} incl. 21% btw. Wat is de prijs excl. btw?`, velden: [{ k: "e", label: "Prijs excl. btw", kleur: "groen", antw: exclVan(f.helm, t) }] },
      { id: "quiz.9", nr: 9, terug: 4, vraag: `${verhaal} Hoeveel btw stort de winkel door voor deze fiets?`, velden: [{ k: "d", label: "Door te storten", kleur: "rood", antw: vb - ab }] }],
    Gevorderd: [
      { id: "quiz.10", nr: 10, terug: 5, vraag: `${verhaal} De kassa start met ${euro(f.kassa)}. Hoeveel zit erin na aankoop, verkoop en doorstorten? Hoeveel van dat geld is dan nog btw?`, velden: [{ k: "k", label: "In de kassa", antw: f.kassa + f.verkoop - f.aankoop }, { k: "p", label: "Daarvan is nog btw", kleur: "rood", antw: 0 }] },
      { id: "quiz.11", nr: 11, terug: 5, vraag: `“De btw kost de winkel ${euro(ab)} en de klant ${euro(vb)}.” Klopt dat? Leg uit met de bedragen.`, model: `Enkel voor de klant. De winkel trekt de ${euro(ab)} af en stort de rest (${euro(vb - ab)}) door.` }],
  }; })();
const niveauGehaald = (n) => QUIZ[n].every((q) => toetsJuist(q.id));
const quizScherm = (id, niveau, titel, klaar) => ({ id, soort: "Test", titel, als: "Klaar als je alle vragen hebt beantwoord en nagekeken.", zonderHulp: true, klaar,
  maak: () => achtereen({ maak: () => toetsgroep(QUIZ[niveau]), klaar }, () => kaart({}, niveauStand(niveau))) });
function niveauStand(n) {
  const el = h("div", { role: "status" }), teken = () => leeg(el, h("p", {}, vet(n + ": "), niveauGehaald(n) ? "gehaald." : "nog niet gehaald. Je mag de vragen die nog niet lukten, opnieuw proberen."));
  const luister = () => { if (el.isConnected) teken(); else document.removeEventListener("voortgang", luister); };
  setTimeout(() => document.addEventListener("voortgang", luister)); teken();
  return el;
}
