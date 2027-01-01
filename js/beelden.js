/* Schema's en tabellen in HTML, zodat de bedragen kunnen wisselen. */
"use strict";
const vet = (x) => h("strong", {}, x);

/* Rij 1: tekst, en daaronder altijd op een eigen regel het procent. Rij 2: dezelfde blokken met de berekening. */
function strook(prijs, tarief) {
  const b = Reken.btw(prijs, tarief), t = prijs + b, e = (c) => vet(euro(c));
  const rij = (g, r, m) => h("div", { class: "strook" }, h("div", { class: "vak g" }, g), h("div", { class: "is" }, "+"), h("div", { class: "vak r" }, r), h("div", { class: "is" }, "="), h("div", { class: "vak" }, m));
  const deel = (naam, procent) => [h("strong", {}, naam + " ="), " ", h("strong", {}, procent + "%")];
  return h("figure", { class: "percenten" }, rij(deel("Bedrag excl. btw", 100), deel("Btw-bedrag", tarief), deel("Bedrag incl. btw", 100 + tarief)),
    rij(e(prijs), [`${euro(prijs)} * ${Reken.getal(tarief)} = `, e(b)], [`${euro(prijs)} + ${euro(b)} = `, e(t)]));
}
/* De prijs in drie blokken, in de vaste kleuren. maatstaf = een klein label bij het blok zonder btw. */
const blokken = (excl, btw, maatstaf) => h("figure", {}, h("div", { class: "strook blokken" }, h("div", { class: "vak g" }, h("span", {}, "Bedrag excl. btw"), vet(euro(excl)), maatstaf && h("small", {}, rijk("[[maatstaf van heffing]]"))), h("div", { class: "is" }, "+"), h("div", { class: "vak r" }, h("span", {}, "Btw-bedrag"), vet(euro(btw))), h("div", { class: "is" }, "="), h("div", { class: "vak" }, h("span", {}, "Bedrag incl. btw"), vet(euro(excl + btw)))));
/* Vul een bedrag in en zie per tarief het btw-bedrag en het bedrag incl. btw. */
function tariefVergelijker() {
  const id = "vergelijk" + Math.random().toString(36).slice(2), rijen = h("tbody", { "aria-live": "polite" });
  const teken = () => { const c = Reken.leesBedrag(inp.value), ok = c !== null && c >= 0; leeg(rijen, [0, 6, 12, 21].map((t) => { const b = ok && Reken.btw(c, t);
    return h("tr", {}, h("th", { scope: "row" }, t + "%"), h("td", { class: "g" }, ok ? euro(c) : "…"), h("td", { class: "r" }, ok ? euro(b) : "…"), h("td", { class: "b" }, ok ? vet(euro(c + b)) : "…")); })); };
  const inp = h("input", { id, type: "text", class: "getal", inputmode: "decimal", autocomplete: "off", value: "100", oninput: () => teken() }); teken();
  return h("div", { "data-mag": "" }, h("div", { class: "veld vergelijkveld" }, h("label", { for: id }, "Kies zelf een bedrag excl. btw:"), h("span", { class: "met" }, h("span", { "aria-hidden": "true" }, "€"), inp)),
    h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, ["Btw-tarief", "Bedrag excl. btw", "Btw-bedrag", "Jij betaalt"].map((x) => h("th", { scope: "col" }, x)))), rijen)));
}
/* Het geld in twee vakken: van de onderneming, en btw voor de overheid. */
const tweeVakken = (wie, eigen, btw, noot) => h("div", { class: "tweevak" },
  h("div", { class: "vak g" }, h("span", {}, `Van ${wie}`), h("strong", { class: "groot" }, eigen)),
  h("div", { class: "vak r" }, h("span", {}, "Btw: voor de overheid"), h("strong", { class: "groot" }, btw), noot && h("small", {}, noot)));
/* De zes betalingen van een bedrijfskolom: elke verkoop, en daarna de btw naar de overheid. */
const betalingen = (schakels) => Reken.keten(schakels).rijen.flatMap((r, i) => [{ van: i + 1, naar: i, bedrag: r.vIncl, btw: r.vBtw, r }, { van: i, naar: "o", bedrag: r.door, btw: r.door, r }]);
/* Elke schakel met een kassa. n = hoeveel betalingen er al gebeurd zijn. nu = de betaling waar de leerling mee bezig is. vers = net juist: enkel dan beweegt het bedrag.
   Onder de streep staat enkel de btw: + komt binnen, − gaat buiten. De btw naar de overheid is rood.
   Alles staat er ook zonder beweging: op pc's waar Windows animaties uitzet, ziet de leerling dezelfde pijl en dezelfde bedragen. */
function kassaBord(schakels, n, nu = null, vers = false) {
  const alle = betalingen(schakels), wie = [...schakels.map((s) => s.naam), "Jij"], start = 20000, b = nu === null ? null : alle[nu], af = nu !== null && n > nu;
  const vak = (naam, i) => {
    const mee = alle.slice(0, n).map((x, k) => ({ ...x, k })).filter((x) => x.van === i || x.naar === i), saldo = mee.reduce((t, x) => t + (x.naar === i ? x.bedrag : -x.bedrag), start), bezig = b && (b.van === i || b.naar === i);
    const regels = [...mee.map((x) => [x, euro(x.btw), x.k === nu]), ...(bezig && !af ? [[b, "€ ...", true]] : [])];
    return h("div", { class: "kassa" + (bezig ? " nu" : "") }, tekening(i === schakels.length ? "portemonnee" : "kassa"), h("strong", {}, naam), h("span", { class: "saldo" + (bezig && af ? " anders" : "") }, euro(saldo)),
      h("ul", {}, regels.map(([x, bedrag, laatste], j) => h("li", { class: (laatste ? "laatste" : "") + (x.naar === "o" ? " overheid" : "") }, h("span", {}, j ? "" : "btw "), h("b", {}, (x.naar === i ? "+ " : "− ") + bedrag)))));
  };
  const pijl = b && h("div", { class: "geldpijl " + (b.naar === "o" ? "neer" : "links") + (vers ? " vers" : ""), style: `grid-column:${b.naar === "o" ? b.van + 1 : `${b.naar + 1} / span 2`}` }, h("span", {}, af ? euro(b.bedrag) : "€ …"));
  const gestort = alle.slice(0, n).filter((x) => x.naar === "o"), som = gestort.reduce((t, x) => t + x.bedrag, 0);
  return h("div", { class: "kassabord" }, b?.naar !== "o" && pijl, wie.map(vak), b?.naar === "o" && pijl,
    h("div", { class: "staat" + (b?.naar === "o" ? " nu" : "") }, tekening("overheid"), h("strong", {}, "De overheid"), h("span", {}, gestort.length > 1 && gestort.map((x) => euro(x.bedrag)).join(" + ") + " = ", h("b", { class: b?.naar === "o" && af ? "anders" : "" }, euro(som)))));
}
/* Hoe product, geld en btw bewegen in een bedrijfskolom. Zonder bedragen. Op een gsm staan de vakjes onder elkaar. */
function kolomSchema() {
  const vakken = ["Eerste onderneming", "Volgende onderneming", "Winkel", "Consument"], pijl = (soort, tekst) => h("div", { class: "kpijl " + soort }, h("span", {}, tekst));
  return h("figure", { class: "kolomschema", role: "img", "aria-label": "Schema met vier vakjes na elkaar: eerste onderneming, volgende onderneming, winkel en consument. Het product gaat telkens naar het volgende vakje, tot bij de consument. Het geld, met btw, gaat telkens terug naar het vorige vakje. Vanuit de drie ondernemingen gaat er btw naar de overheid. Vanuit de consument gaat er geen pijl naar de overheid." },
    vakken.map((naam, i) => [h("div", { class: "kvak", style: `--i:${i}` }, tekening(i === 3 ? "portemonnee" : "kassa"), h("strong", {}, naam)),
      i < 3 && h("div", { class: "ktussen", style: `--i:${i}` }, pijl("product", "product"), pijl("geld", "geld, met btw")), i < 3 && h("div", { class: "kneer", style: `--i:${i}` }, pijl("btw", "btw"))]),
    h("div", { class: "kstaat" }, tekening("overheid"), h("strong", {}, "De overheid")));
}
const hoofd = (t) => t[0].toUpperCase() + t.slice(1);
/* Berekeningen onder elkaar: [naam, berekening] */
const formule = (rijen) => h("table", { class: "formule" }, h("tbody", {}, rijen.map(([naam, som]) => h("tr", {}, h("th", { scope: "row" }, naam), h("td", {}, rijk(som))))));

const BEGRIP = { excl: "Bedrag excl. btw", maatstaf: "Maatstaf van heffing", btw: "Btw-bedrag", incl: "Bedrag incl. btw" };
const FACTUURPLEK = { excl: "Bedrag", btw: "Btw", incl: "Te betalen" };
/* Een berekening, altijd in dezelfde vorm: elke tussenstap op een eigen rij. regels = "Btw-bedrag = € 200 * 0,06 = € 12".
   vakken[i] is een invulveld dat in de plaats komt van wat rechts staat. hulp[i] is het stuk van de berekening dat er al staat. */
function schema(regels, vakken = [], hulp = []) {
  return h("div", { class: "schema" }, regels.map((r, i) => {
    const [, links, teken, rechts] = /^(.+?)( =|:) (.*)$/.exec(r);
    return h("div", {}, h("span", { class: "links" }, links + teken), " ", vakken[i] ? [hulp[i] && h("span", {}, rijk(hulp[i])), " ", vakken[i]] : h("span", {}, rijk(rechts)));
  }));
}

/* Bedrijven en nummers zijn verzonnen: de controlecijfers van de btw-nummers kloppen met opzet niet (test/test.js kijkt dat na). */
const partij = (rol, naam) => { const x = Inhoud.partijen[naam]; return h("div", {}, h("small", {}, rol), vet(x ? x[0] : naam), x && [h("span", {}, naam), h("span", {}, x[1])]); };
/* cel(k): inhoud van het bedrag. naast(k): wat er naast de rij staat. k = excl, btw of incl.
   kleur: enkel met uitleg of na het nakijken, want de kleur verklapt welk begrip erbij hoort. */
function factuur(f, { cel, naast, kleur, doorstreept } = {}) {
  const bedrag = { excl: f.excl, btw: f.fouteBtw ?? Reken.btw(f.excl, f.tarief), incl: f.foutTotaal ?? Reken.incl(f.excl, f.tarief) };
  const rij = (k, klas, label) => h("div", { class: "rij" },
    h("div", { class: "vak " + (kleur ? klas : "w") }, h("span", {}, label), cel?.(k) || h(doorstreept?.(k) ? "s" : "strong", {}, euro(bedrag[k], true))),
    naast && h("div", { class: "naast" }, naast(k)));
  return h("div", { class: "factuur" },
    h("div", { class: "hoofd" }, h("div", {}, vet("FACTUUR"), f.nr && [h("span", {}, "Nr. " + f.nr), h("span", {}, "Datum: " + f.datum)])),
    f.verkoper && h("div", { class: "partijen" }, partij("Verkoper", f.verkoper), partij("Koper", f.koper)),
    f.lijn && h("div", { class: "lijn" }, h("span", {}, f.lijn), !cel?.("excl") && h("span", {}, euro(f.excl, true))),
    rij("excl", "g", "Bedrag"), rij("btw", "r", `Btw ${f.tarief}%`), rij("incl", "", "Te betalen"));
}
function factuurMetUitleg(f) {
  const el = factuur(f, { kleur: true, naast: (k) => ({ excl: ["← bedrag excl. btw", h("br"), "= maatstaf van heffing"], btw: "← btw-bedrag", incl: "← bedrag incl. btw" })[k] }), b = Reken.btw(f.excl, f.tarief);
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", `Factuur van een ${f.verkoper.toLowerCase()} aan een ${f.koper.toLowerCase()}. Bedrag ${euro(f.excl)}: dat is het bedrag excl. btw en ook de maatstaf van heffing. Btw ${f.tarief}%, ${euro(b)}: dat is het btw-bedrag. Te betalen ${euro(f.excl + b)}: dat is het bedrag incl. btw.`);
  return el;
}
const vlek = () => h("span", { class: "vlek" }, h("span", { class: "vh" }, "onleesbaar"));
/* Een factuur met twee tarieven: per lijn een eigen btw-bedrag. e = de invulvelden. */
const factuurTwee = (f, e) => h("div", { class: "factuur" }, h("div", { class: "hoofd" }, h("div", {}, vet("FACTUUR"), h("span", {}, "Nr. " + f.nr), h("span", {}, "Datum: " + f.datum))), h("div", { class: "partijen" }, partij("Verkoper", f.verkoper), partij("Koper", f.koper)),
  f.lijnen.map(([naam, excl, t]) => [h("div", { class: "rij" }, h("div", { class: "vak w" }, h("span", {}, `Bedrag: ${naam.toLowerCase()}`), vet(euro(excl, true)))), h("div", { class: "rij" }, h("div", { class: "vak w" }, h("span", {}, `Btw ${t}%`), e["b" + t]))]),
  h("div", { class: "rij" }, h("div", { class: "vak w" }, h("span", {}, "Te betalen"), e.t)));

/* Het voorbeeldticket van stap 2b. Op een kasticket staan de prijzen per product met btw. */
function voorbeeldTicket(t) {
  const b = Reken.btw(t.excl, t.tarief), rij = ([naam, cent], klas) => h("div", { class: "ticketrij" + (klas || "") }, h("span", {}, naam), h("span", {}, euro(cent, true)));
  const onder = [["Bedrag excl. btw", t.excl], [`Btw ${t.tarief}%`, b]], totaal = ["Bedrag incl. btw", t.excl + b];
  return h("div", { class: "kasticket", role: "img", "aria-label": `Kasticket van ${t.naam}, ${t.datum.toLowerCase()}. ${[...t.producten, totaal, ...onder].map(([naam, cent]) => `${naam}: ${euro(cent, true)}`).join(". ")}.` },
    h("strong", {}, t.naam), h("p", {}, t.datum), t.producten.map((x) => rij(x)), rij(totaal, " totaal"), onder.map((x) => rij(x)));
}

function tariefTabel() {
  return h("div", { class: "tabel tarieven" }, h("table", {}, h("thead", {}, h("tr", {}, ["Tarief", "Voor", "Voorbeelden"].map((t) => h("th", {}, t)))),
    h("tbody", {}, Inhoud.tarieven.map(([t, voor, vb]) => h("tr", {}, h("th", { scope: "row" }, t + "%"), h("td", {}, voor), h("td", {}, vb))))));
}
function wijzerTabel() {
  const w = Instel.nu.tariefwijzer;
  return [h("p", { class: "klein" }, `Stand van zaken: ${w.standVanZaken}.`),
    h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Tarief"), h("th", {}, "Producten en diensten"))),
      h("tbody", {}, ["0", "6", "12", "21"].map((t) => h("tr", {}, h("th", { scope: "row" }, t + "%"), h("td", {}, w.tarieven[t].join(" · ")))))))];
}
const tariefwijzer = (open = false) => h("details", { open }, h("summary", {}, "Open de tariefwijzer"), wijzerTabel());
