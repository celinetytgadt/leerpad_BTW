/* Tekeningen uit beelden/, nagebouwd in HTML zodat de bedragen kunnen wisselen. */
"use strict";
const vet = (x) => h("strong", {}, x);
const pijl = (tekst, kleur, links) => h("div", { class: "pijl" + (links ? " links" : ""), style: `--k: var(--${kleur})` }, h("span", {}, tekst), h("i", { "aria-hidden": "true" }));

function strook(prijs, tarief, { terug = false } = {}) {
  const b = Reken.btw(prijs, tarief), t = prijs + b, pct = 100 + tarief;
  const weg = (titel, links, tekst) => [h("p", {}, titel), h("div", { class: "weg" }, h("div", { class: "vak g" }, euro(prijs)), pijl(tekst, "blauw", links), h("div", { class: "vak" }, euro(t)))];
  return h("figure", {},
    h("div", { class: "strook" },
      h("div", { class: "vak g" }, vet("Prijs zonder btw = 100%"), h("br"), euro(prijs)),
      h("div", { class: "vak r" }, vet(`Btw = ${tarief}%`), h("br"), euro(b)),
      h("div", { class: "is" }, "="),
      h("div", { class: "vak" }, vet(`Prijs met btw = ${pct}%`), h("br"), euro(t))),
    weg(vet("Van zonder naar met btw"), false, `÷ 100 × ${pct}`),
    terug && weg([vet("Van met naar zonder btw"), ": dezelfde weg, omgekeerd"], true, `÷ ${pct} × 100`));
}

const BEGRIP = { excl: "Bedrag excl. btw", maatstaf: "Maatstaf van heffing", btw: "Btw-bedrag", incl: "Bedrag incl. btw" };
const FACTUURPLEK = { excl: "Totaal zonder btw", btw: "Btw", incl: "Te betalen" };
/* Een berekening, altijd in dezelfde vorm: elke tussenstap op een eigen rij. regels = "1% = € 200 ÷ 100 = € 2".
   vakken[i] is een invulveld dat in de plaats komt van wat rechts staat. */
function schema(regels, vakken = []) {
  return h("div", { class: "schema" }, regels.map((r, i) => {
    const [, links, teken, rechts] = /^(.+?)( =|:) (.*)$/.exec(r);
    return h("div", {}, h("span", { class: "links" }, links + teken), " ", vakken[i] || h("span", {}, rijk(rechts)));
  }));
}

/* cel(k): inhoud van het bedrag. naast(k): wat er naast de rij staat. k = excl, btw of incl */
function factuur(f, { cel, naast } = {}) {
  const bedrag = { excl: f.excl, btw: f.fouteBtw ?? Reken.btw(f.excl, f.tarief), incl: f.foutTotaal ?? Reken.incl(f.excl, f.tarief) };
  const rij = (k, klas, label) => h("div", { class: "rij" },
    h("div", { class: "vak " + klas }, h("span", {}, label), cel?.(k) || vet(euro(bedrag[k], true))),
    naast && h("div", { class: "naast" }, naast(k)));
  return h("div", { class: "factuur" },
    h("div", { class: "hoofd" }, vet("FACTUUR"), f.verkoper && h("div", { class: "wie" }, "Verkoper: ", f.verkoper, h("br"), "Koper: ", f.koper)),
    f.lijn && h("div", { class: "lijn" }, h("span", {}, f.lijn), h("span", {}, euro(f.excl, true))),
    rij("excl", "g", "Totaal zonder btw"), rij("btw", "r", `Btw ${f.tarief}%`), rij("incl", "", "Te betalen"));
}
const factuurMetUitleg = (f) => factuur(f, { naast: (k) => ({
  excl: ["← ", BEGRIP.excl, h("small", {}, "ook: maatstaf van heffing")], btw: ["← ", BEGRIP.btw], incl: ["← ", BEGRIP.incl] })[k] });

const LAAGTITEL = { 1: "1. De prijs zonder btw", 2: "2. De btw erbij", 3: "3. Alles samen: de prijs met btw" };
/* cel(soort, i) mag een invulveld teruggeven. soort = waarde, btw, door of incl. toonTotaal: balk onderaan tonen. */
function kolom(schakels, laag, { cel = () => null, toonTotaal = true, info } = {}) {
  const { rijen, waarde, door, laatste } = Reken.keten(schakels);
  const kleur = { 1: "groen", 2: "rood", 3: "blauw" }[laag], klas = { 1: "g", 2: "r", 3: "" }[laag];
  const op = (r, i) => laag === 1 ? euro(r.vExcl) : laag === 2 ? cel("btw", i) || euro(r.vBtw) : cel("incl", i) || euro(r.vIncl);
  const onder = (r, i) => {
    if (laag === 3) return [h("div", {}, "krijgt ", cel("incl", i) ? "?" : vet(euro(r.vIncl))), i > 0 && h("div", {}, "betaalt ", cel("incl", i - 1) ? "?" : euro(r.aIncl))];
    const invul = cel(laag === 1 ? "waarde" : "door", i), v = laag === 1 ? r.vExcl : r.vBtw, a = laag === 1 ? r.aExcl : r.aBtw;
    const uit = laag === 1 ? r.waarde : r.door;
    return [h("div", {}, laag === 1 ? "voegt toe:" : "stort door:"), h("div", {}, invul || [i > 0 && `${euro(v)} − ${euro(a)} = `, vet(euro(uit))])];
  };
  const eind = laag === 1 ? laatste.vExcl : laag === 2 ? laatste.vBtw : laatste.vIncl;
  const eindCel = laag > 1 && cel(laag === 2 ? "btw" : "incl", rijen.length - 1);
  const som = (k) => rijen.map((r) => euro(r[k])).join(" + ") + " = ";
  return h("figure", {},
    h("figcaption", {}, LAAGTITEL[laag]),
    h("div", { class: "kolom" },
      rijen.map((r, i) => [
        h("div", { class: "vak w naamvak" }, r.naam, info && h("small", {}, info(r))),
        h("div", { class: "vak onder " + klas, style: `grid-column:${2 * i + 1}` }, onder(r, i)),
        pijl(op(r, i), kleur, true)]),
      h("div", { class: "vak w naamvak" }, "Jij"),
      h("div", { class: "vak onder " + klas, style: "grid-column:7" }, h("div", {}, "betaalt"), eindCel ? "?" : vet(euro(eind)))),
    toonTotaal && h("div", { class: "totaalbalk" },
      laag === 1 ? ["Alle toegevoegde waarde samen: ", som("waarde"), vet(euro(waarde))]
      : laag === 2 ? ["Naar de overheid: ", som("door"), vet(euro(door))]
      : [`Laag 1 + laag 2 = laag 3. Bij jou: ${euro(laatste.vExcl)} + ${euro(laatste.vBtw)} = `, vet(euro(laatste.vIncl))]));
}

function ketenTabel(titel, schakels) {
  const { rijen, waarde, door } = Reken.keten(schakels), td = (x, k) => h("td", { class: k }, x), g = (r, c) => (r.aExcl ? euro(c) : "geen");
  return h("div", { class: "tabel", tabindex: "0", role: "region", "aria-label": "Tabel " + titel }, h("table", { class: "bedragen" },
    h("thead", {},
      h("tr", {}, h("td"), h("th", { colspan: 3 }, "Aankoop"), h("th", { colspan: 3 }, "Verkoop"), h("th", { colspan: 2 }, "Resultaat")),
      h("tr", {}, h("th", {}, titel), ["excl.", "btw", "incl.", "excl.", "btw", "incl.", "Toegev. waarde", "Naar overheid"].map((t) => h("th", {}, t)))),
    h("tbody", {}, rijen.map((r) => h("tr", {}, h("th", { scope: "row" }, `${r.naam} (${r.tarief}%)`),
      td(g(r, r.aExcl), "g"), td(g(r, r.aBtw), "r"), td(g(r, r.aIncl), "b"), td(euro(r.vExcl), "g"), td(euro(r.vBtw), "r"), td(euro(r.vIncl), "b"), td(euro(r.waarde), "g"), td(euro(r.door), "r"))),
      h("tr", {}, h("th", { scope: "row" }, "Totaal"), h("td", { colspan: 6 }), td(vet(euro(waarde)), "g"), td(vet(euro(door)), "r")))));
}

/* Eén moment in de kassa. eigen, potje en samen zijn bedragen of invulvelden. */
function kassaVak({ titel, onder, eigen, potje, samen, noot }) {
  const x = (v) => (typeof v === "number" ? h("span", { class: "groot" }, euro(v)) : v);
  return h("div", { class: "kassa" }, h("div", { class: "kop" }, vet(titel), h("div", { class: "klein" }, onder || "")),
    h("div", { class: "kist" }, h("div", { class: "vak g" }, "Eigen geld", x(eigen)), h("div", { class: "vak r" }, "Btw-potje", x(potje), noot && h("span", { class: "klein" }, noot))),
    h("div", {}, "Samen: ", typeof samen === "number" ? vet(euro(samen)) : samen));
}

function tariefTabel() {
  return h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, ["Tarief", "Voor", "Voorbeelden"].map((t) => h("th", {}, t)))),
    h("tbody", {}, Inhoud.tarieven.map(([t, voor, vb]) => h("tr", {}, h("th", { scope: "row" }, t + "%"), h("td", {}, voor), h("td", {}, vb))))));
}
function tariefwijzer(open = false) {
  const w = Instel.nu.tariefwijzer;
  return h("details", { class: "wijzer", open }, h("summary", {}, "Open de tariefwijzer"), h("p", { class: "klein" }, `Stand van zaken: ${w.standVanZaken}.`),
    h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Tarief"), h("th", {}, "Producten en diensten"))),
      h("tbody", {}, ["0", "6", "12", "21"].map((t) => h("tr", {}, h("th", { scope: "row" }, t + "%"), h("td", {}, w.tarieven[t].join(" · "))))))));
}
