/* Rekent alle bedragen van het leerpad na. Uitvoeren: node test/test.js
   Links staat wat de app uitrekent, rechts het bedrag zoals het in leerpad.md staat. */
"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const map = path.join(__dirname, "..");
const R = require("../js/reken.js"), I = require("../js/inhoud.js"), START = require("../js/startwaarden.js");
const S = I.samen;
let n = 0, fout = 0;
const gelijk = (naam, a, b) => { n++; try { assert.deepStrictEqual(a, b); } catch { fout++; console.log("FOUT  " + naam + ": app " + JSON.stringify(a) + ", leerpad " + JSON.stringify(b)); } };
const c = (x) => Math.round(x * 100);

// Stap 1
gelijk("kapper", S.start1.verkoop - S.start1.aankoop, c(25));
gelijk("bakker", S.bakker1.verkoop - S.bakker1.aankoop, c(45));
gelijk("naaister", S.naaister1.verkoop - S.naaister1.aankoop, c(60));
gelijk("omgekeerd", S.omgekeerd1.verkoop - S.omgekeerd1.waarde, c(50));
gelijk("check1", S.check1.map((x) => x.verkoop - x.aankoop), [c(120), c(45)]);
gelijk("extra1", S.extra1.map((x) => x.verkoop - x.aankoop), [c(50), c(90)]);

// Per context
const verwacht = {
  hotel: { waarde: 60, tarief: 12,
    s2: { voorbeeld: [100, 12, 112], half: [200, 24, 224], zelf: [150, 18, 168], e1: [90, 10.8, 100.8], e2: [250, 30, 280] },
    s3: [89.6, 80, 9.6, 134.4, 120, 224, 200], fact: [40, 21, 8.4, 48.4],
    keten: [[0, 0, 0, 20, 4.2, 24.2, 20, 4.2], [20, 4.2, 24.2, 40, 8.4, 48.4, 20, 4.2], [40, 8.4, 48.4, 100, 12, 112, 60, 3.6]], tot: [100, 12],
    kassa: [[100, 100, 0], [51.6, 60, -8.4], [163.6, 160, 3.6], [160, 160, 0]] },
  pukkelpop: { waarde: 80, tarief: 6,
    s2: { voorbeeld: [100, 6, 106], half: [110, 6.6, 116.6], zelf: [120, 7.2, 127.2], e1: [130, 7.8, 137.8], e2: [140, 8.4, 148.4] },
    s3: [74.2, 70, 4.2, 159, 150, 212, 200], fact: [20, 21, 4.2, 24.2],
    keten: [[0, 0, 0, 10, 2.1, 12.1, 10, 2.1], [10, 2.1, 12.1, 20, 4.2, 24.2, 10, 2.1], [20, 4.2, 24.2, 100, 6, 106, 80, 1.8]], tot: [100, 6],
    kassa: [[100, 100, 0], [75.8, 80, -4.2], [181.8, 180, 1.8], [180, 180, 0]] },
  game: { waarde: 20, tarief: 21,
    s2: { voorbeeld: [30, 6.3, 36.3], half: [50, 10.5, 60.5], zelf: [40, 8.4, 48.4], e1: [70, 14.7, 84.7], e2: [20, 4.2, 24.2] },
    s3: [72.6, 60, 12.6, 96.8, 80, 36.3, 30], fact: [40, 21, 8.4, 48.4],
    keten: [[0, 0, 0, 30, 6.3, 36.3, 30, 6.3], [30, 6.3, 36.3, 40, 8.4, 48.4, 10, 2.1], [40, 8.4, 48.4, 60, 12.6, 72.6, 20, 4.2]], tot: [60, 12.6],
    kassa: [[100, 100, 0], [51.6, 60, -8.4], [124.2, 120, 4.2], [120, 120, 0]] },
};
gelijk("elke context wordt nagerekend", Object.keys(I.contexten).sort(), Object.keys(verwacht).sort());
const rij = (r) => [r.aExcl, r.aBtw, r.aIncl, r.vExcl, r.vBtw, r.vIncl, r.waarde, r.door];
for (const [id, v] of Object.entries(verwacht)) {
  const x = I.contexten[id], t = x.tarief;
  gelijk(id + " tarief", t, v.tarief);
  gelijk(id + " waarde", x.stap1.verkoop - x.stap1.aankoop, c(v.waarde));
  const trio = (p) => [p, R.btw(p, t), R.incl(p, t)];
  gelijk(id + " stap 2", [x.stap2.voorbeeld, x.stap2.half, x.stap2.zelf, ...x.stap2.extra].map(trio), Object.values(v.s2).map((r) => r.map(c)));
  const e = R.excl(x.stap3.zelf, t);
  gelijk(id + " stap 3", [x.stap3.zelf, e, x.stap3.zelf - e, ...x.stap3.extra.flatMap((p) => [p, R.excl(p, t)])], v.s3.map(c));
  const f = x.factuur;
  gelijk(id + " factuur", [f.excl, f.tarief, R.btw(f.excl, f.tarief), R.incl(f.excl, f.tarief)], [c(v.fact[0]), v.fact[1], c(v.fact[2]), c(v.fact[3])]);
  const k = R.keten(x.keten);
  gelijk(id + " keten", k.rijen.map(rij), v.keten.map((r) => r.map(c)));
  gelijk(id + " totalen", [k.waarde, k.door], v.tot.map(c));
  gelijk(id + " totaal = consument", [k.waarde, k.door], [k.laatste.vExcl, k.laatste.vBtw]);
  gelijk(id + " kassa", R.kassa(S.kassastart.eigen, k.laatste).map((m) => [m.samen, m.eigen, m.potje]), v.kassa.map((r) => r.map(c)));
  gelijk(id + " extra in kassa = waarde", k.laatste.waarde, c(v.waarde));
  gelijk(id + " keten sluit aan op stap 1 en factuur", [k.laatste.vExcl, k.laatste.aExcl], [x.stap1.verkoop, x.stap1.aankoop]);
  gelijk(id + " keten sluit aan op factuur", [k.laatste.aExcl, k.laatste.aBtw], [f.excl, R.btw(f.excl, f.tarief)]);
  for (const [naam, tarief, item] of x.opzoeken) gelijk(id + " tariefwijzer " + naam, START.tariefwijzer.tarieven[tarief].includes(item), true);
}
// Opdracht A
for (const [id, w] of [["hotel", [106, 112, 94.64, 100]], ["game", [72.6, 73.2, 59.51, 60]]]) {
  const a = I.contexten[id].opdrachtA;
  gelijk(id + " opdracht A", [R.incl(a.was, a.van), R.incl(a.was, a.naar), R.excl(a.nu, a.naar), a.was], w.map(c));
  gelijk(id + " opdracht A data", [a.nu, a.straks, a.zelfdeExcl, a.was], w.map(c));
}
gelijk("Pukkelpop echt", I.contexten.pukkelpop.opdrachtA.echt.map((e) => [R.excl(e.incl, e.tarief), e.excl]), [[12642, 12642], [12679, 12679]]);
// Stap 2 en 3
gelijk("start 2", R.btw(S.start2.prijs, 6), c(24));
gelijk("gok: btw in een dagticket", 13400 - R.excl(13400, 6), c(7.58));
gelijk("procenten opfrissen", S.procent2.tarieven.map((x) => R.btw(S.procent2.prijs, x)), [20, 2, 42].map(c));
gelijk("voorbeeldticket", [R.btw(S.ticket2.excl, S.ticket2.tarief), R.incl(S.ticket2.excl, S.ticket2.tarief)], [1.2, 11.2].map(c));
gelijk("factoren", [6, 12, 21, 106].map((t) => R.getal(t)), ["0,06", "0,12", "0,21", "1,06"]);
gelijk("doelen per les op het ticket", [1, 2, 3].map((l) => I.ticket.filter((r) => r.les === l).length), [5, 3, 3]);
gelijk("zoek het tarief", R.incl(S.zoektarief2.excl, S.zoektarief2.tarief), S.zoektarief2.incl);
gelijk("winkelactie: 17,4% korting", [R.excl(S.actie3.incl, S.actie3.tarief), Math.round((1 - R.excl(S.actie3.incl, S.actie3.tarief) / S.actie3.incl) * 1000) / 10], [c(100), 17.4]);
gelijk("uitleg 2 en 3", [S.uitleg2.prijs, R.btw(S.uitleg2.prijs, S.uitleg2.tarief), R.incl(S.uitleg2.prijs, S.uitleg2.tarief), R.excl(31800, 6)], [300, 18, 318, 300].map(c));
gelijk("start 3", R.excl(S.start3.totaal, S.start3.tarief), c(30));
gelijk("tabel stap 3", Object.entries(S.tabel3).map(([t, p]) => R.excl(p, Number(t))), [c(100), c(200), c(1000)]);
/* Elk antwoord komt zonder afronding op de cent uit. */
for (const [id, x] of Object.entries(I.contexten)) gelijk(id + " zonder afronding", [...[x.stap2.voorbeeld, x.stap2.half, x.stap2.zelf, ...x.stap2.extra].map((p) => (p * x.tarief) % 100), ...[x.stap3.zelf, ...x.stap3.extra].map((p) => (p * 100) % (100 + x.tarief))].every((r) => r === 0), true);
gelijk("check 2", S.check2.map((x) => R.incl(x.prijs, x.tarief)), [c(21.2), c(96.8)]);
gelijk("zwembril", R.excl(S.zwembril3.totaal, 21), c(20));
gelijk("check 3", S.check3.map((x) => R.excl(x.totaal, x.tarief)), [c(40), c(120)]);
// Stap 4 en 5
gelijk("skatefactuur", [R.btw(5000, 21), R.incl(S.skatefactuur.excl, 21)], [c(10.5), c(60.5)]);
gelijk("check 4", S.check4.map((x) => [R.btw(x.excl, x.tarief), R.incl(x.excl, x.tarief)]), [[c(31.5), c(181.5)], [c(18), c(318)]]);
gelijk("extra 4", S.extra4.map((x) => [R.btw(x.excl, x.tarief), R.incl(x.excl, x.tarief)]), [[c(12), c(212)], [c(84), c(484)]]);
gelijk("foute factuur: btw op € 121", [R.btw(12100, 21), 10000 + R.btw(12100, 21)], [S.foutefactuur.fouteBtw, S.foutefactuur.foutTotaal]);
const sn = R.keten(I.skateboard);
gelijk("skateboard keten", sn.rijen.map(rij), [[0, 0, 0, 20, 4.2, 24.2, 20, 4.2], [20, 4.2, 24.2, 50, 10.5, 60.5, 30, 6.3], [50, 10.5, 60.5, 100, 21, 121, 50, 10.5]].map((r) => r.map(c)));
gelijk("skateboard totaal: precies 21% van de toegevoegde waarde", [sn.waarde, sn.door, R.btw(sn.waarde, 21)], [c(100), c(21), c(21)]);
gelijk("kassa fabrikant", R.kassa(S.kassastart.voorbeeld, sn.rijen[1]).map((m) => [m.eigen, m.potje, m.samen]), [[200, 0, 200], [180, -4.2, 175.8], [230, 6.3, 236.3], [230, 0, 230]].map((r) => r.map(c)));
const door = (x) => x.ontvangen - x.betaald;
gelijk("doorstorten", [S.start5, ...S.check5, ...S.extra5].map(door), [18, 9, 8.4, 12, 35].map(c));
// Terugblik, opfrissen, quiz, een week later
gelijk("lamp", R.incl(S.lamp.prijs, 21), c(84.7));
gelijk("opfrissen 2", [S.fris2.verkoop - S.fris2.aankoop, R.incl(S.fris2.jas, 21)], [c(55), c(60.5)]);
gelijk("opfrissen 3", [R.excl(S.fris3.totaal, 21), R.btw(8000, 21), R.incl(8000, 21)], [c(50), S.fris3.factuur[1], S.fris3.factuur[2]]);
const f = S.fiets, vb = R.btw(f.verkoop, 21), ab = R.btw(f.aankoop, 21);
gelijk("quiz", [f.verkoop - f.aankoop, vb, f.verkoop + vb, ab, f.aankoop + ab, R.excl(f.helm, 21), vb - ab, f.kassa + f.verkoop - f.aankoop], [100, 63, 363, 42, 242, 30, 21, 600].map(c));
gelijk("quiz tarieven", [START.tariefwijzer.tarieven[21].includes("Fiets"), START.tariefwijzer.tarieven[6].includes("Fiets of schoenen laten herstellen (werkuren)")], [true, true]);
gelijk("week later", [R.excl(S.week.sleutelhanger, 21), door(S.week)], [c(10), c(15)]);
gelijk("week later factuur", S.week.factuur, [5000, R.btw(5000, 21), R.incl(5000, 21)]);

// Typische fouten uit de tabellen worden herkend
const herken = (naam, soort, x, lijst) => lijst.forEach(([bedrag, stuk]) => gelijk("fout " + naam + " " + bedrag, (R.fouten[soort](c(bedrag), x) || "").replace(/\u00a0/g, " ").includes(stuk), true));
herken("1A", "waarde", S.check1[0], [[280, "telde de prijzen op"], [200, "was het hout al waard"]]);
herken("2A", "totaal", S.check2[0], [[26, "telde 6 euro op"], [1.2, "btw juist"], [18.8, "boven op"]]);
herken("2B", "totaal", S.check2[1], [[101, "Is de rugzak meer"], [16.8, "btw juist"], [63.2, "boven op"]]);
herken("3A", "terug", S.check3[0], [[38.24, "Van welke prijs"], [8.4, "Dat is de btw"], [58.56, "€ 48,40"]]);
herken("3B", "terug", S.check3[1], [[114.71, "Van welke prijs"], [25.2, "Dat is de btw"], [175.69, "€ 145,20"]]);
herken("4A", "btwbedrag", S.check4[0], [[21, "21% is het tarief"]]);
herken("5A", "doorstorten", S.check5[0], [[15, "Dat ontving de bakker"], [21, "Welke btw komt binnen"]]);

// Invoer lezen
for (const [t, w] of [["21,2", 2120], ["21,20", 2120], ["21.20", 2120], ["€ 21,20", 2120], ["21,20 euro", 2120], ["1.250,50", 125050], ["1.250", 125000], ["− € 4,20", -420], ["-1,2", -120], ["0", 0], ["47,321", 4732], ["", null], ["abc", null], ["1,2,3", null], ["0,615", 62]]) gelijk("lees '" + t + "'", R.leesBedrag(t), w);
for (const [t, w] of [["0, 6, 12, 21", true], ["0,6,12,21", true], ["0 6 12 21", true], ["1% 2% 3% 4%", false], ["21% 12% 6% en 0%", true], ["6 12 21", false], ["0 6 12 20", false]]) gelijk("tarieven " + t, R.zijnVierTarieven(t), w);
for (const [t, w] of [["100÷100×121", 121], ["48,40÷121×100", 40], ["(2+3)×4", 20], ["2+3×4", 14], ["0,1+0,2", 0.3], ["5÷0", null], ["2+", null]]) gelijk("reken " + t, R.bereken(t), w);
gelijk("weergave", [2120, 2000, -420, 123456].map((x) => R.euro(x).replace(/\u00a0/g, " ")), ["€ 21,20", "€ 20", "− € 4,20", "€ 1.234,56"]);

// Bestanden
const json = JSON.parse(fs.readFileSync(path.join(map, "instellingen.json"), "utf8"));
gelijk("startwaarden = instellingen.json", START, json);
gelijk("elk nieuws heeft 3 korte zinnen", Object.values(START.artikels).map((a) => a.kort.split("\n").length), Object.values(START.artikels).map(() => 3));
gelijk("elke context heeft een artikel", Object.keys(START.artikels).sort(), Object.keys(I.contexten).sort());
const lp = path.join(map, "leerpad.md");
if (fs.existsSync(lp)) {
  // Elke tekst die letterlijk uit het leerpad komt, moet daar ook echt staan.
  const plat = (s) => s.replace(/\u00ad/g, "").replace(/<[^>]+>/g, " ").replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, "$2").replace(/[*>\\]/g, "").replace(/[\s\u00a0]+/g, " ").toLowerCase();
  const bron = plat(fs.readFileSync(lp, "utf8"));
  const zinnen = [...I.doelen.flatMap((d) => [...d.kan, d.zodat]), ...I.controle, ...I.quizniveaus.flat(), ...I.ticket.map((r) => r.tekst), ...Object.values(START.artikels).flatMap((a) => [a.titel, ...a.kort.split("\n"), a.extraZin, a.luistertip, a.label].filter(Boolean)), START.terzake.link, ...I.niveaus.map((d) => d[1]), ...I.tarieven.flatMap((t) => t.slice(1)), ...Object.values(I.plannen).flatMap((p) => [p.vraag, ...p.stappen]), ...Object.values(I.woorden).flat().filter(Boolean), ...Object.values(I.routes).flatMap((r) => [r.naam, r.wie, r.wat]), ...Object.values(I.contexten).flatMap((x) => [x.denk1, x.doet, x.vraag21, x.waarom21, x.extra5.model, ...x.opzoeken.map((o) => o[0])])];
  for (const z of zinnen) gelijk("tekst: " + z.slice(0, 50), bron.includes(plat(z)), true);
} else console.log("(leerpad.md niet gevonden: tekstcontrole overgeslagen)");
// Beeld op de nieuwskaart: zelfde Pukkelpopprijzen als in opdracht A
gelijk("beeld Pukkelpop", I.contexten.pukkelpop.beeld.vakken.map((v) => [v.prijs, v.onder]), I.contexten.pukkelpop.opdrachtA.echt.map((e) => [e.incl, `met ${e.tarief}% btw`]));
gelijk("beeld: woorden bij elk vlak", Object.values(I.contexten).every((x) => x.beeld.vakken.every((v) => v.boven && (v.groot || v.onder))), true);

// Instellingen en werkbestand: ui.js draait hier met een lege pagina
const niets = { classList: { toggle() {}, add() {} } }, venster = {};
const U = require("vm").runInNewContext(fs.readFileSync(path.join(map, "js/ui.js"), "utf8") + "\n;({ Instel, Werk })", { Reken: R, Inhoud: I, STARTWAARDEN: START, window: venster, document: { documentElement: niets }, location: { search: "" }, structuredClone, URL });
const kopie = (x) => JSON.parse(JSON.stringify(x));
const keur = (x) => kopie(U.Instel.keur(x));
gelijk("instellingen: huidig bestand", keur(json), { uit: json, fout: [] });
const oud = kopie(json);
for (const a of Object.values(oud.artikels)) for (const k of ["filmpje", "luistertip"]) delete a[k];
oud.artikels.hotel.inEenZin = "Oude zin";
oud.artikels.frietjes = { titel: "Oud nieuws", korteTekst: "Kort", geluid: "geluid/frietjes.mp3" };
delete oud.terzake;
gelijk("instellingen: ouder bestand blijft werken", keur(oud), { uit: json, fout: [] });
oud.artikels.hotel.link = "https://example.org/ander-artikel";
gelijk("instellingen: geen VRT-tip bij een andere link", keur(oud).uit.artikels.hotel.luistertip, "");
const nieuw = kopie(json);
Object.assign(nieuw.artikels.hotel, { filmpje: true, woorden: { a: "b" } }); nieuw.artikels.pukkelpop.luistertip = 5; nieuw.terzake.link = "";
const na = keur(nieuw);
gelijk("instellingen: nieuwe velden", ["filmpje", "woorden"].map((k) => na.uit.artikels.hotel[k]), [true, { a: "b" }]);
gelijk("instellingen: foute velden gemeld", [na.fout.length, na.uit.artikels.pukkelpop.luistertip, na.uit.terzake.link], [1, json.artikels.pukkelpop.luistertip, ""]);
const werk120 = { formaat: "leerpad-btw", schema: 1, appVersie: "1.2.0", datum: "2026-12-01T10:00:00.000Z", context: "hotel", plek: "stap7", klaar: { start: true, stap1: true }, scherm: { start: 1, stap7: 1 },
  antw: { nieuws0: { v: "Een nacht", q: "Wat wordt er duurder, of zou er duurder worden?" }, "stap7.b1": { v: "Te veel tarieven", q: "Met welk probleem lacht deze sketch?" }, "stap6.zelf.vink": { v: "0,2", stil: true } },
  oef: { "stap1.hotel": { v: { w: "60" }, n: 1, s: "juist" } }, toets: { "quiz.1": { v: { v: "0 6 12 21" }, uit: "juist" } }, check: { stap1: { v: {}, versie: 1, uit: "juist" } }, route: { stap1: "kracht" }, reden: { stap1: "zin" }, zeker: { "quiz.1": "zeker" }, herhaal: { les1: "btw" } };
gelijk("werkbestand 1.2.0 verliest niets", { ...kopie(U.Werk.keur(kopie(werk120))), appVersie: "1.2.0" }, werk120);
const friet = kopie(U.Werk.keur({ ...kopie(werk120), context: "frietjes" }));
gelijk("werkbestand frietjes: enkel de start opnieuw", [friet.context, friet.plek, friet.klaar, friet.antw], [null, "start", { stap1: true }, werk120.antw]);
const oud17 = kopie(U.Werk.keur({ ...kopie(werk120), appVersie: "1.7.0", klaar: { start: true, stap5: true } }));
gelijk("werkbestand 1.7.0: stap 5 was 5a en 5b samen", oud17.klaar, { start: true, stap5: true, stap5b: true });

// Taal: geen gedachtestreepjes in de teksten voor de leerling
for (const b of ["js/inhoud.js", "js/stappen.js", "js/onderdelen.js", "js/beelden.js", "js/app.js", "js/ui.js", "js/instellingen.js", "instellingen.json"]) gelijk(b + ": geen gedachtestreepjes", /[\u2013\u2014]/.test(fs.readFileSync(path.join(map, b), "utf8")), false);
const html = ["index.html", "instellingen.html"].filter((b) => fs.existsSync(path.join(map, b)));
for (const b of html) {
  const h = fs.readFileSync(path.join(map, b), "utf8");
  const versie = (fs.readFileSync(path.join(map, "js/ui.js"), "utf8").match(/VERSIE = "([^"]+)"/) || [])[1];
  gelijk(b + ": versienummers", [...new Set([...h.matchAll(/\?v=([\d.]+)/g)].map((m) => m[1]))], [versie]);
  gelijk(b + ": geen externe bestanden", /(src|href)="https?:/.test(h), false);
}
console.log(fout ? `${fout} van ${n} controles fout` : `Alle ${n} controles kloppen.`);
process.exitCode = fout ? 1 : 0;
