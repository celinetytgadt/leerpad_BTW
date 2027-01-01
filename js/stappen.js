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
      { k: "h", label: "Bedrag excl. btw", kort: true, antw: prijs, fout: () => Inhoud.plannen[2].stappen[0] },
      { k: "btw", label: "Btw-bedrag", kort: true, antw: b, fout: (w) => w === t * 100 ? Reken.fouten.totaal(prijs + t * 100, x) : null },
      { k: "incl", label: "Bedrag incl. btw", kort: true, antw: prijs + b, fout: (w) => Reken.fouten.totaal(w, x) }],
      [`Bedrag excl. btw = ${euro(prijs)}`, `Btw-bedrag = ${som} **${euro(b)}**`, `Bedrag incl. btw = ${euro(prijs)} + ${euro(b)} = **${euro(prijs + b)}**`],
      ["", som, `${euro(prijs)} + btw-bedrag =`], vorm), ...meer };
  },
  terug(id, totaal, t, meer = {}, vorm = {}) {
    const e = exclVan(totaal, t), x = { totaal, tarief: t }, som = `${euro(totaal)} / ${Reken.getal(100 + t)} =`;
    return { id, plan: 3, ...mk.rijen([
      { k: "h", label: "Bedrag incl. btw", kort: true, antw: totaal, fout: () => Inhoud.plannen[3].stappen[0] },
      { k: "excl", label: "Bedrag excl. btw", kort: true, antw: e, fout: (w) => Reken.fouten.terug(w, x) },
      { k: "btw", label: "Btw-bedrag", kort: true, antw: totaal - e, fout: (w) => Reken.fouten.terugbtw(w, x) }],
      [`Bedrag incl. btw = ${euro(totaal)}`, `Bedrag excl. btw = ${som} **${euro(e)}**`, `Btw-bedrag = ${euro(totaal)} − ${euro(e)} = **${euro(totaal - e)}**`],
      ["", som, `${euro(totaal)} − bedrag excl. btw =`], vorm), ...meer };
  },
  factuur(id, f, meer) {
    const b = btwVan(f.excl, f.tarief), t = f.excl + b;
    return { id, plan: 4, vraag: `Een factuur van een ${f.verkoper.toLowerCase()} aan een ${f.koper.toLowerCase()}. Vul het btw-bedrag en het bedrag incl. btw (bij Te betalen) in.`, velden: mk.factuurvelden(f), opmaak: (e) => factuur(f, { cel: (k) => e[k] }),
      oplossing: [`Maatstaf van heffing: ${euro(f.excl)}`, `Btw-bedrag: ${f.tarief}% van ${euro(f.excl)} = **${euro(b)}**`, `Bedrag incl. btw: ${euro(f.excl)} + ${euro(b)} = **${euro(t)}**`], ...meer };
  },
  /* De vier begrippen op een ingevulde factuur zetten. */
  lezen: (id, f, meer) => ({ id, plan: 4, q: "Zet de vier begrippen op de factuur", vraag: "Zet de vier begrippen op de juiste plaats.", velden: [mk.begrippen(f)], opmaak: (e) => e.plaats,
    oplossing: [`Bedrag excl. btw en maatstaf van heffing: allebei bij **${euro(f.excl)}**`, `Btw-bedrag: bij **${euro(btwVan(f.excl, f.tarief))}**`, `Bedrag incl. btw: bij **${euro(inclVan(f.excl, f.tarief))}**`], ...meer }),
  factuurvelden: (f) => [
    { k: "btw", label: "Btw-bedrag", kort: true, antw: btwVan(f.excl, f.tarief), fout: (w) => Reken.fouten.btwbedrag(w, f) },
    { k: "incl", label: "Bedrag incl. btw", kort: true, antw: inclVan(f.excl, f.tarief), fout: (w) => Reken.fouten.totaal(w, { prijs: f.excl, tarief: f.tarief }) }],
  begrippen: (f, begrippen = ["maatstaf", "incl", "excl", "btw"]) => ({ k: "plaats", soort: "plaats", begrippen, factuur: f, fout: (v) => v.maatstaf === "incl" ? "Op welk bedrag is de btw berekend?" : null }),
};
const uitgewerkt = (vraag, inhoud) => kaart({ titel: "Uitgewerkt voorbeeld", klas: "uitleg" }, p(vraag), inhoud);
const zinPrijs = (cent) => `${C().wat2} ${euro(cent)} excl. ${C().tarief}% btw.\nBereken het btw-bedrag en het bedrag incl. btw.`;
const zinTerug = (cent) => `${C().wat2} ${euro(cent)} incl. ${C().tarief}% btw.\nBereken het bedrag excl. btw en het btw-bedrag.`;
const productNaam = () => S().context || "hotel";
/* e = de invulvelden. Zonder e staat alles ingevuld. */
const terugTabel = (e) => h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, ["Tarief", "Bedrag incl. btw", e ? "Bedrag excl. btw" : "Bedrag excl. btw = bedrag incl. btw / (1 + btw-tarief)"].map((t) => h("th", {}, t)))),
  h("tbody", {}, Object.entries(G.tabel3).map(([t, prijs]) => h("tr", {}, h("th", { scope: "row" }, t + "%"), h("td", {}, euro(prijs)), h("td", {}, e ? h("span", { class: "bewerking" }, euro(prijs), e["d" + t], " = ", e["x" + t]) : rijk(`${euro(prijs)} / ${Reken.getal(100 + Number(t))} = **${euro(exclVan(prijs, Number(t)))}**`)))))));

const openStuk = (o) => ({ maak: () => kaart({}, open(o)), klaar: openKlaar(o.id, !!o.model) });

const VIER_TARIEVEN = [{ k: "v", soort: "vier", label: "De vier tarieven", antw: "0%, 6%, 12%, 21%" }];
const maatstafVraag = ([excl, btw, incl]) => ({ vraag: `Op een factuur staat: ${euro(excl)}, ${euro(btw)} en ${euro(incl)}. Welk bedrag is de maatstaf van heffing?`, velden: [{ k: "m", soort: "keuze", label: "Maatstaf van heffing", opties: [excl, btw, incl].map((b) => euro(b)), antw: euro(excl) }] });

/* Schermen die in de stappen gelijk zijn. Elk scherm heeft een soort (Denk, Lees, Oefen of Test). Die staat bovenaan, tenzij er een kop is. als = wat de knop "Wat moet ik nog doen?" zegt. */
const stapNaam = (n) => deel("stap" + n)?.nr || n;
const denkScherm = (id, o, titel = "Wat denk jij?") => ({ id: "denk", soort: "Denk", titel, als: "Klaar als je iets hebt gekozen.", klaar: () => !!S().antw[id]?.v, maak: () => denkvraag({ id, ...(typeof o === "function" ? o() : o) }) });
/* id = "stap1", formule = "de formule = de berekening", boven(fout) = wat er boven de routekeuze staat. */
const schermStart = (id, vraag, velden, formule, boven) => ({ id: "route", soort: "Kies je route", titel: "Kies je route", kiestRoute: true, als: "Klaar als je een route start. Zo krijg je oefeningen die bij je passen.", klaar: routeKlaar(id),
  maak: () => achtereen({ maak: () => kaart({}, startvraag(id, { vraag, velden, formule })), klaar: startKlaar(id) }, () => [boven?.(S().toets["start." + id]?.uit === "fout"), routekeuze(id)]) });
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
const schermCheck = (id, delen, herhaal, { erbij, bijAf = altijd, na, slotBeeld, ...meer } = {}) => ({ id: "check", soort: "Test jezelf", titel: "Test jezelf", als: "Klaar als alles is ingevuld en nagekeken. Je krijgt meer dan één kans.", zonderHulp: true, klaar: (snel) => checkAf(id) && bijAf(snel),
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
  /* Een uitgewerkt voorbeeld (blijft) telt niet mee. */
  const oefs = stappen.filter((s) => !s.blijft), kop = () => (stappen[n].blijft ? "Voorbeeld" : oefs.length > 1 ? `${woord} ${oefs.indexOf(stappen[n]) + 1} van ${oefs.length}` : woord);
  const ga = (d) => { n += d; S().scherm[sleutel] = n; teken(); el.querySelector("h2[tabindex]").focus(); meld(el); };
  const vorige = maakKnop("tekstknop", () => ga(-1), `Vorige ${klein}`), volgende = maakKnop("knop", () => ga(1), `Volgende ${klein}`);
  /* data-bezig: er komen nog vragen. Zolang verbergt het scherm zijn eigen knop "Volgende". */
  const knoppen = () => { vorige.hidden = n === 0; volgende.hidden = n === stappen.length - 1 || !(KIJK || stappen[n].klaar()); el.toggleAttribute("data-bezig", n < stappen.length - 1); };
  const teken = () => { leeg(el, leesKnop(() => el), stappen[n - 1]?.blijft && stappen[n - 1].maak(), h("h2", { class: "teller", tabindex: "-1" }, kop()), stappen[n].maak(), h("div", { class: "knoppen wissel" }, vorige, volgende)); knoppen(); };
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
const naarStap = (nr, tekst) => [p(tekst), maakKnop("knop tweede", () => naarUitleg(nr), `Naar stap ${stapNaam(nr)} in het pad`)];
/* Oefeningen onder elkaar. Vanaf drie foute pogingen verwijst de app terug naar het pad. */
function herhaalBlok(stap, oefs) {
  const slot = h("div", {}), el = h("div", {}, oefs.map((o) => kaart({}, oefening(o))), slot);
  const kijk = () => { const fout = oefs.reduce((t, { id }) => { const x = S().oef[id]; return t + (x ? x.n - (x.s === "juist" ? 1 : 0) : 0); }, 0); leeg(slot, fout >= 3 ? h("div", { class: "feedback", style: "margin-bottom:1.1rem" }, naarStap(stap, "Dit is nog lastig. Bekijk dit onderdeel nog eens in het pad.")) : ""); };
  el.addEventListener("voortgang", kijk); kijk();
  return el;
}
/* Bij een foute opfrisvraag: eerst oefenen, daarna pas terug naar het pad. */
function opfrisOefeningen(basis, k, oefs = herhaalOefeningen(basis, k)) {
  const [eerste, ...rest] = oefs, nr = HERHAALSTAP[k];
  return [p("Oefen dit hieronder nog eens. Daarna mag je de vraag hierboven opnieuw proberen."), reeks(eerste, rest, null, (gelukt) => naarStap(nr, (gelukt ? "Het is gelukt." : "Dit is nog lastig.") + " Bekijk dit onderdeel nog eens in het pad van les 1."))];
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
const bewaarKaart = () => kaart({ titel: "Klaar voor vandaag? Bewaar je werk." }, p(App.bewaarUitleg()), p("Lever het bestand ook in via Classroom. Zo ziet je expert waar je hulp kunt gebruiken."), maakKnop("knop", () => App.download(), "Bewaar mijn werk"));

/* ---------- Alle onderdelen ---------- */
/* Titel, les en minuten staan in Inhoud.pad. De schermen van stap 1 tot 3 staan in les1.js, die van stap 4 en 5 in les2.js. */
const ONDERDELEN = [
  { id: "start", schermen: () => [
    { id: "gok", soort: "Denk", titel: "Doe een gok", als: "Klaar als je het antwoord hebt gezien. Een gok kan niet mislukken.", klaar: () => !!S().antw.gok?.gezien || !!S().context, maak: () => gokScherm() },
    { id: "kies", soort: "Kies je nieuws", titel: "Kies je nieuws", als: "Klaar als je één kaart hebt gekozen.", klaar: () => !!S().context, maak: () => [p("Btw is een belasting. Ze zit in de prijs van bijna alles wat je koopt en is vaak in het nieuws. Kies het nieuws dat jou het meest interesseert."),
      h("div", { class: "drie" }, Object.keys(Inhoud.contexten).map((id) => kaart({ klas: id === S().context ? "gekozen" : "" }, nieuwsbeeld(id), h("h2", {}, Instel.nu.artikels[id].titel),
        h("button", { type: "button", class: "knop", "data-c": id, "aria-pressed": String(id === S().context), onclick: () => { S().context = id; Werk.bewaar(); App.teken(`[data-c=${id}]`); } }, id === S().context ? "Gekozen" : "Kies dit nieuws"))))] },
    { id: "nieuws", soort: "Uitleg", titel: "Je nieuws", klaar: altijd, maak: () => [nieuwskaart(productNaam(), A()),
      kaart({ titel: "Drie vragen" }, p("Weet je dit nog niet? Doe gerust een gokje."), NIEUWSVRAGEN.map((q, i) => open({ id: "nieuws" + i, q, rijen: 2, optioneel: true })))] }] },

  { id: "voorspel", schermen: () => [
    { id: "voorspel", soort: "Denk", titel: "Voorspel", als: "Klaar als je iets hebt gekozen.", klaar: gekozen("voorspel"), maak: () => kaart({}, p("Bijna alles wat je koopt, bevat [[btw]]. Jij betaalt die aan de kassa. Maar ook de winkel betaalt btw bij een aankoop."),
      keuze({ id: "voorspel", q: "Is btw een kost voor de onderneming?", noot: "In stap 5 kijk je of je voorspelling klopt.", opties: [["ja", "Ja"], ["nee", "Nee"]] }), open({ id: "voorspel.waarom", q: "Waarom denk je dat?", rijen: 2, optioneel: true })) },
    { id: "doelen", soort: "Uitleg", titel: "Je doelen", klaar: altijd, maak: () => doelenScherm() }] },

  ...LES1,

  { id: "terugblik1", schermen: () => [
    { id: "vragen", soort: "Terugblik", titel: "Zonder terug te kijken", als: "Klaar als de vier vragen een antwoord hebben.", zonderHulp: true, klaar: () => ["tb1.1", "tb1.3", "tb1.4", "tb1.5"].every(toetsGedaan), maak: () => toetsgroep([
      { id: "tb1.1", nr: 1, tweedeKans: true, terug: "2a", vraag: "Som de vier btw-tarieven op.", velden: VIER_TARIEVEN },
      { id: "tb1.3", nr: 2, tweedeKans: true, terug: "2b", vraag: "Een lamp kost € 70 excl. btw, het tarief is 21%. Hoeveel betaal je?", velden: [{ k: "i", label: "Je betaalt", kleur: "blauw", antw: inclVan(G.lamp.prijs, 21) }] },
      { id: "tb1.4", nr: 3, tweedeKans: true, terug: "3a", vraag: `Een strip kost ${euro(G.strip.totaal)} incl. ${G.strip.tarief}% btw. Wat is het bedrag excl. btw?`, velden: [{ k: "e", label: "Bedrag excl. btw", kleur: "groen", antw: exclVan(G.strip.totaal, G.strip.tarief) }] },
      { id: "tb1.5", nr: 4, tweedeKans: true, terug: "3b", ...maatstafVraag(G.terugfactuur) }], { blijft: true }) },
    { id: "kijk", soort: "Denk", titel: "Kijk terug", klaar: altijd, maak: () => [kaart({ titel: "Kijk terug" }, open({ id: "tb1.zeker", q: "Welke vraag was moeilijker dan je dacht? Wat dacht je eerst?", rijen: 2, optioneel: true }), keuze({ id: "tb1.route", q: "Paste de route die je koos?", opties: [["gemakkelijk", "Te gemakkelijk"], ["goed", "Juist goed"], ["moeilijk", "Te moeilijk"]] })), herhaalScherm(1),
      kaart({ titel: "Slim leren", klas: "uitleg" }, p("Maak morgen de oefeningen bij Herhalen. Start over een week met les 2.")), bewaarKaart()] }] },

  { id: "fris2", schermen: () => [
    { id: "vragen", soort: "Opfrissen", titel: "Zes vragen", als: "Klaar als de zes vragen een antwoord hebben.", zonderHulp: true, klaar: () => ["fr2.1", "fr2.2", "fr2.3", "fr2.4", "fr2.5", "fr2.6"].every(toetsGedaan), maak: () => { const x = G.fris2; return [
      toetsvraag({ id: "fr2.1", nr: 1, bijFout: () => opfrisOefeningen("fris2.waarde", "waarde"), vraag: `Een onderneming koopt voor ${euro(x.aankoop)} en verkoopt voor ${euro(x.verkoop)}. Hoeveel waarde voegt de onderneming toe?`, velden: [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: x.verkoop - x.aankoop }] }),
      toetsvraag({ id: "fr2.2", nr: 2, bijFout: () => [tariefwijzer(true), opfrisOefeningen("fris2.tarieven", "tarieven")], vraag: "Welk tarief hoort bij: een boek, een jas, een maaltijd op restaurant?", velden: [["boek", "Een boek", "6%"], ["jas", "Een jas", "21%"], ["resto", "Een maaltijd op restaurant", "12%"]].map(([k, label, antw]) => ({ k, label, antw, soort: "keuze", lijst: true, opties: ["0%", "6%", "12%", "21%"] })) }),
      toetsvraag({ id: "fr2.3", nr: 3, bijFout: () => opfrisOefeningen("fris2.btw", "btw"), vraag: `Een lamp kost ${euro(x.lamp)} excl. 21% btw. Hoeveel betaal je?`, velden: [{ k: "i", label: "Je betaalt", kleur: "blauw", antw: inclVan(x.lamp, 21) }] }),
      toetsvraag({ id: "fr2.4", nr: 4, bijFout: () => opfrisOefeningen("fris2.begrippen", "factuur", G.herhaal4.map((f, n) => mk.lezen(`fris2.begrippen.${n}`, f, { plan: null, algemeen: Inhoud.plannen[4].vraag }))), ...maatstafVraag(x.factuur) }),
      toetsvraag({ id: "fr2.5", nr: 5, bijFout: () => opfrisOefeningen("fris2.terug", "terug"), vraag: `Een product kost ${euro(x.totaal)} incl. 21% btw. Wat is het bedrag excl. btw?`, velden: [{ k: "e", label: "Bedrag excl. btw", kleur: "groen", antw: exclVan(x.totaal, 21) }] }),
      toetsvraag({ id: "fr2.6", nr: 6, bijFout: indirectUitleg, vraag: "Waarom is btw een indirecte belasting? Antwoord in één zin.", model: "Je betaalt de btw aan de winkel, en niet rechtstreeks aan de overheid." })]; } }] },

  ...LES2,

  { id: "stap6", schermen: () => [
    { id: "artikel", soort: "Uitleg", titel: "Je nieuws", klaar: altijd, maak: () => [kaart({ titel: "Kijk opnieuw naar je nieuws" }, p("Lees je drie antwoorden van bij de start opnieuw. Vul aan of verbeter wat je nu beter weet."), nieuwslink(A()), NIEUWSVRAGEN.map((q, i) => h("div", { style: "margin-bottom:1rem" }, h("h3", {}, q), h("p", {}, "Bij de start schreef je: ", vet(antwoord("nieuws" + i) || "nog niets")), open({ id: "stap6.nieuws" + i, q: `Nu zeg ik: ${q}`, kop: "Wat zeg je nu?", rijen: 2, optioneel: true })))),
      kaart({ titel: "Wat is er van het plan geworden?", klas: "uitleg" }, h("p", {}, A().afloop))] },
    { id: "opdracht", soort: "Oefen", titel: "Kies één opdracht", als: "Klaar als die ene opdracht af is.", klaar: () => { const k = S().antw["stap6.keuze"]?.v; return !!k && OPDRACHT[k].klaar(); }, maak: () => { const el = h("div", {}), doos = h("div", {}), toon = () => { const k = S().antw["stap6.keuze"]?.v; leeg(doos, KIJK ? Object.values(OPDRACHT).map((o) => o.maak()) : k ? OPDRACHT[k].maak() : ""); };
      const kz = kaart({ titel: "Kies één opdracht" }, keuze({ id: "stap6.keuze", q: "Welke opdracht maak jij?", opties: [["A", "A. Wat doet de ondernemer met de prijs?"], ["B", "B. Bekijk een filmpje over de tarieven"], ["C", "C. Jij bent minister"]], onder: true })); kz.addEventListener("voortgang", toon); toon(); el.append(kz, doos); return el; } },
    { id: "deel", soort: "Denk", titel: "Deel het", klaar: altijd, maak: () => kaart({ titel: "Deel het met iemand" }, p("Leg aan iemand uit waar jouw nieuws over gaat. Kies iemand die **ander** nieuws koos. Zoek samen één gelijkenis en één verschil tussen jullie voorbeelden."), open({ id: "stap6.gelijk", q: "Eén gelijkenis:", rijen: 2, optioneel: true }), open({ id: "stap6.verschil", q: "Eén verschil:", rijen: 2, optioneel: true })) }] },

  { id: "quiz", schermen: () => { const af = (n) => QUIZ[n].every((q) => toetsGedaan(q.id)); return [
    { id: "begin", soort: "Uitleg", titel: "Begin", klaar: altijd, maak: () => kaart({ titel: "Eindquiz: een fietsenwinkel" }, p("11 vragen. Fout? Dan mag je opnieuw."),
      p("Iedereen krijgt dezelfde vragen. Je krijgt hier geen hulp. Vraag 1 kijk je apart na. De andere antwoorden kijkt de app pas na als je alle vragen van een niveau hebt beantwoord. Lukt een vraag niet? Dan zie je naar welke stap je teruggaat."), h("h3", {}, "Wanneer haal je een niveau?"), h("div", { class: "niveaus" }, Inhoud.quizniveaus.map(([n, v, t]) => h("section", {}, h("h4", {}, n), h("p", { class: "klein" }, hoofd(v)), h("p", {}, hoofd(t))))), p("Een niveau is gehaald als al je antwoorden van dat niveau juist zijn. Je mag een vraag opnieuw proberen."), p("Deze niveaus gaan over het hele leerpad.")) },
    { ...quizScherm("starter", "Starter", "Vraag 1 tot 6", () => af("Starter")), wijzer: vraag1Nagekeken, wijzerStreng: true },
    quizScherm("ontwikkeling", "In ontwikkeling", "Vraag 7 tot 9", () => af("In ontwikkeling")),
    quizScherm("competent", "Competent", "Vraag 10 en 11", () => af("Competent")),
    { id: "reflectie", soort: "Denk", titel: "Slotreflectie", als: "Klaar als je vraag 1 en 2 hebt beantwoord.", klaar: () => ["slot.1", "slot.2"].every((i) => antwoord(i)), maak: () => kaart({ titel: "Slotreflectie" }, ["Welke fout heeft je het meest geleerd?", "Welke route hielp jou het best, en wanneer?", "Wat wil je nog vragen of herhalen?"].map((q, i) => h("div", { style: "margin-bottom:1rem" }, open({ id: "slot." + (i + 1), q, rijen: 2, optioneel: i === 2 })))) }]; } },

  { id: "week", schermen: () => { const x = G.week; return [
    { id: "vragen", soort: "Test jezelf", titel: "Vijf vragen", als: "Klaar als je alles hebt nagekeken.", zonderHulp: true, klaar: () => [1, 2, 3, 4, 5].every((n) => toetsGedaan("week." + n)), maak: () => toetsgroep([
      { id: "week.1", nr: 1, terug: "2a", vraag: "Som de vier btw-tarieven op.", velden: VIER_TARIEVEN },
      { id: "week.2", nr: 2, terug: "3a", vraag: `Een sleutelhanger kost ${euro(x.sleutelhanger)} incl. 21% btw. Wat is het bedrag excl. btw?`, velden: [{ k: "e", label: "Bedrag excl. btw", kleur: "groen", antw: exclVan(x.sleutelhanger, 21) }] },
      { id: "week.3", nr: 3, terug: 4, vraag: `Een winkel betaalt ${euro(x.betaald)} btw en ontvangt ${euro(x.ontvangen)} btw. Hoeveel btw betaalt de winkel aan de overheid?`, velden: [{ k: "d", label: "Te betalen aan de overheid", kleur: "rood", antw: x.ontvangen - x.betaald }] },
      { id: "week.4", nr: 4, terug: 4, vraag: "Wie draagt de btw?", velden: [{ k: "w", soort: "keuze", stil: true, label: "Wie draagt de btw?", opties: ["De fabriek", "De winkel", "De consument"], antw: "De consument" }] },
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
    open({ id: "stap2b.ticket", q: "Welke btw-tarieven staan erop? Hoeveel btw is er betaald?", rijen: 2, optioneel: true, extraKnop: knop("Ik heb geen ticket gevonden", 1) }));
  const voorbeeld = () => kaart({ titel: "Geen ticket gevonden?" }, p("Zoek de btw dan op dit voorbeeld."),
    voorbeeldTicket(t),
    h("div", { "data-mag": "" }, oefening({ id: "stap2b.ticket12", vraag: "Hoeveel btw is er in totaal betaald?", algemeen: "Zoek de rij waar btw en een percentage staat. Welk bedrag staat ernaast?", velden: [{ k: "b", label: "Totaal aan btw", kleur: "rood", antw: b }], plan: null, oplossing: [`Btw ${t.tarief}%: **${euro(b)}**`] })),
    knop("Ik heb toch een ticket", 0));
  const teken = () => leeg(el, KIJK ? [eigen(), voorbeeld()] : S().scherm[k] ? voorbeeld() : eigen());
  teken();
  return el;
};
const NIEUWSVRAGEN = ["Wat wordt er duurder, of zou er duurder worden?", "Wie voelt dat in de portemonnee?", "Naar wie gaat het extra geld?"];
/* Filmpje in Het Archief voor Onderwijs: opent in een nieuw tabblad */
const FILMPJE = "https://onderwijs.hetarchief.be/opdrachten/646a64a3-e8d1-4ba9-93e1-3dcd319b84c9", INSTAGRAM = "https://www.instagram.com/reel/DUX1ZXYjaev/";
const filmpje = () => {
  const naar = naarBuiten(FILMPJE);
  return kaart({ titel: "Bekijk het filmpje", klas: "film" },
    p("Je hebt je leerID nodig. Heb je die niet meer? Contacteer het secretariaat."),
    p("Let bij het kijken op deze vraag: **Yousri koopt een zakje chips. Waar zorgt hij zo voor?**"),
    h("p", {}, h("a", { ...naar, class: "knop" }, "Bekijk het filmpje (2m12)", nieuwTabblad())),
    h("a", naar, h("img", { src: "afbeeldingen/filmpje-btw.png", width: 910, height: 504, alt: "Filmpje van VRT: belastingen over de toegevoegde waarde" }), nieuwTabblad()));
};
/* De som onder elkaar, zoals op papier */
const waardeSom = (x, [koop, verkoop]) => h("table", { class: "som" }, h("tbody", {},
  h("tr", {}, h("th", { scope: "row" }, `Verkoopprijs van ${verkoop}`), h("td", {}, euro(x.verkoop))),
  h("tr", {}, h("th", { scope: "row" }, `Aankoopprijs van ${koop}`), h("td", {}, euro(x.aankoop))),
  h("tr", { class: "uitkomst" }, h("th", { scope: "row" }, "Toegevoegde waarde"), h("td", {}, `${euro(x.verkoop)} − ${euro(x.aankoop)} = `, vet(euro(x.verkoop - x.aankoop))))));

/* Hoogstens 5 cent ernaast: dan ligt het aan het afronden. */
const bijna = (w, juist) => Math.abs(w - juist) <= 5 && "Je berekening klopt bijna. Kijk je afronding nog eens na.";
const OPDRACHT = {
  A: { klaar: () => oefAf("stap6.a." + productNaam()) && openKlaar("stap6.a1", true)() && !!antwoord("stap6.a2"), maak: () => { const a = C().opdrachtA, id = "stap6.a." + productNaam();
    const o = a.echt ? { vraag: `Pukkelpop gaf echte prijzen voor een dagticket: ${euro(a.echt[0].incl)} met 6% btw en ${euro(a.echt[1].incl)} met 12% btw. Bereken bij allebei het bedrag excl. btw. Rond af op de cent.`, velden: a.echt.map((e, i) => ({ k: "e" + i, label: `Bedrag excl. btw, bij ${e.tarief}%`, kleur: "groen", antw: e.excl, fout: (w) => bijna(w, e.excl) || Reken.fouten.terug(w, { totaal: e.incl, tarief: e.tarief }) })), oplossing: a.echt.map((e) => `${euro(e.incl)} / ${Reken.getal(100 + e.tarief)} = **${euro(e.excl)}**`) }
      : { vraag: a.sinds ? `Het bedrag incl. ${a.van}% btw was ${euro(a.nu)} (${a.noot}). Op ${a.sinds} steeg het tarief naar ${a.naar}%. Rond af op de cent.` : `De huidige verkoopprijs incl. btw is ${euro(a.nu)}. Rond af op de cent.`, velden: [{ k: "s", label: a.sinds ? `Bedrag incl. ${a.naar}% btw, als de prijs stijgt` : `Wat is de prijs incl. btw als het tarief verhoogt van ${a.van}% naar ${a.naar}%?`, kleur: "blauw", antw: a.straks, fout: (w) => bijna(w, a.straks) || Reken.fouten.totaal(w, { prijs: a.was, tarief: a.naar }) }, { k: "z", label: a.sinds ? "Bedrag excl. btw, als de consument evenveel blijft betalen" : "Wat wordt de prijs excl. btw als de prijs incl. btw gelijk blijft?", kleur: "groen", antw: a.zelfdeExcl, fout: (w) => bijna(w, a.zelfdeExcl) || Reken.fouten.terug(w, { totaal: a.nu, tarief: a.naar }) }],
        oplossing: [`Bedrag excl. btw nu: ${euro(a.nu)} / ${Reken.getal(100 + a.van)} = ${euro(a.was)}`, `De prijs stijgt: ${euro(a.was)} + ${a.naar}% = ${euro(a.was)} + ${euro(btwVan(a.was, a.naar))} = **${euro(a.straks)}**`, `De consument betaalt evenveel: ${euro(a.nu)} / ${Reken.getal(100 + a.naar)} = **${euro(a.zelfdeExcl)}**, in plaats van ${euro(a.was)}`] };
    return [kaart({ titel: "A. Wat doet de ondernemer met de prijs?" }, p(a.sinds ? `Het tarief steeg van ${a.van}% naar ${a.naar}%. De ondernemer kan de prijs verhogen, of de prijs gelijk houden.` : !a.echt ? "Als het btw-tarief stijgt, kan de ondernemer de prijs incl. btw verhogen of gelijk houden." : `Stel dat het tarief stijgt van ${a.van}% naar ${a.naar}%. De ondernemer kan de prijs verhogen of gelijk houden.`), oefening({ id, plan: 3, ...o })),
      kaart({}, open({ id: "stap6.a1", q: "Wie voelt de verhoging als de prijs stijgt? En als de prijs gelijk blijft?", model: "Als de prijs stijgt: de consument. Als de prijs gelijk blijft: de ondernemer, want die houdt minder over." }), open({ id: "stap6.a2", q: "Wat zou jij doen als ondernemer? Waarom?" }))]; } },
  B: { klaar: () => [1, 2, 3].every((n) => antwoord("stap6.b" + n)), maak: () => [
    kaart({ titel: "B. Bekijk een filmpje over de tarieven" }, p("De sketch gaat over een plan dat niet doorging. Verse afhaalmaaltijden zouden naar 12% gaan. Eten dat langer houdbaar is, bleef op 6%."), h("p", {}, h("a", { class: "knop tweede", ...naarBuiten(INSTAGRAM) }, "Bekijk de sketch op Instagram", nieuwTabblad())), p("Vraagt Instagram om aan te melden? Klik op het kruisje.", "klein")),
    kaart({}, ["Welk probleem zie je in de sketch?", "Wat is lastig voor de ondernemer als er veel verschillende tarieven zijn?", "Bedenk zelf een absurd voorbeeld uit jouw nieuws."].map((q, i) => open({ id: "stap6.b" + (i + 1), q, rijen: 2 })))] },
  C: { klaar: () => gekozen("stap6.c")() && !!antwoord("stap6.c1") && !!antwoord("stap6.c2"), maak: () => kaart({ titel: "C. Jij bent minister" }, p("Kies één hervorming en verdedig ze tegenover een medeleerling. Dit zijn voorstellen, geen beslissingen."), keuze({ id: "stap6.c", q: "Welke hervorming kies je?", onder: true, opties: [["9", "6% en 12% samenvoegen tot één tarief van 9%"], ["22", "21% verhogen naar 22%"], ["0", "Basisproducten zoals groenten en fruit naar 0%"]] }),
    open({ id: "stap6.c1", q: "Wie merkt ze het meest?", hulp: "Ik kies voor …, omdat …" }), open({ id: "stap6.c2", q: "Wat antwoord je aan iemand die het niet eens is?", hulp: "Iemand kan zeggen dat …, maar …" })) },
};

/* ---------- Eindquiz ---------- */
/* De tariefwijzer en de keuzelijsten bij vraag 2 verklappen vraag 1. Ze gaan pas open als vraag 1 nagekeken is, en weer dicht zodra de leerling vraag 1 opnieuw probeert. */
const vraag1Nagekeken = () => KIJK || (!!S().toets["quiz.1"]?.uit && !S().toets["quiz.1"].opnieuw);
function quizWijzer() {
  const el = h("div", {}); let stond = null;
  const teken = () => { const mag = vraag1Nagekeken(); if (mag !== stond) { stond = mag; leeg(el, mag ? tariefwijzer() : p("De tariefwijzer en de keuzelijsten gaan open als vraag 1 is nagekeken.", "klein")); if (!toetsJuist("quiz.2")) el.closest(".kaart")?.querySelectorAll("select").forEach((x) => { x.disabled = !mag; }); } };
  const luister = () => { if (el.isConnected) teken(); else document.removeEventListener("voortgang", luister); };
  setTimeout(() => document.addEventListener("voortgang", luister)); teken();
  return el;
}
const QUIZ = (() => { const f = G.fiets, t = f.tarief, vb = btwVan(f.verkoop, t), ab = btwVan(f.aankoop, t), fact = { lijn: "1 fiets", excl: f.aankoop, tarief: t }, dicht = () => !vraag1Nagekeken();
  /* Vraag 5: het totaal is fout. Is de vraag juist, dan toont de factuur het juiste totaal: dat is nodig bij vraag 10. */
  const metFout = { ...fact, foutTotaal: f.foutTotaal }, inkoop = { ...fact, get foutTotaal() { return toetsJuist("quiz.5") ? undefined : f.foutTotaal; } };
  const verhaal = `De winkel koopt een fiets voor ${euro(f.aankoop)} en verkoopt hem voor ${euro(f.verkoop)}, allebei excl. 21% btw.`, tar = ["0%", "6%", "12%", "21%"];
  return {
    Starter: [
      { id: "quiz.1", nr: 1, apart: true, terug: "2a", vraag: "Som de vier btw-tarieven op.", velden: VIER_TARIEVEN },
      { id: "quiz.2", nr: 2, terug: "2a", vraag: "Zoek op in de tariefwijzer: welk tarief geldt voor een fietshelm? En voor een fietsherstelling (werkuren)?", beeld: quizWijzer, velden: [{ k: "n", soort: "keuze", lijst: true, dicht, label: "Fietshelm", opties: tar, antw: "21%" }, { k: "h", soort: "keuze", lijst: true, dicht, label: "Fietsherstelling", opties: tar, antw: "6%" }] },
      { id: "quiz.3", nr: 3, terug: 1, vraag: `${verhaal} Bereken de toegevoegde waarde.`, velden: [{ k: "w", label: "Toegevoegde waarde", kleur: "groen", antw: f.verkoop - f.aankoop }] },
      { id: "quiz.4", nr: 4, terug: "2b", vraag: `${verhaal} Bereken het btw-bedrag op de verkoop en het bedrag incl. btw.`, velden: [{ k: "b", label: "Btw-bedrag op de verkoop", kleur: "rood", antw: vb }, { k: "i", label: "Bedrag incl. btw", kleur: "blauw", antw: f.verkoop + vb }] },
      { id: "quiz.5", nr: 5, terug: "3b", vraag: "Dit is de aankoopfactuur van de fiets.", velden: [mk.begrippen(inkoop, ["incl", "maatstaf", "btw"]), { k: "her", soort: "herstel", factuur: metFout, een: true }],
        /* Wie deze vraag voor 2.3.0 al juist had, krijgt vraag b niet meer: dan staat enkel de juiste factuur er. */
        beeld: () => toetsJuist("quiz.5") && !S().toets["quiz.5"].v.her && factuur(inkoop),
        opmaak: (e) => h("div", {}, p("**a.** Duid de maatstaf van heffing, het btw-bedrag en het bedrag incl. btw aan."), e.plaats, p("**b.** Eén bedrag klopt niet. Duid het aan en verbeter het.", "deelb"), e.her) },
      { id: "quiz.6", nr: 6, terug: 5, vraag: "Voor wie is de btw een kost? Leg uit in één zin.", velden: [{ k: "w", soort: "keuze", label: "De btw is een kost voor", opties: ["De winkel", "De consument", "Allebei"], antw: "De consument" }], model: "Voor de consument. Die kan de btw niet aftrekken." }],
    "In ontwikkeling": [
      { id: "quiz.7", nr: 7, terug: 1, vraag: "Geef twee voorbeelden van hoe een fietsenwinkel waarde toevoegt. Waarom betalen consumenten daarvoor?", model: "Bijvoorbeeld: de winkel geeft advies en stelt de fiets af. Consumenten betalen daarvoor omdat ze zo een fiets krijgen die bij hen past en meteen klaar is." },
      { id: "quiz.8", nr: 8, terug: "3a", vraag: `Een helm kost ${euro(f.helm)} incl. 21% btw. Wat is het bedrag excl. btw?`, velden: [{ k: "e", label: "Bedrag excl. btw", kleur: "groen", antw: exclVan(f.helm, t) }] },
      { id: "quiz.9", nr: 9, terug: 4, vraag: `${verhaal} Hoeveel btw betaalt de winkel aan de overheid voor deze fiets?`, velden: [{ k: "d", label: "Te betalen aan de overheid", kleur: "rood", antw: vb - ab }] }],
    Competent: [
      { id: "quiz.10", nr: 10, terug: 5, vraag: `${verhaal} De kassa start met ${euro(f.kassa)}. Hoeveel zit erin na de aankoop, de verkoop en de betaling aan de overheid? Hoeveel van dat geld is dan nog btw?`, velden: [{ k: "k", label: "In de kassa", antw: f.kassa + f.verkoop - f.aankoop }, { k: "p", label: "Daarvan is nog btw", kleur: "rood", antw: 0 }] },
      { id: "quiz.11", nr: 11, terug: 5, vraag: `“De btw kost de winkel ${euro(ab)} en de consument ${euro(vb)}.” Klopt dat? Leg uit met de bedragen.`, model: `Nee, dat klopt enkel voor de consument. De winkel trekt de ${euro(ab)} af en betaalt de rest (${euro(vb - ab)}) aan de overheid.` }],
  }; })();
const niveauGehaald = (n) => QUIZ[n].every((q) => toetsJuist(q.id));
const quizScherm = (id, niveau, titel, klaar) => ({ id, soort: "Test jezelf", titel, als: "Klaar als je alle vragen hebt beantwoord en nagekeken.", zonderHulp: true, klaar,
  maak: () => achtereen({ maak: () => toetsgroep(QUIZ[niveau]), klaar }, () => kaart({}, niveauStand(niveau))) });
function niveauStand(n) {
  const el = h("div", { role: "status" }), teken = () => leeg(el, h("p", {}, vet(n + ": "), niveauGehaald(n) ? "gehaald." : "nog niet gehaald. Je mag de vragen die nog niet lukten, opnieuw proberen."));
  const luister = () => { if (el.isConnected) teken(); else document.removeEventListener("voortgang", luister); };
  setTimeout(() => document.addEventListener("voortgang", luister)); teken();
  return el;
}
