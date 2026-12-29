/* Tekeningen uit beelden/, nagebouwd in HTML zodat de bedragen kunnen wisselen. */
"use strict";
const vet = (x) => h("strong", {}, x);
const pijl = (tekst, kleur, links) => h("div", { class: "pijl" + (links ? " links" : ""), style: `--k: var(--${kleur})` }, h("span", {}, tekst), h("i", { "aria-hidden": "true" }));

/* Rij 1: tekst en procenten. Rij 2: dezelfde blokken met de berekening. */
function strook(prijs, tarief, { terug = false } = {}) {
  const b = Reken.btw(prijs, tarief), t = prijs + b, e = (c) => vet(euro(c));
  const rij = (g, r, m) => h("div", { class: "strook" }, h("div", { class: "vak g" }, g), h("div", { class: "is" }, "+"), h("div", { class: "vak r" }, r), h("div", { class: "is" }, "="), h("div", { class: "vak" }, m));
  return h("figure", {}, rij(vet("Prijs zonder btw = 100%"), vet(`Btw = ${tarief}%`), vet(`Prijs met btw = ${100 + tarief}%`)),
    terug ? rij([`${euro(t)} ÷ ${100 + tarief} × 100 = `, e(prijs)], [`${euro(t)} − ${euro(prijs)} = `, e(b)], e(t))
      : rij(e(prijs), [`${euro(prijs)} × ${tarief} ÷ 100 = `, e(b)], [`${euro(prijs)} + ${euro(b)} = `, e(t)]));
}
/* Formules onder elkaar: [naam, in woorden, met getallen] */
const formule = (rijen) => h("table", { class: "formule" }, h("tbody", {}, rijen.map(([naam, woorden, getallen]) => h("tr", {}, h("th", { scope: "row" }, naam), h("td", {}, woorden && "= " + woorden), h("td", {}, "= ", rijk(getallen))))));

const BEGRIP = { excl: "Bedrag excl. btw", maatstaf: "Maatstaf van heffing", btw: "Btw-bedrag", incl: "Bedrag incl. btw" };
const FACTUURPLEK = { excl: "Totaal zonder btw", btw: "Btw", incl: "Te betalen" };
/* Een berekening, altijd in dezelfde vorm: elke tussenstap op een eigen rij. regels = "Btw-bedrag = € 200 × 6 ÷ 100 = € 12".
   vakken[i] is een invulveld dat in de plaats komt van wat rechts staat. hulp[i] is het stuk van de berekening dat er al staat. */
function schema(regels, vakken = [], hulp = []) {
  return h("div", { class: "schema" }, regels.map((r, i) => {
    const [, links, teken, rechts] = /^(.+?)( =|:) (.*)$/.exec(r);
    return h("div", {}, h("span", { class: "links" }, links + teken), " ", vakken[i] ? [hulp[i] && h("span", {}, rijk(hulp[i])), " ", vakken[i]] : h("span", {}, rijk(rechts)));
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

/* Tekening: de weg van de btw, van de eerste schakel tot de consument. */
function btwWeg(titel, schakels) {
  const { rijen, door, laatste } = Reken.keten(schakels);
  return h("figure", {}, h("figcaption", {}, titel),
    h("div", { class: "kolom" },
      rijen.map((r, i) => [h("div", { class: "vak w naamvak" }, r.naam),
        h("div", { class: "vak onder r", style: `grid-column:${2 * i + 1}` }, h("div", {}, "stort door:"), h("div", {}, i > 0 && `${euro(r.vBtw)} − ${euro(r.aBtw)} = `, vet(euro(r.door)))),
        pijl(euro(r.vBtw), "rood", true)]),
      h("div", { class: "vak w naamvak" }, "Jij"),
      h("div", { class: "vak onder r", style: "grid-column:7" }, h("div", {}, "betaalt"), vet(euro(laatste.vBtw)))),
    h("div", { class: "totaalbalk" }, "Naar de overheid: ", rijen.map((r) => euro(r.door)).join(" + ") + " = ", vet(euro(door))));
}

/* De tabel van de bedrijfskolom: elke schakel is een kolom, met de consument als laatste. */
const KETENRIJEN = [["vExcl", "verkoop", "Verkoop\u00adprijs", "excl. btw", "g"], ["vBtw", "verkoop", "Btw op verkoop", "", "r"], ["vIncl", "verkoop", "Totale verkoop\u00adprijs", "incl. btw", "b"],
  ["aExcl", "aankoop", "Aankoop\u00adprijs", "excl. btw", "g"], ["aBtw", "aankoop", "Btw op aankoop", "", "r"], ["aIncl", "aankoop", "Totale aankoop\u00adprijs", "incl. btw", "b"],
  ["waarde", "resultaat", "Toege\u00advoegde waarde", "", "g"], ["door", "resultaat", "Btw naar overheid", "", "r"]];
/* Elke schakel, dan de consument, dan het totaal. aTarief = het tarief van wie aan deze schakel verkoopt. */
function ketenKolommen(schakels) {
  const { rijen, laatste: l, waarde, door } = Reken.keten(schakels);
  return [...rijen.map((r, i) => ({ ...r, aTarief: rijen[i - 1]?.tarief })), { naam: "Jij", jij: true, aExcl: l.vExcl, aBtw: l.vBtw, aIncl: l.vIncl, aTarief: l.tarief }, { naam: "Totaal", totaal: true, waarde, door }];
}
/* delen = welke rijen er al staan. cel(k, i) mag een invulveld teruggeven, of "" voor een leeg vak. Het totaal komt er samen met de onderste twee rijen bij.
   Het tarief staat bij elk btw-bedrag: bij aankoop en verkoop kan het verschillen. */
function ketenTabel(titel, schakels, { delen = ["verkoop", "aankoop", "resultaat"], cel = () => null } = {}) {
  const kol = ketenKolommen(schakels).filter((s) => !s.totaal || delen.includes("resultaat"));
  const el = h("div", { class: "tabel", tabindex: "0", role: "region", "aria-label": "Tabel " + titel }, h("table", { class: "bedragen keten" + (kol.length > 4 ? " metTotaal" : "") },
    h("thead", {}, h("tr", {}, h("td"), kol.map((s) => h("th", { scope: "col" }, s.naam, s.jij && h("small", {}, "= consu\u00adment"))))),
    h("tbody", {}, KETENRIJEN.filter((r) => delen.includes(r[1])).map(([k, deel, naam, klein, klas], n, alle) => h("tr", { class: n && alle[n - 1][1] !== deel ? "nieuwdeel" : "" },
      h("th", { scope: "row" }, naam, klein && h("small", {}, klein)),
      kol.map((s, i) => { const c = s[k] === undefined ? "−" : cel(k, i), pct = s[k] === undefined ? null : { vBtw: s.tarief, aBtw: s.aTarief }[k]; return h("td", { class: klas, "data-kol": i }, pct && h("span", { class: "pct" }, pct + "%"), c == null ? euro(s[k]) : c); }))))));
  el.addEventListener("keydown", (e) => tabOmlaag(el, e));
  return el;
}
/* Tab gaat in deze tabel eerst naar beneden in de kolom, daarna naar de volgende kolom. */
function tabOmlaag(el, e) {
  if (e.key !== "Tab" || !e.target.matches("td input")) return;
  const dom = [...el.querySelectorAll("td input:not(:disabled)")], kolom = (x) => Number(x.closest("td").dataset.kol), rij = [...dom].sort((a, b) => kolom(a) - kolom(b));
  const naar = rij[rij.indexOf(e.target) + (e.shiftKey ? -1 : 1)];
  if (naar) { e.preventDefault(); naar.focus(); naar.select(); } else (e.shiftKey ? dom[0] : dom.at(-1)).focus();
}

/* De kassa als tabel: elke gebeurtenis is een rij. */
const metTeken = (cent) => (cent > 0 ? "+\u00a0" : "") + euro(cent);
const KASSAKOLOMMEN = [["excl", "Bedrag excl. btw", "g"], ["btw", "Btw-bedrag", "r"], ["incl", "Bedrag incl. btw", "b"], ["saldo", "Nieuw saldo", ""]];
function kassaRijen(start, r, koop, verkoop) {
  const [a, b, c, d] = Reken.kassa(start, r).map((m) => m.samen);
  return [{ naam: "1. Start\u00adbedrag", saldo: a }, { naam: "2. " + koop, excl: -r.aExcl, btw: -r.aBtw, incl: -r.aIncl, saldo: b },
    { naam: "3. " + verkoop, excl: r.vExcl, btw: r.vBtw, incl: r.vIncl, saldo: c }, { naam: "4. Btw naar overheid", btw: -r.door, saldo: d }];
}
/* cel(k, i) mag een invulveld teruggeven. Het plus- of minteken staat er dan al voor. */
function kassaTabel(rijen, cel = () => null) {
  return h("div", { class: "tabel", tabindex: "0", role: "region", "aria-label": "Tabel van de kassa" }, h("table", { class: "bedragen keten kassatabel" },
    h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Gebeur\u00adtenis"), KASSAKOLOMMEN.map(([, naam]) => h("th", { scope: "col" }, naam)))),
    h("tbody", {}, rijen.map((rij, i) => h("tr", {}, h("th", { scope: "row" }, rij.naam), KASSAKOLOMMEN.map(([k, , klas]) => {
      if (rij[k] === undefined) return h("td", { class: klas });
      const veld = cel(k, i);
      return h("td", { class: klas }, veld ? h("span", { class: "metteken" }, k !== "saldo" && h("span", {}, rij[k] < 0 ? "−" : "+"), veld) : k === "saldo" ? vet(euro(rij[k])) : metTeken(rij[k]));
    }))))));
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
