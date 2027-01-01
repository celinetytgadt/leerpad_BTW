/* De schermen van stap 4 en 5. */
"use strict";

/* ---------- Stap 4: het geld volgen ---------- */
/* Het skateboard: betaling 1 en 2 doet de app voor, 3 en 4 zijn half ingevuld, 5 en 6 doet de leerling zelf. */
function skateStappen() {
  const sk = Inhoud.skateboard, { rijen } = Reken.keten(sk), wie = [...sk.map((s) => s.wie), "jou"], regel = (...x) => h("div", {}, h("span", { class: "links" }, x[0]), " ", h("span", {}, x[1]), " ", x.slice(2));
  const verkoop = (n, zin) => `${zin} voor ${euro(sk[n].verkoop)} excl. ${sk[n].tarief}% btw.`, stort = (n) => `${hoofd(wie[n])} betaalt btw aan de overheid.`;
  const voor = (i, titel, regels, noot) => ({ klaar: altijd, maak: () => h("div", {}, h("h3", {}, titel), schema(regels), noot && p(noot), kassaBord(sk, i + 1, i, true)) });
  const zelf = (i, o, vorm) => { let open = false; const k = "stap4.pad.kassa" + (i + 1);
    return vraagStap({ id: k, plan: i % 2 ? 5 : 2, ...o, opmaak: (e) => { const af = !!S().oef[k]?.s, vers = open && af; open = !af; return h("div", {}, vorm ? vorm(e) : h("div", { class: "velden" }, Object.values(e)), kassaBord(sk, i + (af ? 1 : 0), i, vers)); } }); };
  const verkoopVraag = (n, titel, vorm) => { const r = rijen[n], x = { prijs: r.vExcl, tarief: r.tarief }, koper = wie[n + 1] === "jou" ? "jij" : wie[n + 1];
    return zelf(2 * n, { titel, velden: [{ k: "b", label: `Btw-bedrag dat ${koper} betaalt`, kort: !!vorm, antw: r.vBtw, fout: (w) => Reken.fouten.btwbedrag(w, x) }, { k: "t", label: `Bedrag incl. btw dat ${koper} betaalt`, kort: !!vorm, antw: r.vIncl, fout: (w) => Reken.fouten.totaal(w, x) }],
      oplossing: [`Btw-bedrag: ${euro(r.vExcl)} * ${Reken.getal(r.tarief)} = **${euro(r.vBtw)}**`, `Bedrag incl. btw: ${euro(r.vExcl)} + ${euro(r.vBtw)} = **${euro(r.vIncl)}**`] }, vorm && ((e) => vorm(e, r))); };
  const stortVraag = (n, vraag, vorm) => { const r = rijen[n];
    return zelf(2 * n + 1, { titel: stort(n), vraag, algemeen: "Welke btw kwam binnen in de kassa, en welke ging er al uit?", velden: [{ k: "door", label: "Btw naar de overheid", kort: !!vorm, antw: r.door, fout: (x) => Reken.fouten.doorstorten(x, { ontvangen: r.vBtw, betaald: r.aBtw, wie: wie[n] }) }],
      oplossing: [`Ontvangen van ${wie[n + 1]}: **${euro(r.vBtw)}**`, `Zelf al betaald aan ${wie[n - 1]}: **${euro(r.aBtw)}**`, `Naar de overheid: ${euro(r.vBtw)} − ${euro(r.aBtw)} = **${euro(r.door)}**`] }, vorm && ((e) => vorm(e, r))); };
  /* In de tweede regel verschijnt vanzelf de btw die de leerling in de eerste regel typt. */
  const half = (e, r) => { const echo = h("span", {}), inp = e.b.querySelector("input"), toon = () => { echo.textContent = Reken.leesBedrag(inp.value) === null ? "..." : euro(Reken.leesBedrag(inp.value)); }; toon(); inp.addEventListener("input", toon);
    return h("div", { class: "schema" }, regel("Btw-bedrag =", `${euro(r.vExcl)} * ${Reken.getal(r.tarief)} =`, e.b), regel("Bedrag incl. btw =", [`${euro(r.vExcl)} + `, echo, " ="], e.t)); };
  const a = rijen[0];
  return [
    voor(0, verkoop(0, "De houthakker verkoopt hout aan de fabrikant"), [`Btw-bedrag = ${euro(a.vExcl)} * ${Reken.getal(a.tarief)} = **${euro(a.vBtw)}**`, `Bedrag incl. btw = ${euro(a.vExcl)} + ${euro(a.vBtw)} = **${euro(a.vIncl)}**`]),
    voor(1, stort(0), [`Naar de overheid = ${euro(a.vBtw)} − ${euro(0)} = **${euro(a.door)}**`], "De houthakker kocht niets aan, dus er gaat niets af."),
    verkoopVraag(1, verkoop(1, "De fabrikant verkoopt het skateboard aan de winkel"), half),
    stortVraag(1, "De fabrikant betaalde zelf al btw aan de houthakker. Die gaat er eerst af. Kijk in de kassa van de fabrikant.", (e, r) => h("div", { class: "schema" }, regel("Naar de overheid =", `${euro(r.vBtw)} − ${euro(r.aBtw)} =`, e.door))),
    verkoopVraag(2, verkoop(2, "De winkel verkoopt het skateboard aan jou")),
    stortVraag(2, "Nu zonder tussenstappen. Kijk in de kassa van de winkel en bereken het bedrag."),
  ];
}
const skateScherm = () => { const x = Inhoud.skateverhaal; return [kaart({ titel: "Het pad van een skateboard", klas: "uitleg" }, p(x.intro), lijst(x.schakels), p(x.tarief)), stapper("stap4.pad", skateStappen(), "Betaling")]; };

const bedrijfskolomUitleg = () => {
  const gsm = matchMedia("(max-width: 40rem)").matches; // daar staan de vakjes onder elkaar
  return [kaart({ titel: "Van onderneming tot consument", klas: "uitleg" }, p("Een product gaat meestal door meerdere handen. De ene onderneming verkoopt aan de volgende. Elke onderneming voegt er waarde aan toe."), p("Alle ondernemingen na elkaar vormen de **[[bedrijfskolom]]**. Eén onderneming daarin is een **[[schakel]]**. Op het einde staat de consument.")),
    kaart({}, kolomSchema(), p(`Het product gaat naar ${gsm ? "beneden" : "rechts"}, het geld naar ${gsm ? "boven" : "links"}. Elke onderneming betaalt een stuk btw aan de overheid.`)),
    kaart({ titel: "Hoeveel btw gaat er naar de overheid?", klas: "uitleg" }, p("Een onderneming ontvangt btw van wie bij haar koopt. Ze betaalde zelf ook btw bij haar aankoop. Enkel het verschil betaalt ze aan de overheid."), p("**Te betalen btw aan de overheid = ontvangen btw − betaalde btw**"), p("Een voorbeeld: een winkel ontvangt € 30 btw en betaalde zelf € 12 btw. De winkel betaalt € 30 − € 12 = € 18 aan de overheid."))];
};

const JUIST4 = { terug: "nee", zelfde: "jij" }, wieKlaar = (x) => () => S().antw["stap4." + x]?.v === JUIST4[x];
function wieScherm() {
  const sk = Inhoud.skateboard, { door, rijen } = Reken.keten(sk);
  return achtereen({ klaar: () => wieKlaar("terug")() && wieKlaar("zelfde")(), maak: () => kaart({ titel: "Na de zes betalingen" }, kassaBord(sk, 6), achtereen(
    { klaar: wieKlaar("terug"), maak: () => keuze({ id: "stap4.terug", q: `En jij? Krijg jij de ${euro(door)} btw terug?`, opties: [["ja", "Ja, alles"], ["deel", "Ja, een deel"], ["nee", "Nee, niets"]], juist: JUIST4.terug, fout: "Een onderneming trekt de btw af die ze zelf betaalde. Ben jij een onderneming?", onder: true }) },
    () => keuze({ id: "stap4.zelfde", q: `De overheid krijgt ${euro(door)}. Waar zie je dat bedrag nog?`, opties: [["jij", "Het is de btw die jij betaalde aan de winkel"], ["winkel", "Het is wat de winkel verdient"], ["prijs", "Het is het bedrag excl. btw"]], juist: JUIST4.zelfde, fout: "Kijk terug naar wat jij betaalde.", onder: true }))) },
  () => [kaart({ titel: "Wie draagt de btw?", klas: "uitleg" }, p("Elke onderneming betaalt een stukje aan de overheid. De [[consument]] betaalt het volledige bedrag en krijgt niets terug. De consument is de [[drager van de btw]]."),
    p(`Kijk naar het geld. Jij betaalde de ${euro(door)} btw aan de winkel, niet aan de overheid. De ondernemingen betaalden die btw daarna in stukken aan de overheid: ${rijen.map((r) => euro(r.door)).join(" + ")} = ${euro(door)}.`), p("Daarom is btw een **[[indirecte belasting]]**.")), toegevoegdeWaardeUitleg(rijen[1])]);
}
/* Stap 2a belooft deze uitleg. r = de rij van de fabrikant. */
const toegevoegdeWaardeUitleg = (r) => kaart({ titel: "Waarom heet het belasting over de toegevoegde waarde?", klas: "uitleg" },
  p(`Elke onderneming betaalt enkel btw op de waarde die ze zelf toevoegt. De fabrikant koopt hout voor ${euro(r.aExcl)} en verkoopt het skateboard voor ${euro(r.vExcl)}. De toegevoegde waarde is ${euro(r.waarde)}. ${r.tarief}% van ${euro(r.waarde)} is ${euro(btwVan(r.waarde, r.tarief))}. Dat is precies wat de fabrikant aan de overheid betaalt.`),
  p("Dit klopt per onderneming enkel als het tarief overal gelijk is.", "klein"));

/* Test jezelf: de zes betalingen van een nieuws, met drie lege bedragen en één fout bedrag. Versie A is het gekozen nieuws, B en C zijn de twee andere.
   Kiest de leerling ondertussen ander nieuws, dan loopt een begonnen test gewoon verder. */
const testNieuws = () => { if (KIJK) return productNaam(); if (!S().check.stap4) S().een.testnieuws = productNaam(); return S().een.testnieuws || productNaam(); };
const testContext = (i) => { const l = Object.keys(Inhoud.contexten); return Inhoud.contexten[l[(l.indexOf(testNieuws()) + i) % l.length]]; };
/* Alle betalingen onder elkaar. vak(k) = het invulveld, goed(k) = in een vorige versie al juist, staat = het foute bedrag (of niets als de leerling dat al vond). */
function testTabel(c, t, { vak = () => null, goed = () => false, verbeterd }) {
  const { rijen } = Reken.keten(c.keten), wie = [...c.keten.map((s) => s.wie), "jou"], bedrag = (b, soort, juist) => { const l = t.leeg.find((x) => x.betaling === b && x.soort === soort), fout = soort === "door" && t.fout.betaling === b;
    return (l && vak(l.k)) || h("span", { class: "bedrag" }, euro(fout && !verbeterd ? t.fout.staat : juist), ((l && goed(l.k)) || (fout && verbeterd)) && merkje(true)); };
  const cel = (naam, inhoud) => h("span", { class: "cel" }, h("small", {}, naam, h("span", { class: "vh" }, ": ")), inhoud), rij = (b, zin, ...cellen) => h("li", {}, h("div", {}, vet(`Betaling ${b}`), " ", zin), h("div", { class: "cellen" }, cellen));
  return h("div", {}, h("h3", {}, c.ketenTitel), h("ol", { class: "betalingen" }, rijen.flatMap((r, n) => [
    rij(2 * n + 1, `${c.keten[n].zin || `${hoofd(wie[n])} verkoopt aan ${wie[n + 1]}.`}${n ? "" : ` ${hoofd(wie[0])} kocht zelf niets aan.`}`, cel("Bedrag excl. btw", h("span", { class: "bedrag" }, euro(r.vExcl))), cel(`Btw-bedrag (${r.tarief}%)`, bedrag(2 * n + 1, "btw", r.vBtw)), cel("Bedrag incl. btw", bedrag(2 * n + 1, "incl", r.vIncl))),
    rij(2 * n + 2, `${hoofd(wie[n])} betaalt btw aan de overheid.`, cel("Btw naar de overheid", bedrag(2 * n + 2, "door", r.door)))])));
}
/* Vraag 3 van de test: versie A, B en C. */
const WIEVRAAG = [
  { q: "Wie draagt de btw?", opties: ["Elke onderneming een stuk", "De consument", "De overheid"], juist: "De consument", uitleg: "**De consument** draagt de btw en krijgt niets terug." },
  { q: "Wie betaalt de btw aan de overheid?", opties: ["Elke onderneming een stuk", "De consument", "Enkel de winkel"], juist: "Elke onderneming een stuk", uitleg: "Elke onderneming betaalt een stuk btw aan de overheid. De consument betaalt de btw aan de winkel." },
  { q: "Hoeveel btw draagt een onderneming zelf?", opties: ["Alle btw die ze ontvangt", "Het stuk dat ze aan de overheid betaalt", "Niets"], juist: "Niets", uitleg: "Niets. De onderneming trekt de btw af die ze zelf betaalde en geeft de rest door." }];
const checkStap4 = () => {
  const stand = () => S().check.stap4, DELEN = ["vul", "betaling", "echt"], alGoed = (k) => !KIJK && !!stand()?.goed?.vul?.includes(k), alJuist = (k) => !KIJK && stand()?.juist[k] !== undefined && !stand().beurt[k];
  const bovenaan = (k) => (DELEN.find((x) => !alJuist(x)) || "vul") === k;
  const tabel = (i, vak) => { const c = testContext(i); return testTabel(c, Reken.testketen(c.keten, i), { vak, goed: (k) => alGoed(k) || alJuist("vul"), verbeterd: alJuist("betaling") }); };
  const inTabel = (k, i) => bovenaan(k) && tabel(i);
  return schermCheck("stap4", () => [
    { k: "vul", perVeld: true, versies: [0, 1, 2].map((i) => () => {
      const c = testContext(i), { rijen } = Reken.keten(c.keten), t = Reken.testketen(c.keten, i), open = t.leeg.filter((x) => !alGoed(x.k));
      const fout = { incl: (r) => (w) => Reken.fouten.totaal(w, { prijs: r.vExcl, tarief: r.tarief }), btw: (r) => (w) => Reken.fouten.btwbedrag(w, { tarief: r.tarief }), door: (r, n) => (w) => Reken.fouten.doorstorten(w, { ontvangen: r.vBtw, betaald: r.aBtw, wie: c.keten[n].wie }) };
      const naam = { incl: "Bedrag incl. btw", btw: "Btw-bedrag", door: "Btw naar de overheid" }, van = (x) => Math.floor((x.betaling - 1) / 2);
      const som = { incl: (r) => `${euro(r.vExcl)} + ${euro(r.vBtw)}`, btw: (r) => `${euro(r.vExcl)} * ${Reken.getal(r.tarief)}`, door: (r) => `${euro(r.vBtw)} − ${euro(r.aBtw)}` };
      return { q: `Vul aan (${c.ketenTitel})`, vraag: `**Vul aan:** ${open.length > 1 ? `de ${open.length === 3 ? "drie" : "twee"} ontbrekende bedragen` : "het ontbrekende bedrag"}.${alJuist("betaling") ? "" : " Let op: één ander bedrag is fout. Dat zoek je hierna."}`,
        velden: open.map((x) => ({ k: x.k, label: `${naam[x.soort]} bij betaling ${x.betaling}`, kort: true, antw: x.bedrag, fout: fout[x.soort](rijen[van(x)], van(x)) })), opmaak: (e) => tabel(i, (k) => e[k]),
        uitwerking: () => schema([...open].sort((a, b) => a.betaling - b.betaling).map((x) => `Betaling ${x.betaling} = ${som[x.soort](rijen[van(x)])} = **${euro(x.bedrag)}**`)) }; }) },
    { k: "betaling", versies: [0, 1, 2].map((i) => () => {
      const c = testContext(i), { rijen } = Reken.keten(c.keten), { fout } = Reken.testketen(c.keten, i), r = rijen[fout.betaling / 2 - 1];
      return { q: `Zoek de fout (${c.ketenTitel})`, vraag: "**Zoek de fout:** duid de betaling aan, verbeter het bedrag en vul de zin aan.",
        velden: [{ k: "nr", soort: "keuze", label: "Welke betaling klopt niet?", opties: [1, 2, 3, 4, 5, 6].map((n) => "Betaling " + n), antw: "Betaling " + fout.betaling }, { k: "b", label: "Het juiste bedrag", antw: fout.juist }, { k: "want", soort: "zin", label: "Dit klopte niet, want ..." }],
        opmaak: (e) => h("div", {}, inTabel("betaling", i), e.nr, h("div", { class: "velden" }, e.b), e.want),
        na: () => h("div", { class: "feedback" }, p(`**Een voorbeeld:** Dit klopte niet, want ${i === 2 ? "de onderneming kocht zelf niets aan, dus alle btw die ze ontving gaat naar de overheid." : "de onderneming betaalde alle ontvangen btw aan de overheid, en vergat de btw af te trekken die ze zelf al betaalde."}`), p("Vergelijk met jouw zin.")),
        uitwerking: () => schema([`Betaling ${fout.betaling} = ${euro(r.vBtw)} − ${euro(r.aBtw)} = **${euro(r.door)}**`]) }; }) },
    /* Voor 2.4.0 was deze vraag in elke versie dezelfde. Wie ze toen beantwoordde, houdt die vraag bij dat antwoord. */
    { k: "echt", versies: [0, 1, 2].map((i) => () => { const x = WIEVRAAG[!KIJK && stand()?.beurt.echt?.q === WIEVRAAG[0].q ? 0 : i];
      return { q: x.q, velden: [{ k: "wie", soort: "keuze", label: x.q, opties: x.opties, antw: x.juist }], opmaak: (e) => h("div", {}, inTabel("echt", i), e.wie), uitwerking: () => p(x.uitleg) }; }) }],
    () => ["stap4", "skate"], { na: denkvraagNaTest,
      slotBeeld: (i) => h("div", { class: "checkvraag" }, h("h3", {}, "De kassa’s na de zes betalingen"), p("Iedereen startte met € 200."), kassaBord(testContext(i).keten, 6)) });
};
/* Niet verplicht. Bij Game hebben alle schakels 21%: daar staat Hotel erbij, om te vergelijken. */
const denkvraagNaTest = () => h("div", { "data-mag": "" }, kaart({}, h("details", {}, h("summary", {}, "Nog een denkvraag"), (productNaam() === "game" ? ["game", "hotel"] : [productNaam()]).map((id) => { const c = Inhoud.contexten[id], { rijen } = Reken.keten(c.keten);
  return h("div", { class: "checkvraag" }, h("h3", {}, c.ketenTitel), h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}), rijen.map((r) => h("th", { scope: "col" }, r.naam)))), h("tbody", {}, [["Toegevoegde waarde", "waarde"], ["Btw naar de overheid", "door"]].map(([naam, k]) => h("tr", {}, h("th", { scope: "row" }, naam), rijen.map((r) => h("td", {}, euro(r[k])))))))),
    open({ id: "stap4.extra." + id, q: c.extra5.vraag, model: c.extra5.model, rijen: 2, optioneel: true })); }))));

const STAP4 = { id: "stap4", schermen: () => [
  denkScherm("stap4.denk", { intro: "Je betaalt € 121 voor een skateboard: € 100 voor het skateboard en € 21 btw. De winkel betaalde zelf ook btw bij de aankoop.", q: "Betaalt de winkel die € 21 helemaal aan de overheid, denk je?", opties: [["alles", "Ja, de volledige € 21"], ["deel", "Nee, maar een deel"], ["niets", "Nee, de winkel houdt de € 21"]], juist: "deel", na: "Een deel. De winkel trekt de btw af die de winkel zelf al betaalde." }),
  { id: "uitleg", soort: "Uitleg", titel: "Uitleg", klaar: altijd, maak: bedrijfskolomUitleg },
  { id: "skate", soort: "Oefen", titel: "Het skateboard", als: "Klaar als je de zes betalingen deed.", klaar: () => KIJK || stapperKlaar(skateStappen()), maak: skateScherm },
  { id: "wie", soort: "Denk", titel: "Wie draagt de btw?", als: "Klaar als je de twee vragen juist hebt.", klaar: () => wieKlaar("terug")() && wieKlaar("zelfde")(), maak: wieScherm },
  checkStap4()] };
/* ---------- Stap 5: de kassa en de portemonnee ---------- */
const voorspelde = () => S().antw.voorspel?.t || "...";
const kostTip = "Tel wat er aan btw binnenkwam en wat eruit ging, ook naar de overheid. Wat blijft er over?";

/* Scherm 1: de voorspelling. Scherm 2: de kassa van de skateboardwinkel. */
const voorspellingKaart = () => {
  const uit = h("div", {}), toon = () => leeg(uit, (KIJK || gekozen("stap5.blijf")()) && mascotte(p("We kijken het na in de kassa van de skateboardwinkel.")));
  const kz = kaart({ titel: "Je voorspelling" }, p(`Is btw een kost voor de onderneming? Bij de start koos je: **${voorspelde()}**`), keuze({ id: "stap5.blijf", q: "Blijf je daarbij?", opties: [["ja", "Ja, ik blijf erbij"], ["nee", "Nee, ik verander van idee"]] }), uit);
  kz.addEventListener("voortgang", toon); toon();
  return kz;
};
function winkelStappen() {
  const sk = Inhoud.skateboard, r = Reken.keten(sk).laatste, voor = 20000 - r.aIncl + r.vIncl;
  return [
    keuzeStap({ id: "stap5.winkel.stop", boven: () => h("div", {}, p(`De winkel start met ${euro(20000)} in de kassa. Na de aankoop en de verkoop van het skateboard zit er ${euro(voor)} in de kassa.`), kassaBord(sk, 5, 4)), q: "Is al dit geld van de winkel?", opties: [["ja", "Ja"], ["nee", "Nee"]], juist: "nee", fout: "Welke betaling moet er nog gebeuren?",
      onder: () => tweeVakken("de winkel", euro(voor - r.door), euro(r.door), `ontvangen ${euro(r.vBtw)} − zelf al betaald ${euro(r.aBtw)}`) }),
    vraagStap({ id: "stap5.winkel.extra", titel: `De winkel betaalt ${euro(r.door)} aan de overheid. Hoeveel heeft de winkel nu meer dan bij de start?`, algemeen: `Vergelijk het bedrag bovenaan in de kassa met de start: ${euro(20000)}.`,
      velden: [{ k: "x", label: "Extra bij de winkel", antw: r.waarde }], oplossing: [`Winkel: ${euro(20000 + r.waarde)} − ${euro(20000)} = **${euro(r.waarde)}**`], opmaak: (e) => h("div", {}, kassaBord(sk, 6), h("div", { class: "velden" }, e.x)) }),
    keuzeStap({ id: "stap5.winkel.waarde", boven: () => kassaBord(sk, 6), q: `Wat is die ${euro(r.waarde)}?`, opties: [["btw", "De btw die de winkel ontving"], ["waarde", "De toegevoegde waarde van de winkel"], ["prijs", "De verkoopprijs van de winkel"]], juist: "waarde", fout: "Denk terug aan stap 1. Trek de aankoopprijs af van de verkoopprijs, allebei excl. btw.",
      onder: () => [p("Verkoopprijs − aankoopprijs, allebei excl. btw:"), p(`${euro(r.vExcl)} − ${euro(r.aExcl)} = **${euro(r.waarde)}**`)] }),
    keuzeStap({ id: "stap5.winkel.kost", boven: () => kassaBord(sk, 6), q: "Was btw een kost of een opbrengst voor de winkel?", opties: [["kost", "Een kost"], ["opbrengst", "Een opbrengst"], ["geen", "Geen van beide"]], juist: "geen", fout: "Hoeveel zit er extra in de kassa? Zit daar nog btw bij?" }),
  ];
}

/* Scherm 3: links de portemonnee, rechts de kassa. De leerling vult enkel de laatste rij in. */
const naastOefening = () => {
  const r = Reken.keten(Inhoud.skateboard).laatste, rijen = [["Btw betaald", r.vBtw, r.aBtw], ["Btw ontvangen", 0, r.vBtw], ["Btw naar de overheid", 0, r.door]];
  return { id: "stap5.naast", vraag: "Vul de laatste rij in.", q: "Zoveel btw was een kost: jij en de winkel", algemeen: kostTip,
    velden: [{ k: "jij", label: "Zoveel btw was een kost voor jou", kort: true, antw: r.vBtw, fout: () => "Kijk naar jouw kolom. Kreeg jij btw terug?" }, { k: "winkel", label: "Zoveel btw was een kost voor de winkel", kort: true, antw: 0, fout: () => kostTip }],
    oplossing: [`Jij: ${euro(r.vBtw)} betaald en niets terug = **${euro(r.vBtw)}**`, `De winkel: ${euro(r.vBtw)} ontvangen − ${euro(r.aBtw)} betaald − ${euro(r.door)} naar de overheid = **${euro(0)}**`],
    opmaak: (e) => h("div", { class: "tabel" }, h("table", { class: "naast" }, h("thead", {}, h("tr", {}, h("td", {}), h("th", { scope: "col" }, tekening("portemonnee"), "Jij"), h("th", { scope: "col" }, tekening("kassa"), "De winkel"))),
      h("tbody", {}, rijen.map(([naam, a, b]) => h("tr", {}, h("th", { scope: "row" }, naam), h("td", {}, euro(a)), h("td", {}, euro(b)))), h("tr", { class: "uitkomst" }, h("th", { scope: "row" }, "Zoveel btw was een kost"), h("td", {}, e.jij), h("td", {}, e.winkel))))) };
};
const naastUitleg = () => {
  const v = S().antw.voorspel?.v;
  return [kaart({ titel: "Voor wie is btw een kost?", klas: "uitleg" }, p("**De winkel** krijgt de btw binnen en geeft ze weer door. De winkel is een **[[doorgeefluik]]**. Voor de winkel is btw geen kost."), p("**Jij** betaalt de btw en krijgt niets terug. Jij bent de **[[drager van de btw]]**. Voor jou is btw wel een kost.")),
    mascotte([(KIJK || v === "nee") && p("Je voorspelling klopte."), (KIJK || v === "ja") && p("Je dacht eerst van wel. Nu weet je waarom het niet zo is.")]),
    h("div", { "data-mag": "" }, kaart({}, open({ id: "stap5.zonder", q: "Wat zou er extra in de kassa zitten als er geen btw bestond?", rijen: 2, optioneel: true, model: "Precies hetzelfde bedrag, bij dezelfde bedragen excl. btw." })))];
};

/* De berekening die bewijst dat btw geen kost is. Ze telt als één veld. */
const kostVraag = (wie) => `Hoeveel btw was een kost voor ${wie}? Bewijs het met een berekening.`;
const kostVeld = (nr, wie, { ontvangen, betaald, door }, vast, meer) => ({ k: "kost", soort: "som", label: nr + kostVraag(wie), fout: () => kostTip, ...meer,
  vakken: [["ontvangen", "Ontvangen btw", ontvangen], ["betaald", "Betaalde btw", betaald], ["door", "Btw naar de overheid", door], ["over", "Wat er overblijft", 0]].map(([k, naam, antw]) => ({ k, naam, antw, vast: vast.includes(k) })) });

/* Scherm 4: een oefening met het eigen nieuws. Na een foute versie B komt die leeg terug. */
const NIEUWS5 = "stap5/nieuws";
const nieuwsOefening = () => {
  const c = C(), r = Reken.keten(c.keten).laatste, wie = c.onderneming, id = "stap5.nieuws." + productNaam(), o = S().oef[id];
  /* Een afgewerkte oefening van voor 2.3.0 heeft maar één bedrag bij vraag 2: dan staat de rest van de berekening er al. */
  const oud = !!o?.s && typeof o.v.kost === "string";
  return { id, vraag: `${hoofd(wie)} betaalde ${euro(r.aBtw)} btw en ontving ${euro(r.vBtw)} btw.`,
    velden: [{ k: "door", label: `1. Hoeveel btw betaalt ${wie} aan de overheid?`, antw: r.door, fout: (w) => Reken.fouten.doorstorten(w, { ontvangen: r.vBtw, betaald: r.aBtw, wie }) || "Ontvangen btw − betaalde btw." }, kostVeld("2. ", wie, { ontvangen: r.vBtw, betaald: r.aBtw, door: r.door }, ["ontvangen", "betaald", oud && "door"], { formule: "Ontvangen btw − betaalde btw − btw naar de overheid = wat er overblijft", na: "Er blijft € 0 over. Btw was dus geen kost voor de onderneming, en ze verdiende er ook niets aan." }), { k: "klant", label: `3. Hoeveel btw was een kost voor ${c.klant}?`, antw: r.vBtw, fout: () => `Hoeveel btw betaalde ${c.klant}? Kwam daar iets van terug?` }], plan: 5,
    oplossing: [`Naar de overheid: ${euro(r.vBtw)} − ${euro(r.aBtw)} = **${euro(r.door)}**`, `${hoofd(wie)}: ${euro(r.vBtw)} − ${euro(r.aBtw)} − ${euro(r.door)} = **${euro(0)}**`, `${hoofd(c.klant)} betaalde **${euro(r.vBtw)}** en kreeg niets terug.`], opmaak: (e) => h("div", { class: "velden onder" }, e.door, e.kost, e.klant) };
};

/* Scherm 5: de bedragen, en leg het uit aan iemand. */
const check5Delen = () => [{ k: "bedragen", perVeld: true, versies: G.check5.map(({ een, wie, betaald, ontvangen }) => () => {
  const stand = S().check.stap5, al = (k) => !KIJK && !!stand?.goed?.bedragen?.includes(k), door = ontvangen - betaald;
  const alle = [{ k: "door", label: `Hoeveel btw betaalt ${wie} aan de overheid?`, antw: door, fout: (w) => Reken.fouten.doorstorten(w, { ontvangen, betaald, wie }) }, { k: "kost", soort: "bewijs", label: kostVraag(wie), bedragen: [ontvangen, betaald, door], antw: 0, fout: () => kostTip }, { k: "klant", label: "Hoeveel btw betaalden de consumenten?", antw: ontvangen }];
  const som = { door: `${euro(ontvangen)} − ${euro(betaald)}`, kost: `${euro(ontvangen)} − ${euro(betaald)} − ${euro(door)}` }, velden = alle.filter((f) => !al(f.k));
  return { q: `${een}: btw betaald ${euro(betaald)}, btw ontvangen ${euro(ontvangen)}`, vraag: `${een} betaalde ${euro(betaald)} btw en ontving ${euro(ontvangen)} btw.`, velden,
    opmaak: (e) => h("div", { class: "velden onder" }, alle.map((f) => e[f.k] || h("div", { class: "vast" }, h("strong", {}, f.label), " ", f.k === "kost" ? `${som.kost} = ${euro(0)}` : euro(f.antw), merkje(true)))),
    uitwerking: () => [schema(velden.filter((f) => som[f.k]).map((f) => `${f.k === "kost" ? `Hoeveel btw was een kost voor ${wie}?` : f.label} ${som[f.k]} = **${euro(f.antw ?? 0)}**`)), velden.some((f) => f.k === "klant") && p(`De consumenten betaalden **${euro(ontvangen)}** btw. Dat is de btw die ${wie} ontving.`)] }; }) }];

const FOUTEN_AI = ["Btw is geen kost voor de winkel.", "De winkel mag de betaalde btw aftrekken.", "De ontvangen btw is geen opbrengst, want ze moet naar de overheid. Dus verdient de winkel er niets aan."];
const voorbereid = (k) => (k === "ai" ? openKlaar("stap5.chat", true)() && gekozen("stap5.fout")() : k === "uitleg" && gekozen("stap5.vorm")() && openKlaar("stap5.uitleg", true)());
/* De luisteraar vinkt af wat verteld is, op het scherm van wie uitlegt. Bewaard als "0,2", met de zinnen erbij voor het overzicht. */
const VERTELD = { uitleg: ["Hoeveel btw de onderneming betaalde en ontving", "Hoeveel btw de onderneming aan de overheid betaalt", "Waarom btw geen kost is voor de onderneming", "Waarom btw wel een kost is voor de consument"], ai: ["Welke fout de AI maakte", "Wat er wel juist is", "Een bedrag uit je nieuws dat dit bewijst"] };
const VERTELNOG = "Vertel ook nog wat niet afgevinkt is.", opdracht5 = () => S().antw["stap5.kies"]?.v;
const verteld = (k) => (S().antw["stap5.verteld." + k]?.v || "").split(",").filter(Boolean), allesVerteld = (k) => !!VERTELD[k] && verteld(k).length === VERTELD[k].length;
function afvinklijst(k, open) {
  const zet = (el, i, aan) => { const l = VERTELD[k].map((t, j) => (j === i ? aan : verteld(k).includes(String(j)))); S().antw["stap5.verteld." + k] = { v: l.map((x, j) => (x ? j : "")).filter((x) => x !== "").join(","), q: "Heb je dit verteld?", t: VERTELD[k].map((t, j) => (l[j] ? "☑ " : "☐ ") + t).join("\n") }; meld(el); };
  return h("fieldset", { class: "vinkjes verteld" }, h("legend", {}, open ? "Heb je dit verteld?" : "Dit ga je straks vertellen"), VERTELD[k].map((t, i) => h("label", {}, h("input", { type: "checkbox", disabled: !open, checked: verteld(k).includes(String(i)), onchange: (e) => zet(e.target, i, e.target.checked) }), h("span", {}, t))));
}
const legUitAf = () => { const k = opdracht5(), v = S().antw["stap5.uitgelegd"]?.v; return voorbereid(k) && (v === "later" || (v === "ja" && allesVerteld(k))); };
const legUitMist = () => { const k = opdracht5(); return checkAf("stap5") && voorbereid(k) && S().antw["stap5.uitgelegd"]?.v !== "later" && !allesVerteld(k) && VERTELNOG; };
const AANVUL = "Ontbreekt er iets in jouw antwoord? Vul het hierboven aan.";
/* Verbeter de AI: de hulp onderstreept de foute stukken. */
function voorbereidAI() {
  const m = (t) => h("mark", {}, t), chat = h("div", { class: "chat hint-dicht" }, "“", m("Ja, btw is een kost voor de winkel."), " De winkel betaalt btw aan de leverancier ", m("en krijgt die nooit terug."), " ", m("De btw die consumenten betalen, is een opbrengst, waardoor de winkel er meestal toch iets aan verdient."), "”");
  const hint = maakKnop("tekstknop", () => { chat.classList.remove("hint-dicht"); hint.replaceWith(h("p", { role: "status" }, "De foute stukken zijn onderstreept.")); }, "Hulp");
  return achtereen({ klaar: openKlaar("stap5.chat", true), maak: () => [p("Zoek de drie fouten in het antwoord van de AI, verbeter ze en vergelijk met de oplossing. Kies **één fout** om uit te leggen."), p("Een leerling vroeg aan AI of btw een kost is voor een winkel. Dit was het antwoord:"), chat, h("div", { class: "knoppen" }, hint),
    open({ id: "stap5.chat", q: "Zoek de fouten en verbeter ze.", rijen: 5, model: [h("div", {}, lijst(FOUTEN_AI)), AANVUL], modelKnop: "Vergelijk met de oplossing" })] },
  () => keuze({ id: "stap5.fout", q: "Welke fout leg je uit?", opties: [["1", "Btw is een kost voor de winkel"], ["2", "De winkel krijgt de btw nooit terug"], ["3", "De btw is een opbrengst voor de winkel"]], onder: true }));
}
function voorbereidUitleg() {
  const r = Reken.keten(C().keten).laatste, b = { betaald: euro(r.aBtw), ontvangen: euro(r.vBtw), door: euro(r.door) }, doos = h("div", {});
  const labels = { vertel: "Mijn vier trefwoorden", teken: "Dit zeg ik bij mijn tekening", schrijf: "Mijn uitleg" };
  const toon = () => { const k = S().antw["stap5.vorm"]?.v || (KIJK && "schrijf"); leeg(doos, k && [k === "vertel" && p("Noteer vier trefwoorden. Controleer daarna of je ze in het voorbeeld terugvindt."), k === "teken" && p("Teken de weg van het geld op papier."), open({ id: "stap5.uitleg", q: labels[k], rijen: k === "schrijf" ? 6 : 3, hulp: ["Bij de aankoop betaalt de onderneming … btw. Die mag de onderneming …", "Bij de verkoop ontvangt de onderneming … btw. Die moet …", "Daarom is btw voor de onderneming geen …", "Bij de consument is dat anders, want …"], model: [...C().model6(b), AANVUL], modelKnop: "Vergelijk met het voorbeeld" })]); };
  const kies = keuze({ id: "stap5.vorm", q: "Kies:", opties: [["vertel", "Vertel"], ["teken", "Teken"], ["schrijf", "Schrijf"]] });
  kies.addEventListener("voortgang", toon); toon();
  return h("div", {}, p("Kies: vertel, teken of schrijf voor wie btw een kost is en voor wie niet. Noteer wat je gaat zeggen en vergelijk met het voorbeeld."), kies, doos);
}
const uitleggen = (k) => [h("h3", {}, "2. Uitleggen"), p(k === "ai" ? "Leg die fout in één minuut uit aan een medeleerling, met bedragen uit je nieuws." : "Leg het in één minuut uit aan een medeleerling, met bedragen uit je nieuws."),
  p("Zoek één of twee medeleerlingen die ook zo ver zijn. Leg om de beurt uit. Wie luistert, vinkt af wat verteld is en stelt één extra vraag."),
  h("h3", {}, "3. Extra vraag"), p("Je medeleerling stelt één extra vraag."), h("details", { "data-mag": "" }, h("summary", {}, "Voor wie luistert"), [["En als de winkel niets verkoopt aan consumenten, wat gebeurt er dan met de btw die de winkel betaalde?", "Die mag de winkel nog steeds aftrekken of terugvragen."], ["Waarom mag jij als consument de btw niet aftrekken?", "Je verkoopt niet door: bij jou stopt de keten."]].map(([q, a]) => h("details", {}, h("summary", {}, q), p("Mogelijk antwoord, pas na de uitleg openen: " + a))))];
/* De lijst staat er al tijdens het voorbereiden. Afvinken, en "Ik heb het uitgelegd", kan pas daarna. */
function afvinkDeel(k) {
  const el = h("div", {}); let stond = null;
  const sync = () => { const ja = el.querySelector("input[type=radio][value=ja]"); if (ja) ja.disabled = !KIJK && !allesVerteld(k); };
  const teken = () => { const mag = KIJK || !!voorbereid(k); if (mag !== stond) { stond = mag; leeg(el, mag && [h("h3", {}, "4. Afvinken"), p("Je medeleerling vinkt af wat je verteld hebt. Ontbreekt er iets? Vertel het dan nog.")], afvinklijst(k, mag), mag && uitgelegdKeuze()); } sync(); };
  el.addEventListener("voortgang", sync); teken();
  return { el, teken };
}
const uitgelegdKeuze = () => keuze({ id: "stap5.uitgelegd", q: "Is er niemand vrij? Doe dit dan in het vragenmoment. Je mag ondertussen verder werken.", opties: [["ja", "Ik heb het uitgelegd"], ["later", "Ik doe dit in het vragenmoment"]] });
/* Op het pad, tot de leerling het afvinkt. Daar opent eerst de afvinklijst. */
const nogUitleggen = () => {
  if (S().antw["stap5.uitgelegd"]?.v !== "later") return null;
  const k = opdracht5(), doos = h("div", {}), melding = h("p", { class: "melding", role: "status" });
  const af = (e) => {
    if (!VERTELD[k] || allesVerteld(k)) { Object.assign(S().antw["stap5.uitgelegd"], { v: "ja", t: "Ik heb het uitgelegd" }); Werk.bewaar(); return App.teken(); }
    e.target.checked = false;
    if (doos.firstChild) melding.textContent = VERTELNOG; else doos.append(afvinklijst(k, true));
    doos.querySelector("input:not(:checked)").focus();
  };
  doos.addEventListener("voortgang", () => { melding.textContent = ""; });
  return h("section", { class: "kaart gekozen" }, h("h2", {}, "Nog te doen: uitleggen aan iemand"), doos, h("label", { class: "vinkregel" }, h("input", { type: "checkbox", onchange: af }), h("span", {}, "Ik heb het uitgelegd")), melding);
};
function legUitDeel() {
  const doos = h("div", {}), een = (k) => { const lijstje = afvinkDeel(k), el = kaart({ titel: k === "ai" ? "Verbeter de AI" : "Leg het zelf uit" }, h("h3", {}, "1. Voorbereiden"), achtereen({ maak: k === "ai" ? voorbereidAI : voorbereidUitleg, klaar: () => voorbereid(k) }, () => uitleggen(k)), lijstje.el); el.addEventListener("voortgang", lijstje.teken); return el; };
  const toon = () => { const k = S().antw["stap5.kies"]?.v; leeg(doos, KIJK ? [een("ai"), een("uitleg")] : k && een(k)); };
  const kies = keuze({ id: "stap5.kies", q: "Kies één opdracht:", opties: [["ai", "Verbeter de AI"], ["uitleg", "Leg het zelf uit"]], onder: true });
  kies.addEventListener("voortgang", toon); toon();
  return h("div", {}, kaart({ titel: "Leg het uit aan iemand" }, kies), doos);
}

const STAP5 = { id: "stap5", schermen: () => [
  { id: "denk", soort: "Denk", titel: "Je voorspelling", als: "Klaar als je gekozen hebt.", klaar: gekozen("stap5.blijf"), maak: voorspellingKaart },
  { id: "kassa", soort: "Oefen", titel: "De kassa van de winkel", als: "Klaar als de vier vragen beantwoord zijn.", klaar: () => stapperKlaar(winkelStappen()), maak: () => stapper("stap5.winkel", winkelStappen()) },
  { id: "uitleg", soort: "Uitleg", titel: "Kassa en portemonnee", als: "Klaar als de laatste rij juist is.", klaar: () => oefAf("stap5.naast"), maak: () => achtereen({ maak: () => kaart({ titel: "Kassa en portemonnee naast elkaar" }, oefening(naastOefening())), klaar: () => oefAf("stap5.naast") }, naastUitleg) },
  { id: "nieuws", soort: "Oefen", titel: "Jouw nieuws", als: "Klaar als de oefening af is.", klaar: () => oefAf(nieuwsOefening().id), maak: () => kaart({ titel: C().ketenTitel }, oefening(nieuwsOefening())) },
  schermCheck("stap5", check5Delen, () => ["stap5", "uitleg", { wis: ["stap5.nieuws." + productNaam()], daarna: NIEUWS5 }],
    { als: "Klaar als de twee delen af zijn: de bedragen en je uitleg.", bijAf: legUitAf, mist: legUitMist, na: legUitDeel })] };
const LES2 = [STAP4, STAP5];
