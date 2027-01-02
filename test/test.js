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
gelijk("check1", S.check1.map((x) => x.verkoop - x.aankoop), [c(120), c(45), c(70)]);
gelijk("extra1", S.extra1.map((x) => x.verkoop - x.aankoop), [c(50), c(90)]);

// Per context
const verwacht = {
  hotel: { waarde: 60, tarief: 12,
    s2: { voorbeeld: [100, 12, 112], half: [200, 24, 224], zelf: [150, 18, 168], e1: [90, 10.8, 100.8], e2: [250, 30, 280] },
    s3: [89.6, 80, 9.6, 134.4, 120, 336, 300], fact: [40, 21, 8.4, 48.4],
    keten: [[0, 0, 0, 20, 4.2, 24.2, 20, 4.2], [20, 4.2, 24.2, 40, 8.4, 48.4, 20, 4.2], [40, 8.4, 48.4, 100, 12, 112, 60, 3.6]], tot: [100, 12] },
  pukkelpop: { waarde: 80, tarief: 6,
    s2: { voorbeeld: [100, 6, 106], half: [110, 6.6, 116.6], zelf: [120, 7.2, 127.2], e1: [130, 7.8, 137.8], e2: [140, 8.4, 148.4] },
    s3: [74.2, 70, 4.2, 159, 150, 212, 200], fact: [20, 21, 4.2, 24.2],
    keten: [[0, 0, 0, 10, 2.1, 12.1, 10, 2.1], [10, 2.1, 12.1, 20, 4.2, 24.2, 10, 2.1], [20, 4.2, 24.2, 100, 6, 106, 80, 1.8]], tot: [100, 6] },
  game: { waarde: 20, tarief: 21,
    s2: { voorbeeld: [30, 6.3, 36.3], half: [50, 10.5, 60.5], zelf: [40, 8.4, 48.4], e1: [70, 14.7, 84.7], e2: [20, 4.2, 24.2] },
    s3: [72.6, 60, 12.6, 96.8, 80, 36.3, 30], fact: [40, 21, 8.4, 48.4],
    keten: [[0, 0, 0, 30, 6.3, 36.3, 30, 6.3], [30, 6.3, 36.3, 40, 8.4, 48.4, 10, 2.1], [40, 8.4, 48.4, 60, 12.6, 72.6, 20, 4.2]], tot: [60, 12.6] },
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
  gelijk(id + " kassa van € 200 naar € 200 + toegevoegde waarde", 20000 - k.laatste.aIncl + k.laatste.vIncl - k.laatste.door, 20000 + c(v.waarde));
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
gelijk("voorbeeldticket: de producten samen zijn het totaal incl. btw", S.ticket2.producten.reduce((s, x) => s + x[1], 0), c(11.2));
gelijk("factoren", [6, 12, 21, 106].map((t) => R.getal(t)), ["0,06", "0,12", "0,21", "1,06"]);
gelijk("doelen per les op het ticket", [1, 2].map((l) => I.ticket.filter((r) => r.les === l && !r.geenDoel).length), [3, 2]);
gelijk("zoek het tarief", R.incl(S.zoektarief2.excl, S.zoektarief2.tarief), S.zoektarief2.incl);
gelijk("winkelactie: 17,4% korting", [R.excl(S.actie3.incl, S.actie3.tarief), Math.round((1 - R.excl(S.actie3.incl, S.actie3.tarief) / S.actie3.incl) * 1000) / 10], [c(100), 17.4]);
gelijk("uitleg 2 en 3", [S.uitleg2.prijs, R.btw(S.uitleg2.prijs, S.uitleg2.tarief), R.incl(S.uitleg2.prijs, S.uitleg2.tarief), R.excl(31800, 6)], [300, 18, 318, 300].map(c));
gelijk("start 3", R.excl(S.start3.totaal, S.start3.tarief), c(30));
gelijk("tabel stap 3", Object.entries(S.tabel3).map(([t, p]) => R.excl(p, Number(t))), [c(100), c(200), c(1000)]);
/* Elk antwoord komt zonder afronding op de cent uit. */
for (const [id, x] of Object.entries(I.contexten)) gelijk(id + " zonder afronding", [...[x.stap2.voorbeeld, x.stap2.half, x.stap2.zelf, ...x.stap2.extra].map((p) => (p * x.tarief) % 100), ...[x.stap3.zelf, ...x.stap3.extra].map((p) => (p * 100) % (100 + x.tarief))].every((r) => r === 0), true);
gelijk("check 2", S.check2.map((x) => [x.tarief, R.incl(x.prijs, x.tarief)]), [[6, c(21.2)], [21, c(96.8)], [12, c(28)]]);
gelijk("zwembril", R.excl(S.zwembril3.totaal, 21), c(20));
const fact = (x) => [x.excl, R.btw(x.excl, x.tarief), R.incl(x.excl, x.tarief)];
gelijk("check 3, vraag 1", S.check3.map(fact), [[150, 31.5, 181.5], [450, 27, 477], [220, 46.2, 266.2]].map((r) => r.map(c)));
gelijk("check 3, vraag 2", S.check3begrip.map((x) => [x.lijn, x.nr, x.datum, x.tarief, ...fact(x)]), [["1 kast", "2026-124", "5 november 2026", 21, 300, 63, 363], ["20 kinderboeken", "2026-0474", "16 november 2026", 6, 350, 21, 371], ["6 jassen", "2026-260", "24 november 2026", 21, 600, 126, 726]].map((r) => [...r.slice(0, 4), ...r.slice(4).map(c)]));
gelijk("check 3: vraag 2 heeft dezelfde verkoper en koper als vraag 1", S.check3begrip.map((x) => [x.verkoper, x.koper]), S.check3.map((x) => [x.verkoper, x.koper]));
gelijk("stap 3b, vlekkenfactuur", [S.vlek3, ...S.extra4].map(fact), [[440, 92.4, 532.4], [200, 12, 212], [400, 84, 484]].map((r) => r.map(c)));
gelijk("stap 3b, foute facturen", [S.fout3, S.foutefactuur].map((x) => [x.excl, x.fouteBtw ?? R.btw(x.excl, x.tarief), x.foutTotaal, ...fact(x).slice(1)]), [[250, 15, 235, 15, 265], [100, 25.41, 125.41, 21, 121]].map((r) => r.map(c)));
gelijk("stap 3b, twee tarieven", S.tweetarieven3.lijnen.map(([, e, t]) => R.btw(e, t)).concat(S.tweetarieven3.lijnen.reduce((s, [, e, t]) => s + R.incl(e, t), 0)), [c(6), c(10.5), c(166.5)]);
gelijk("check 3, terugrekenen", S.check3.map((x) => R.excl(R.incl(x.excl, x.tarief), x.tarief)), S.check3.map((x) => x.excl));
gelijk("check 3, foute factuur juist", S.check3fout.map(fact), [[500, 105, 605], [200, 12, 212], [80, 16.8, 96.8]].map((r) => r.map(c)));
gelijk("check 3, foute factuur zoals ze er staat", S.check3fout.map((x) => [x.fouteBtw ?? R.btw(x.excl, x.tarief), x.foutTotaal]), [[21, 521], [12.72, 212.72], [16.8, 63.2]].map((r) => r.map(c)));
gelijk("12,72 = 6% van 212", R.btw(c(212), 6), c(12.72));
/* Verzonnen btw-nummers: de controlecijfers mogen niet kloppen, zodat het nooit een echt nummer is. */
for (const [rol, [naam, nr]] of Object.entries(I.partijen)) { const n = nr.replace(/\D/g, ""); gelijk("btw-nummer van " + naam, [n.length, 97 - (Number(n.slice(0, 8)) % 97) !== Number(n.slice(8))], [10, true]); }
for (const f of [...Object.values(I.contexten).map((x) => x.factuur), ...S.check3, ...S.check3begrip, ...S.check3fout, S.skatefactuur, S.vlek3, S.fout3, S.foutefactuur, ...S.extra4, ...S.herhaal4]) gelijk("factuur volledig: " + f.lijn, [!!I.partijen[f.verkoper], !!I.partijen[f.koper], !!f.nr, !!f.datum], [true, true, true, true]);
// Stap 4 en 5
gelijk("skatefactuur", [R.btw(5000, 21), R.incl(S.skatefactuur.excl, 21)], [c(10.5), c(60.5)]);
gelijk("extra 4", S.extra4.map((x) => [R.btw(x.excl, x.tarief), R.incl(x.excl, x.tarief)]), [[c(12), c(212)], [c(84), c(484)]]);
gelijk("foute factuur: btw op € 121", [R.btw(12100, 21), 10000 + R.btw(12100, 21)], [S.foutefactuur.fouteBtw, S.foutefactuur.foutTotaal]);
const sn = R.keten(I.skateboard);
gelijk("skateboard keten", sn.rijen.map(rij), [[0, 0, 0, 20, 4.2, 24.2, 20, 4.2], [20, 4.2, 24.2, 50, 10.5, 60.5, 30, 6.3], [50, 10.5, 60.5, 100, 21, 121, 50, 10.5]].map((r) => r.map(c)));
gelijk("skateboard totaal: precies 21% van de toegevoegde waarde", [sn.waarde, sn.door, R.btw(sn.waarde, 21)], [c(100), c(21), c(21)]);
const door = (x) => x.ontvangen - x.betaald;
gelijk("gok bij de start", [R.excl(S.gok.prijs, S.gok.tarief), R.btw(R.excl(S.gok.prijs, S.gok.tarief), S.gok.tarief)], [c(107.44), c(22.56)]);
gelijk("stap 5: doorstorten en wat de btw de onderneming kost", S.check5.map((x) => [x.ontvangen - x.betaald, x.ontvangen - x.betaald - door(x)]), [[15, 0], [24, 0], [13, 0]].map((r) => r.map(c)));
{ const w = R.keten(I.skateboard).laatste; gelijk("stap 5: de skateboardwinkel", [20000 - w.aIncl + w.vIncl, w.door, w.waarde, w.aBtw, w.vBtw], [260.5, 10.5, 50, 10.5, 21].map(c)); }
for (const [id, w] of [["hotel", [8.4, 12, 3.6]], ["pukkelpop", [4.2, 6, 1.8]], ["game", [8.4, 12.6, 4.2]]]) { const k = R.keten(I.contexten[id].keten).laatste; gelijk("stap 5, oefening " + id, [k.aBtw, k.vBtw, k.door], w.map(c)); }
/* De test van stap 4: totaal bij betaling 3 en btw bij betaling 5 (B en C), btw bij betaling 3 en totaal bij betaling 5 (A), dan het derde lege bedrag en de fout (fout → juist) in versie A, B en C. */
const test4 = { hotel: [48.4, 12, [8.4, 112], [[4, 4.2], [6, 3.6], [4, 4.2]], [[6, 12, 3.6], [4, 8.4, 4.2], [2, 0, 4.2]]], pukkelpop: [24.2, 6, [4.2, 106], [[4, 2.1], [6, 1.8], [4, 2.1]], [[6, 6, 1.8], [4, 4.2, 2.1], [2, 0, 2.1]]], game: [48.4, 12.6, [8.4, 72.6], [[4, 2.1], [6, 4.2], [4, 2.1]], [[6, 12.6, 4.2], [4, 8.4, 2.1], [2, 0, 6.3]]] };
for (const [id, [l1, l2, inA, l3, fouten]] of Object.entries(test4)) for (const i of [0, 1, 2]) { const t = R.testketen(I.contexten[id].keten, i);
  gelijk(`test stap 4, ${id}, versie ${"ABC"[i]}`, [t.leeg.map((x) => [x.betaling, x.soort, x.bedrag]), t.fout], [[...(i ? [[3, "incl", c(l1)], [5, "btw", c(l2)]] : [[3, "btw", c(inA[0])], [5, "incl", c(inA[1])]]), [l3[i][0], "door", c(l3[i][1])]], { betaling: fouten[i][0], staat: c(fouten[i][1]), juist: c(fouten[i][2]) }]);
  gelijk(`test stap 4, ${id}, versie ${"ABC"[i]}: de fout is geen leeg bedrag`, t.leeg.some((x) => x.betaling === t.fout.betaling || x.bedrag === t.fout.staat), false); }
// Terugblik, opfrissen, quiz, een week later
gelijk("lamp", R.incl(S.lamp.prijs, 21), c(84.7));
gelijk("terugblik: strip en factuur", [R.excl(S.strip.totaal, S.strip.tarief), S.strip.totaal, R.btw(S.terugfactuur[0], 21), R.incl(S.terugfactuur[0], 21), ...S.terugfactuur], [12, 12.72, 29.4, 169.4, 140, 29.4, 169.4].map(c));
gelijk("herhalen: twee eigen facturen", S.herhaal4.map((x) => [x.nr, x.datum, ...fact(x)]), [["2026-0518", "24 november 2026", c(650), c(39), c(689)], ["2026-0127", "17 november 2026", c(120), c(25.2), c(145.2)]]);
gelijk("stapcheck 2, vraag 3", S.indirect2.map((x) => [x.juist, x.opties.includes(x.juist)]), [["indirecte", true], ["directe", true], ["Omdat je ze via de winkel betaalt", true]]);
gelijk("opfrissen 2", [S.fris2.verkoop - S.fris2.aankoop, R.incl(S.fris2.lamp, 21), R.excl(S.fris2.totaal, 21), R.btw(S.fris2.factuur[0], 21), R.incl(S.fris2.factuur[0], 21)], [c(55), c(60.5), c(90), S.fris2.factuur[1], S.fris2.factuur[2]]);
const f = S.fiets, vb = R.btw(f.verkoop, 21), ab = R.btw(f.aankoop, 21);
gelijk("quiz", [f.verkoop - f.aankoop, vb, f.verkoop + vb, ab, f.aankoop + ab, R.excl(f.helm, 21), vb - ab, f.kassa + f.verkoop - f.aankoop], [100, 63, 363, 42, 242, 45, 21, 600].map(c));
gelijk("quiz vraag 5: het foute totaal, en de helm", [f.foutTotaal, f.helm], [232, 54.45].map(c));
gelijk("quiz tarieven", [START.tariefwijzer.tarieven[21].includes("Fietshelm"), START.tariefwijzer.tarieven[6].includes("Fiets of schoenen laten herstellen (werkuren)")], [true, true]);
gelijk("week later", [R.excl(S.week.sleutelhanger, 21), door(S.week)], [c(10), c(15)]);
gelijk("week later factuur", S.week.factuur, [5000, R.btw(5000, 21), R.incl(5000, 21)]);

// Typische fouten uit de tabellen worden herkend
const herken = (naam, soort, x, lijst) => lijst.forEach(([bedrag, stuk]) => gelijk("fout " + naam + " " + bedrag, (R.fouten[soort](c(bedrag), x) || "").replace(/\u00a0/g, " ").includes(stuk), true));
herken("1A", "waarde", S.check1[0], [[280, "telde de prijzen op"], [200, "was het hout al waard"]]);
const tip2 = (t, w, x) => (R.fouten.tariefprijs(t, c(w), x) || "").replace(/\u00a0/g, " ");
for (const [i, t, w, stuk] of [[0, 21, 24.2, "Waar staat een boek in de tariefwijzer?"], [0, 6, 26, "Je telde 6 euro op. Maar 6% is 6 euro per 100 euro. Is het boek meer of minder dan € 100?"], [0, 6, 1.2, "btw juist"], [0, 6, 18.8, "boven op"],
  [1, 6, 84.8, "Waar staan schoenen"], [1, 21, 101, "Zijn de schoenen meer"], [1, 21, 16.8, "btw juist"], [1, 21, 63.2, "boven op"], [2, 21, 30.25, "maaltijd op restaurant"], [2, 12, 37, "Is de maaltijd meer"], [2, 12, 3, "btw juist"], [2, 12, 22, "boven op"]]) gelijk("fout check 2 " + "ABC"[i] + " " + w, tip2(t, w, S.check2[i]).includes(stuk), true);
S.check3.forEach((x, i) => { const y = { totaal: R.incl(x.excl, x.tarief), tarief: x.tarief }; herken("check 3 " + "ABC"[i], "factuurexcl", y, [[[143.38, 448.38, 210.3], "het bedrag excl. btw of het bedrag incl. btw"], [[219.62, 505.62, 322.1], "hoger of lager"], [[31.5, 27, 46.2], "Dat is de btw"]].map(([b, z]) => [b[i], z])); });
herken("3 tarief als bedrag", "factuurbtw", { totaal: 18150, tarief: 21 }, [[21, "21% is het tarief"]]);
herken("4", "doorstorten", { ontvangen: 1500, betaald: 600, wie: "de bakker" }, [[15, "Dat ontving de bakker"], [21, "Welke btw komt binnen"]]);

// Invoer lezen
for (const [t, w] of [["21,2", 2120], ["21,20", 2120], ["21.20", 2120], ["€ 21,20", 2120], ["21,20 euro", 2120], ["1.250,50", 125050], ["1.250", 125000], ["− € 4,20", -420], ["-1,2", -120], ["0", 0], ["47,321", 4732], ["", null], ["abc", null], ["1,2,3", null], ["0,615", 62]]) gelijk("lees '" + t + "'", R.leesBedrag(t), w);
for (const [t, w] of [["0, 6, 12, 21", true], ["0,6,12,21", true], ["0 6 12 21", true], ["1% 2% 3% 4%", false], ["21% 12% 6% en 0%", true], ["6 12 21", false], ["0 6 12 20", false]]) gelijk("tarieven " + t, R.zijnVierTarieven(t), w);
for (const [t, w] of [["100÷100×121", 121], ["48,40÷121×100", 40], ["(2+3)×4", 20], ["2+3×4", 14], ["0,1+0,2", 0.3], ["5÷0", null], ["2+", null],
  ["1.210/1,21", 1000], ["1.210,50*2", 2421], ["€ 1.000 * 0,21", 210], ["12.50*2", 25], ["24,20/1,21", 20], ["5000*21%", 1050], ["1,2,3+1", null]]) gelijk("reken " + t, R.bereken(t), w);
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
  const zinnen = [...I.doelen.flatMap((d) => [...d.kan, d.groot]), ...I.quizniveaus.flat(), ...I.ticket.map((r) => r.tekst), ...Object.values(START.artikels).flatMap((a) => [a.titel, ...a.kort.split("\n"), a.extraZin, a.luistertip, a.label].filter(Boolean)), ...I.tarieven.flatMap((t) => t.slice(1)), ...Object.values(I.plannen).flatMap((p) => [p, p.later].filter(Boolean)).flatMap((p) => [p.vraag, ...p.stappen]), ...Object.values(I.woorden).flat().filter(Boolean), ...Object.values(I.routes).flatMap((r) => [r.naam, r.wie, r.wat]), ...Object.values(I.contexten).flatMap((x) => [x.denk1, x.doet, x.vraag21, x.waarom21, x.extra5.model, ...x.opzoeken.map((o) => o[0])])];
  for (const z of zinnen) gelijk("tekst: " + z.slice(0, 50), bron.includes(plat(z)), true);
} else console.log("(leerpad.md niet gevonden: tekstcontrole overgeslagen)");
// Beeld op de nieuwskaart: zelfde Pukkelpopprijzen als in opdracht A
gelijk("beeld Pukkelpop", I.contexten.pukkelpop.beeld.vakken.map((v) => [v.prijs, v.onder]), I.contexten.pukkelpop.opdrachtA.echt.map((e) => [e.incl, `met ${e.tarief}% btw`]));
gelijk("beeld: woorden bij elk vlak", Object.values(I.contexten).every((x) => x.beeld.vakken.every((v) => v.boven && (v.groot || v.onder))), true);

// Instellingen en werkbestand: ui.js draait hier met een lege pagina
const niets = { classList: { toggle() {}, add() {} } }, venster = {};
const U = require("vm").runInNewContext(fs.readFileSync(path.join(map, "js/ui.js"), "utf8") + "\n;({ Instel, Werk, Tijd })", { Reken: R, Inhoud: I, STARTWAARDEN: START, window: venster, document: { documentElement: niets }, location: { search: "" }, structuredClone, URL });
const kopie = (x) => JSON.parse(JSON.stringify(x));
const keur = (x) => kopie(U.Instel.keur(x));
gelijk("instellingen: huidig bestand", keur(json), { uit: json, fout: [] });
const oud = kopie(json);
for (const a of Object.values(oud.artikels)) for (const k of ["filmpje", "luistertip"]) delete a[k];
oud.artikels.hotel.inEenZin = "Oude zin";
oud.artikels.frietjes = { titel: "Oud nieuws", korteTekst: "Kort", geluid: "geluid/frietjes.mp3" };
oud.terzake = { link: "https://example.org/fragment" }; oud.tariefwijzer.tarieven["0"][1] = "Nieuws" + oud.tariefwijzer.tarieven["0"][1].toLowerCase();
gelijk("instellingen: ouder bestand, ook met terzake, blijft werken", keur(oud), { uit: json, fout: [] });
gelijk("instellingen: ouder bestand geeft geen waarschuwing over de tariefwijzer", kopie(U.Instel.controleerWijzer(U.Instel.keur(oud).uit)), []);
oud.artikels.hotel.link = "https://example.org/ander-artikel";
gelijk("instellingen: geen VRT-tip bij een andere link", keur(oud).uit.artikels.hotel.luistertip, "");
const nieuw = kopie(json);
Object.assign(nieuw.artikels.hotel, { filmpje: true, woorden: { a: "b" } }); nieuw.artikels.pukkelpop.luistertip = 5;
const na = keur(nieuw);
gelijk("instellingen: nieuwe velden", ["filmpje", "woorden"].map((k) => na.uit.artikels.hotel[k]), [true, { a: "b" }]);
gelijk("instellingen: foute velden gemeld", [na.fout.length, na.uit.artikels.pukkelpop.luistertip], [1, json.artikels.pukkelpop.luistertip]);
const werk = { formaat: "leerpad-btw", schema: 2, appVersie: "2.0.0", datum: "2026-12-31T10:00:00.000Z", context: "hotel", plek: "stap3b", klaar: { start: true, stap1: true }, scherm: { start: 1 },
  antw: { nieuws0: { v: "Een nacht", q: "Wat wordt er duurder, of zou er duurder worden?" }, "stap1.eigen1.vink": { v: "0,2", stil: true } }, oef: { "stap1.hotel": { v: { w: "60" }, n: 1, s: "juist" } }, toets: { "quiz.1": { v: { v: "0 6 12 21" }, uit: "juist" } },
  check: { stap2b: { versie: 2, beurt: { prijs: { v: { t: "12", i: "28" }, uit: "juist" } }, klad: {}, juist: { tarieven: 0, prijs: 2 }, hist: [{ versie: 0, snel: true, goed: ["tarieven"], fout: ["prijs"] }], uit: "juist", her: "stap2b/oefenen" } },
  route: { stap1: "kracht" }, zeker: { "start.stap1": "zeker" }, herhaal: { les1: "btw" }, nog: { stap3b: "stap3a" }, eerder: { "stap1.hotel": 3 }, een: { geenhulp: "stap1", "stap3b.voorstel1": "ja" }, tijd: { start: 65000 } };
gelijk("werkbestand verliest niets", { ...kopie(U.Werk.keur(kopie(werk))), appVersie: "2.0.0" }, werk);
const w220 = { ...kopie(werk), appVersie: "2.2.0", klaar: { stap5: true }, antw: { "stap5.uitgelegd": { v: "ja", q: "Uitgelegd?", t: "Ik heb het uitgelegd" } }, oef: { "stap5.nieuws.hotel": { v: { door: "3,60", kost: "0", klant: "12" }, l: { door: "3,60", kost: "0", klant: "12" }, n: 1, s: "juist" } }, toets: { "quiz.5": { v: { plaats: { maatstaf: "excl", btw: "btw", incl: "incl" } }, uit: "juist" } },
  check: { stap5: { versie: 1, beurt: { bedragen: { v: { kost: "0", klant: "5" }, uit: "fout", goed: ["kost"] } }, klad: {}, juist: {}, hist: [], uit: "fout", goed: { bedragen: ["door"] } } } };
gelijk("werkbestand uit 2.2.0 verliest niets", { ...kopie(U.Werk.keur(kopie(w220))), appVersie: "2.2.0" }, w220);
/* Voor 2.4.0: "De klant" wordt "De consument", en blijft juist. */
const klant = (appVersie, versie) => kopie(U.Werk.keur({ ...kopie(werk), appVersie, toets: { "quiz.6": { v: { w: "De klant", tekst: "De klant betaalt." }, uit: "open", zelf: "juist", keuzeOk: true, t: "De klant. De klant betaalt." } },
  check: { stap4: { versie, beurt: { echt: { v: { wie: "De klant" }, uit: "juist", q: "Wie draagt de btw?", t: "Wie draagt de btw?: De klant" } }, klad: { echt: { wie: "De klant" } }, juist: { echt: versie }, hist: [] } } }));
gelijk("werkbestand uit 2.3.1: De klant wordt De consument", (({ toets, check }) => [toets["quiz.6"].v, toets["quiz.6"].t, check.stap4.beurt.echt.v.wie, check.stap4.beurt.echt.t, check.stap4.klad])(klant("2.3.1", 0)), [{ w: "De consument", tekst: "De klant betaalt." }, "De consument. De klant betaalt.", "De consument", "Wie draagt de btw?: De consument", { echt: { wie: "De consument" } }]);
gelijk("werkbestand uit 2.3.1: een oude keuze zonder nakijken valt weg in versie B, niet in nieuw werk", [klant("2.3.1", 1).check.stap4.klad, klant("2.4.0", 1).check.stap4.klad], [{}, { echt: { wie: "De consument" } }]);
/* Teksten voor leerlingen: altijd "consument" en "bedrag excl. btw" of "bedrag incl. btw". "De klant" staat enkel nog in ui.js, om oud werk te lezen. */
/* Bewuste uitzondering op vraag van Céline: opdracht A van stap 6 bij Game spreekt over de prijs incl. en excl. btw. */
const GAME6 = ["kan de ondernemer de prijs incl. btw verhogen", "Wat is de prijs incl. btw als het tarief verhoogt", "Wat wordt de prijs excl. btw als de prijs incl. btw gelijk blijft?"];
for (const b of ["inhoud", "les1", "les2", "stappen", "onderdelen", "beelden", "app", "reken"]) {
  const t = fs.readFileSync(path.join(map, "js", b + ".js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\bklant(?=[:"`}]|\b *\))|\.klant\b/g, "");
  gelijk(b + ".js: geen klant of prijs excl. btw", GAME6.reduce((x, zin) => x.replace(zin, ""), t).match(/\bklant(en)?\b|(?<!koop)prijs (excl|incl|exclusief|inclusief|zonder btw|met btw|mét)|totaal (excl|incl)|verhuurder geluid/gi), null);
}
const metJa = kopie(werk); delete metJa.antw["stap1.eigen1.vink"]; Object.assign(metJa.antw, { "stap1.eigen1.crit0": { v: "ja", stil: true }, "stap1.eigen1.crit1": { v: "nee", stil: true }, "stap1.eigen1.crit2": { v: "ja", stil: true } });
gelijk("werkbestand uit 2.0.0: ja wordt een vinkje", kopie(U.Werk.keur(metJa)).antw, werk.antw);
const oud4 = (b) => kopie(U.Werk.keur({ ...kopie(werk), plek: "stap4b", klaar: { start: true, stap4a: true, ...(b && { stap4b: true }) }, route: { stap4b: "samen" }, nog: { stap4a: "stap4a" }, antw: { "stap4b.o3": { v: "Ik" } } }));
gelijk("werkbestand uit 2.0.0: 4a en 4b klaar = stap 4 klaar", (({ klaar, nog, plek, route, antw }) => ({ klaar, nog, plek, route, antw }))(oud4(true)), { klaar: { start: true, stap4: true }, nog: { stap4: "stap4" }, plek: "stap4", route: {}, antw: { "stap4b.o3": { v: "Ik" } } });
gelijk("werkbestand uit 2.0.0: enkel 4a klaar = stap 4 opnieuw", oud4(false).klaar, { start: true });
/* Tijd per onderdeel, nieuw in 2.5.0 */
const zonderTijd = kopie(werk); delete zonderTijd.tijd;
gelijk("tijd: ouder werk blijft werken", { ...kopie(U.Werk.keur(zonderTijd)), appVersie: "2.0.0" }, { ...werk, tijd: {} });
gelijk("tijd: foute waarden vallen weg", kopie(U.Werk.keur({ ...kopie(werk), tijd: { start: -1, stap1: "5", stap2a: 7 } })).tijd, { stap2a: 7 });
U.Werk.s = U.Werk.nieuw();
U.Tijd.naar("stap1", 1e6); U.Tijd.tik(1e6 + 60000); U.Tijd.tik(1e6 + 660000); U.Tijd.naar("stap2a", 1e6 + 690000); U.Tijd.naar(null, 1e6 + 700000); U.Tijd.tik(1e6 + 720000);
gelijk("tijd: een lange pauze en het pad tellen niet mee", kopie(U.Werk.s.tijd), { stap1: 90000, stap2a: 10000 });
gelijk("tijd: tekst", [20000, 60000, 400000].map(U.Tijd.tekst), ["minder dan 1 min", "1 min", "7 min"]);
gelijk("werkbestand: foute check valt weg", kopie(U.Werk.keur({ ...kopie(werk), check: { stap1: { versie: 5, v: {} } } })).check, {});
gelijk("werkbestand: verkeerd bestand geweigerd", [U.Werk.keur({ hallo: 1 }), U.Werk.keur(null), U.Werk.keur({ ...werk, formaat: "x" })], [null, null, null]);
gelijk("elk scherm heeft een gekende titel", ["les1", "les2", "stappen"].flatMap((f) => [...require("fs").readFileSync(__dirname + "/../js/" + f + ".js", "utf8").matchAll(/soort: "([A-Z][^"]*)"/g)].map((m) => m[1])).filter((x) => !["Denk", "Uitleg", "Oefen", "Test jezelf", "Kies je nieuws", "Kies je route", "Terugblik", "Opfrissen"].includes(x)), []);
for (const [t, w] of [["24 − 9 − 15 = 0", true], ["24-9-15=0", true], ["€ 24 - € 9 - € 15 = € 0", true], ["24 - 9 = 15, 15 - 15 = 0", true], ["24-9=15\n15-15=0", true], ["24 - 9 = 15 - 15 = 0", true], ["24 - (9 + 15) = 0", true], ["9 + 15 = 24 dus 0", true], ["0 euro, want 24,00 - 9,00 - 15,00 = 0,00.", true], ["ontvangen btw 24 - betaalde btw 9 - btw-overheid 15 = 0", true], ["0 = 24 - 9 - 15", true],
  ["24 - 9 = 15", false], ["24 - 9 - 15", false], ["0", false], ["", false], ["24 - 9 - 15 = 1", false], ["24 - 9 = 0", false], ["24 9 15 0", false], ["24 - 15 = 0", false], ["24 + 9 - 15 = 0", false], ["24 - 24 = 0", false], ["24 - 9 - 15 =", false]]) gelijk("bewijs " + t, R.bewijstNul(t, [2400, 900, 1500]), w);
gelijk("minuten", [1, 2].map((l) => I.pad.filter((o) => o.les === l).reduce((t, o) => t + o.min, 0)), [60, 50]);

// Taal: geen gedachtestreepjes in de teksten voor de leerling
for (const b of ["js/inhoud.js", "js/les1.js", "js/les2.js", "js/stappen.js", "js/onderdelen.js", "js/beelden.js", "js/app.js", "js/ui.js", "js/instellingen.js", "instellingen.json"]) gelijk(b + ": geen gedachtestreepjes", /[\u2013\u2014]/.test(fs.readFileSync(path.join(map, b), "utf8")), false);
const html = ["index.html", "instellingen.html"].filter((b) => fs.existsSync(path.join(map, b)));
for (const b of html) {
  const h = fs.readFileSync(path.join(map, b), "utf8");
  const versie = (fs.readFileSync(path.join(map, "js/ui.js"), "utf8").match(/VERSIE = "([^"]+)"/) || [])[1];
  gelijk(b + ": versienummers", [...new Set([...h.matchAll(/\?v=([\d.]+)/g)].map((m) => m[1]))], [versie]);
  gelijk(b + ": geen externe bestanden", /(src|href)="https?:/.test(h), false);
}
console.log(fout ? `${fout} van ${n} controles fout` : `Alle ${n} controles kloppen.`);
process.exitCode = fout ? 1 : 0;
