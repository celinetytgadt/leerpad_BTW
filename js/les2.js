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
    return zelf(2 * n, { titel, velden: [{ k: "b", label: `Btw die ${koper} betaalt`, kort: !!vorm, antw: r.vBtw, fout: (w) => Reken.fouten.btwbedrag(w, x) }, { k: "t", label: `Totaal dat ${koper} betaalt`, kort: !!vorm, antw: r.vIncl, fout: (w) => Reken.fouten.totaal(w, x) }],
      oplossing: [`Btw: ${euro(r.vExcl)} * ${Reken.getal(r.tarief)} = **${euro(r.vBtw)}**`, `Totaal: ${euro(r.vExcl)} + ${euro(r.vBtw)} = **${euro(r.vIncl)}**`] }, vorm && ((e) => vorm(e, r))); };
  const stortVraag = (n, vraag, vorm) => { const r = rijen[n];
    return zelf(2 * n + 1, { titel: stort(n), vraag, algemeen: "Welke btw kwam binnen in de kassa, en welke ging er al uit?", velden: [{ k: "door", label: "Btw naar de overheid", kort: !!vorm, antw: r.door, fout: (x) => Reken.fouten.doorstorten(x, { ontvangen: r.vBtw, betaald: r.aBtw, wie: wie[n] }) }],
      oplossing: [`Ontvangen van ${wie[n + 1]}: **${euro(r.vBtw)}**`, `Zelf al betaald aan ${wie[n - 1]}: **${euro(r.aBtw)}**`, `Naar de overheid: ${euro(r.vBtw)} − ${euro(r.aBtw)} = **${euro(r.door)}**`] }, vorm && ((e) => vorm(e, r))); };
  /* In de tweede regel verschijnt vanzelf de btw die de leerling in de eerste regel typt. */
  const half = (e, r) => { const echo = h("span", {}), inp = e.b.querySelector("input"), toon = () => { echo.textContent = Reken.leesBedrag(inp.value) === null ? "..." : euro(Reken.leesBedrag(inp.value)); }; toon(); inp.addEventListener("input", toon);
    return h("div", { class: "schema" }, regel("Btw =", `${euro(r.vExcl)} * ${Reken.getal(r.tarief)} =`, e.b), regel("Totaal =", [`${euro(r.vExcl)} + `, echo, " ="], e.t)); };
  const a = rijen[0];
  return [
    voor(0, verkoop(0, "De houthakker verkoopt hout aan de fabrikant"), [`Btw = ${euro(a.vExcl)} * ${Reken.getal(a.tarief)} = **${euro(a.vBtw)}**`, `Totaal = ${euro(a.vExcl)} + ${euro(a.vBtw)} = **${euro(a.vIncl)}**`]),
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
  return [kaart({ titel: "Van onderneming tot klant", klas: "uitleg" }, p("Een product gaat meestal door meerdere handen. De ene onderneming verkoopt aan de volgende. Elke onderneming voegt er waarde aan toe."), p("Alle ondernemingen na elkaar vormen de **[[bedrijfskolom]]**. Eén onderneming daarin is een **[[schakel]]**. Op het einde staat de klant.")),
    kaart({}, kolomSchema(), p(`Het product gaat naar ${gsm ? "beneden" : "rechts"}, het geld naar ${gsm ? "boven" : "links"}. Elke onderneming betaalt een stuk btw aan de overheid.`)),
    kaart({ titel: "Hoeveel btw gaat er naar de overheid?", klas: "uitleg" }, p("Een onderneming ontvangt btw van wie bij haar koopt. Ze betaalde zelf ook btw bij haar aankoop. Enkel het verschil betaalt ze aan de overheid. Dat heet **[[doorstorten]]**."), p("**Doorstorten = ontvangen btw − betaalde btw**"), p("Een voorbeeld: een winkel ontvangt € 30 btw en betaalde zelf € 12 btw. De winkel stort € 30 − € 12 = € 18 door."))];
};

const JUIST4 = { terug: "nee", zelfde: "jij" }, wieKlaar = (x) => () => S().antw["stap4." + x]?.v === JUIST4[x];
function wieScherm() {
  const sk = Inhoud.skateboard, { door, rijen } = Reken.keten(sk);
  return achtereen({ klaar: () => wieKlaar("terug")() && wieKlaar("zelfde")(), maak: () => kaart({ titel: "Na de zes betalingen" }, kassaBord(sk, 6), achtereen(
    { klaar: wieKlaar("terug"), maak: () => keuze({ id: "stap4.terug", q: `En jij? Krijg jij de ${euro(door)} btw terug?`, opties: [["ja", "Ja, alles"], ["deel", "Ja, een deel"], ["nee", "Nee, niets"]], juist: JUIST4.terug, fout: "Een onderneming trekt de btw af die ze zelf betaalde. Ben jij een onderneming?", onder: true }) },
    () => keuze({ id: "stap4.zelfde", q: `De overheid krijgt ${euro(door)}. Waar zie je dat bedrag nog?`, opties: [["jij", "Het is de btw die jij betaalde aan de winkel"], ["winkel", "Het is wat de winkel verdient"], ["prijs", "Het is de prijs zonder btw"]], juist: JUIST4.zelfde, fout: "Kijk terug naar wat jij betaalde.", onder: true }))) },
  () => kaart({ titel: "Wie betaalt de btw echt?", klas: "uitleg" }, p("Elke onderneming stort een stukje door. De [[consument]] betaalt het volledige bedrag en krijgt niets terug. De consument is de [[drager van de btw]]."),
    p(`Kijk naar het geld. Jij betaalde de ${euro(door)} btw aan de winkel, niet aan de overheid. De ondernemingen betaalden die btw daarna in stukken aan de overheid: ${rijen.map((r) => euro(r.door)).join(" + ")} = ${euro(door)}.`), p("Daarom is btw een **[[indirecte belasting]]**.")));
}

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
    rij(2 * n + 1, `${hoofd(wie[n])} verkoopt aan ${wie[n + 1]}.${n ? "" : ` ${hoofd(wie[0])} kocht zelf niets aan.`}`, cel("Prijs excl. btw", h("span", { class: "bedrag" }, euro(r.vExcl))), cel(`Btw (${r.tarief}%)`, bedrag(2 * n + 1, "btw", r.vBtw)), cel("Totaal incl. btw", bedrag(2 * n + 1, "incl", r.vIncl))),
    rij(2 * n + 2, `${hoofd(wie[n])} betaalt btw aan de overheid.`, cel("Btw naar de overheid", bedrag(2 * n + 2, "door", r.door)))])));
}
const checkStap4 = () => {
  const stand = () => S().check.stap4, DELEN = ["vul", "betaling", "echt"], alGoed = (k) => !KIJK && !!stand()?.goed?.vul?.includes(k), alJuist = (k) => !KIJK && stand()?.juist[k] !== undefined && !stand().beurt[k];
  const bovenaan = (k) => (DELEN.find((x) => !alJuist(x)) || "vul") === k;
  const tabel = (i, vak) => { const c = testContext(i); return testTabel(c, Reken.testketen(c.keten, i), { vak, goed: (k) => alGoed(k) || alJuist("vul"), verbeterd: alJuist("betaling") }); };
  const inTabel = (k, i) => bovenaan(k) && tabel(i);
  return schermCheck("stap4", () => [
    { k: "vul", perVeld: true, versies: [0, 1, 2].map((i) => () => {
      const c = testContext(i), { rijen } = Reken.keten(c.keten), t = Reken.testketen(c.keten, i), open = t.leeg.filter((x) => !alGoed(x.k));
      const fout = { incl: (r) => (w) => Reken.fouten.totaal(w, { prijs: r.vExcl, tarief: r.tarief }), btw: (r) => (w) => Reken.fouten.btwbedrag(w, { tarief: r.tarief }), door: (r, n) => (w) => Reken.fouten.doorstorten(w, { ontvangen: r.vBtw, betaald: r.aBtw, wie: c.keten[n].wie }) };
      const naam = { incl: "Totaal incl. btw", btw: "Btw", door: "Btw naar de overheid" }, van = (x) => Math.floor((x.betaling - 1) / 2);
      const som = { incl: (r) => `${euro(r.vExcl)} + ${euro(r.vBtw)}`, btw: (r) => `${euro(r.vExcl)} * ${Reken.getal(r.tarief)}`, door: (r) => `${euro(r.vBtw)} − ${euro(r.aBtw)}` };
      return { q: `Vul aan (${c.ketenTitel})`, vraag: `**Vul aan:** ${open.length > 1 ? `de ${open.length === 3 ? "drie" : "twee"} ontbrekende bedragen` : "het ontbrekende bedrag"}.${alJuist("betaling") ? "" : " Let op: één ander bedrag is fout. Dat zoek je hierna."}`,
        velden: open.map((x) => ({ k: x.k, label: `${naam[x.soort]} bij betaling ${x.betaling}`, kort: true, antw: x.bedrag, fout: fout[x.soort](rijen[van(x)], van(x)) })), opmaak: (e) => tabel(i, (k) => e[k]),
        uitwerking: () => schema(open.map((x) => `Betaling ${x.betaling} = ${som[x.soort](rijen[van(x)])} = **${euro(x.bedrag)}**`)) }; }) },
    { k: "betaling", versies: [0, 1, 2].map((i) => () => {
      const c = testContext(i), { rijen } = Reken.keten(c.keten), { fout } = Reken.testketen(c.keten, i), r = rijen[fout.betaling / 2 - 1];
      return { q: `Zoek de fout (${c.ketenTitel})`, vraag: "**Zoek de fout:** duid de betaling aan, verbeter het bedrag en vul de zin aan.",
        velden: [{ k: "nr", soort: "keuze", label: "Welke betaling klopt niet?", opties: [1, 2, 3, 4, 5, 6].map((n) => "Betaling " + n), antw: "Betaling " + fout.betaling }, { k: "b", label: "Het juiste bedrag", antw: fout.juist }, { k: "want", soort: "zin", label: "Dit klopte niet, want ..." }],
        opmaak: (e) => h("div", {}, inTabel("betaling", i), e.nr, h("div", { class: "velden" }, e.b), e.want),
        na: () => h("div", { class: "feedback" }, p(`**Een voorbeeld:** Dit klopte niet, want ${i === 2 ? "de onderneming kocht zelf niets aan, dus alle btw die ze ontving gaat naar de overheid." : "de onderneming betaalde alle ontvangen btw aan de overheid, en vergat de btw af te trekken die ze zelf al betaalde."}`), p("Vergelijk met jouw zin.")),
        uitwerking: () => schema([`Betaling ${fout.betaling} = ${euro(r.vBtw)} − ${euro(r.aBtw)} = **${euro(r.door)}**`]) }; }) },
    { k: "echt", versies: [0, 1, 2].map((i) => () => ({ q: "Wie betaalde de btw echt?", velden: [{ k: "wie", soort: "keuze", label: "Wie betaalde de btw echt?", opties: ["Elke onderneming een stuk", "De klant", "De overheid"], antw: "De klant" }],
      opmaak: (e) => h("div", {}, inTabel("echt", i), e.wie), uitwerking: () => p(`**De klant** betaalde de ${euro(Reken.keten(testContext(i).keten).door)} btw en krijgt niets terug. De ondernemingen stortten die btw in stukken door.`) })) }],
    () => ["stap4", "skate"], { na: denkvraagNaTest,
      slotBeeld: (i) => h("div", { class: "checkvraag" }, h("h3", {}, "De kassa’s na de zes betalingen"), p("Iedereen startte met € 200."), kassaBord(testContext(i).keten, 6)) });
};
/* Niet verplicht. Bij Game hebben alle schakels 21%: daar staat Hotel erbij, om te vergelijken. */
const denkvraagNaTest = () => h("div", { "data-mag": "" }, kaart({}, h("details", {}, h("summary", {}, "Nog een denkvraag"), (productNaam() === "game" ? ["game", "hotel"] : [productNaam()]).map((id) => { const c = Inhoud.contexten[id], { rijen } = Reken.keten(c.keten);
  return h("div", { class: "checkvraag" }, h("h3", {}, c.ketenTitel), h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}), rijen.map((r) => h("th", { scope: "col" }, r.naam)))), h("tbody", {}, [["Toegevoegde waarde", "waarde"], ["Btw naar de overheid", "door"]].map(([naam, k]) => h("tr", {}, h("th", { scope: "row" }, naam), rijen.map((r) => h("td", {}, euro(r[k])))))))),
    open({ id: "stap4.extra." + id, q: c.extra5.vraag, model: c.extra5.model, rijen: 2, optioneel: true })); }))));

const STAP4 = { id: "stap4", schermen: () => [
  denkScherm("stap4.denk", { intro: "Je betaalt € 121 voor een skateboard: € 100 voor het skateboard en € 21 btw. De winkel betaalde zelf ook btw bij de aankoop.", q: "Stort de winkel die € 21 helemaal door aan de overheid, denk je?", opties: [["alles", "Ja, de volledige € 21"], ["deel", "Nee, maar een deel"], ["niets", "Nee, de winkel houdt de € 21"]], juist: "deel", na: "Een deel. De winkel trekt de btw af die de winkel zelf al betaalde." }),
  { id: "uitleg", soort: "Lees", titel: "Uitleg", klaar: altijd, maak: bedrijfskolomUitleg },
  { id: "skate", soort: "Oefen", titel: "Het skateboard", als: "Klaar als je de zes betalingen deed.", klaar: () => KIJK || stapperKlaar(skateStappen()), maak: skateScherm },
  { id: "wie", soort: "Denk", titel: "Wie betaalt echt?", als: "Klaar als je de twee vragen juist hebt.", klaar: () => wieKlaar("terug")() && wieKlaar("zelfde")(), maak: wieScherm },
  checkStap4()] };
const LES2 = [STAP4];
