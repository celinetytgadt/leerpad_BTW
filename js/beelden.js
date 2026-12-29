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
/* Dezelfde blokken, met een schuiver: verander het tarief en kijk wat er gebeurt. */
function schuifStrook(prijs, tarief) {
  const tarieven = [0, 6, 12, 21], doos = h("div", { "aria-live": "polite" }), uit = h("strong", {}), id = "schuif" + Math.random().toString(36).slice(2);
  const teken = () => { const t = tarieven[inp.value]; uit.textContent = t + "%"; inp.setAttribute("aria-valuetext", t + "%"); const balk = h("div", { class: "verhouding", "aria-hidden": "true" }, h("div", { class: "vak g" }, "100%"), t > 0 && h("div", { class: "vak r", style: `flex-basis:${t}%` }, t + "%")); leeg(doos, balk, strook(prijs, t)); };
  const inp = h("input", { type: "range", id, min: 0, max: 3, step: 1, oninput: () => teken() }); inp.value = tarieven.indexOf(tarief); teken();
  return h("div", { "data-mag": "" }, h("label", { for: id, class: "schuif" }, "Verschuif het tarief: ", uit), inp, doos);
}
/* Het geld in twee vakken: van de onderneming, en btw voor de overheid. */
const tweeVakken = (wie, eigen, btw, noot) => h("div", { class: "tweevak" },
  h("div", { class: "vak g" }, h("span", {}, `Van ${wie}`), h("strong", { class: "groot" }, eigen)),
  h("div", { class: "vak r" }, h("span", {}, "Btw: voor de overheid"), h("strong", { class: "groot" }, btw), noot && h("small", {}, noot)));
/* Eén schakel tegelijk: [naam, "klaar" | "nu" | "straks", inhoud] */
const schakelvakken = (vakken) => h("div", { class: "schakels" }, vakken.map(([naam, stand, inhoud]) => h("div", { class: "schakel " + stand }, h("strong", {}, naam), [inhoud].flat().map((x) => (typeof x === "string" ? h("span", {}, rijk(x)) : x)))));
/* De btw op reis: bij elke klik schuift een btw-bedrag van de ene naar de andere. tot = na hoeveel stappen het stopt. */
function btwReis(schakels, tot = 99) {
  const { rijen } = Reken.keten(schakels), wie = [...schakels.map((s) => s.wie), "jij"], stappen = rijen.flatMap((r, i) => [
    { van: i + 1, naar: i, bedrag: r.vBtw, zin: `${wie[i + 1] === "jij" ? "Jij betaalt" : hoofd(wie[i + 1]) + " betaalt"} ${euro(r.vBtw)} btw aan ${wie[i]}.` },
    { van: i, naar: "o", bedrag: r.door, zin: `${hoofd(wie[i])} stort ${i ? `het verschil door: ${euro(r.vBtw)} − ${euro(r.aBtw)} = ${euro(r.door)}` : euro(r.door) + " door"}.` }]).slice(0, tot);
  const pot = Object.fromEntries([...wie.map((_, i) => [i, 0]), ["o", 0]]), vakken = {}, bedragen = {};
  const vak = (k, naam, klas) => (vakken[k] = h("div", { class: klas }, h("strong", {}, naam), h("span", {}, "btw: ", bedragen[k] = h("b", {}, euro(0)))));
  const zin = h("p", { role: "status" }, "Klik op de knop en volg de btw."), veld = h("div", { class: "reisveld" }); let n = 0;
  const zet = () => { for (const k in pot) bedragen[k].textContent = euro(pot[k]); };
  const knop = h("button", { type: "button", class: "knop tweede", onclick: () => {
    if (n >= stappen.length) { n = 0; for (const k in pot) pot[k] = 0; zet(); zin.textContent = "Klik op de knop en volg de btw."; knop.textContent = "Verstuur de btw"; return; }
    const s = stappen[n++], a = vakken[s.van].getBoundingClientRect(), b = vakken[s.naar].getBoundingClientRect(), v = veld.getBoundingClientRect();
    pot[s.van] -= s.bedrag; pot[s.naar] += s.bedrag; zet(); zin.textContent = `${n} van ${stappen.length}. ${s.zin}`;
    if (n >= stappen.length) knop.textContent = "Begin opnieuw";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const munt = h("span", { class: "munt", "aria-hidden": "true" }, euro(s.bedrag)); veld.append(munt);
    const punt = (r) => `translate(${r.left - v.left + r.width / 2}px, ${r.top - v.top + r.height / 2}px) translate(-50%, -50%)`;
    munt.animate([{ transform: punt(a) }, { transform: punt(b) }], { duration: 1100, easing: "ease-in-out", fill: "forwards" }).finished.then(() => munt.remove(), () => munt.remove());
  } }, "Verstuur de btw");
  veld.append(h("div", { class: "reis" }, wie.map((w, i) => vak(i, w === "jij" ? "Jij" : schakels[i].naam, "vak w"))), vak("o", "De overheid", "vak r overheid"));
  return h("div", { "data-mag": "" }, h("h3", {}, "De btw op reis"), veld, zin, h("div", { class: "knoppen" }, knop));
}
const hoofd = (t) => t[0].toUpperCase() + t.slice(1);
/* Een kasticket uit de supermarkt: per tarief het bedrag en de btw. */
function voorbeeldTicket(regels) {
  const r = Object.entries(regels).map(([t, e]) => [t, e, Reken.btw(e, Number(t))]);
  return h("div", { class: "bon" }, h("strong", {}, "SUPERMARKT"), h("table", {}, h("thead", {}, h("tr", {}, ["Tarief", "Excl. btw", "Btw"].map((x) => h("th", {}, x)))), h("tbody", {}, r.map(([t, e, b]) => h("tr", {}, h("td", {}, t + "%"), h("td", {}, euro(e, true)), h("td", {}, euro(b, true)))))),
    h("p", {}, "Totaal te betalen: ", vet(euro(r.reduce((s, [, e, b]) => s + e + b, 0), true))));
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
const factuurMetBlokken = (f) => [factuurMetUitleg(f), h("p", { class: "klein tussenkop" }, "Dezelfde bedragen in blokken:"), strook(f.excl, f.tarief)];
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
