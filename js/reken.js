/* Rekenkern. Alle bedragen zijn gehele eurocenten. Werkt in de browser en in Node (tests). */
(function (wortel, maak) {
  const m = maak();
  if (typeof module === "object" && module.exports) module.exports = m;
  else wortel.Reken = m;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const NBSP = "\u00a0";
  const rond = (x) => Math.sign(x) * Math.round(Number(Math.abs(x).toFixed(6)));

  const btw = (excl, tarief) => rond((excl * tarief) / 100);
  const incl = (excl, tarief) => excl + btw(excl, tarief);
  const excl = (inclusief, tarief) => rond((inclusief * 100) / (100 + tarief));

  /* 2120 -> "€ 21,20", 2000 -> "€ 20", -420 -> "− € 4,20" */
  function euro(cent, altijdCenten) {
    const a = Math.abs(cent);
    const heel = String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+$)/g, ".");
    const rest = a % 100;
    const staart = rest || altijdCenten ? "," + String(rest).padStart(2, "0") : "";
    return (cent < 0 ? "−" + NBSP : "") + "€" + NBSP + heel + staart;
  }

  /* 106 -> "1,06" (voor factoren) */
  const getal = (honderdsten) => {
    const s = (Math.abs(honderdsten) / 100).toFixed(2).replace(/\.?0+$/, "").replace(".", ",");
    return (honderdsten < 0 ? "−" : "") + s;
  };

  /* Leest één getal: komma of punt als decimaalteken. Een punt gevolgd door precies drie cijfers is een duizendtal. Geeft null als het geen getal is. */
  function leesGetal(s) {
    const komma = s.lastIndexOf(","), punt = s.lastIndexOf(".");
    if (komma >= 0 && punt >= 0) {
      s = komma > punt ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    } else if (komma >= 0) {
      s = s.replace(",", ".");
    } else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, "");
    }
    return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s) ? parseFloat(s) : null;
  }
  /* Leest wat een leerling typt. Geeft honderdsten terug, of null als het geen getal is. */
  function leesBedrag(tekst) {
    const g = leesGetal(String(tekst == null ? "" : tekst).toLowerCase()
      .replace(/[−–—]/g, "-").replace(/euro|eur|€|%|\s/g, ""));
    if (g === null) return null;
    const n = g * 100;
    return Math.abs(n) > 1e11 ? null : rond(n) + 0;
  }

  /* Som de vier tarieven op: volgorde en schrijfwijze maken niet uit. */
  function zijnVierTarieven(tekst) {
    const g = (String(tekst).match(/\d+/g) || []).map(Number); // een komma staat hier altijd tussen twee tarieven: "0,6,12,21"
    return g.length === 4 && [0, 6, 12, 21].every((t) => g.includes(t));
  }

  /* Typische fouten (deel 7e). Geeft de vraag voor de leerling, of null als de fout niet herkend is. */
  const fouten = {
    waarde: (w, { verkoop, aankoop, was }) =>
      w === verkoop + aankoop ? "Je telde de prijzen op. Zoek je het totaal, of wat er extra bijkwam?"
      : w === verkoop ? `Dat betaalt de consument. Welk deel daarvan ${was} al waard?` : null,

    totaal: (w, { prijs, tarief, wat }) =>
      w === prijs + tarief * 100 ? `Je telde ${tarief} euro op. Maar ${tarief}% is ${tarief} euro per 100 euro. Is ${wat || "de prijs"} meer of minder dan ${euro(10000)}?`
      : w === btw(prijs, tarief) ? "Je hebt de btw juist. Hoeveel is het bedrag incl. btw?"
      : w === prijs - btw(prijs, tarief) ? "Komt de btw boven op de prijs, of gaat ze eraf?" : null,

    btwbedrag: (w, { tarief }) =>
      w === tarief * 100 ? `${tarief}% is het tarief. Hoeveel euro is dat hier?` : null,

    terug: (w, { totaal, tarief }) =>
      w === totaal - btw(totaal, tarief) ? "Op welk bedrag is de btw berekend: het bedrag excl. btw of het bedrag incl. btw?"
      : w === totaal - excl(totaal, tarief) ? "Dat is de btw. Welk bedrag blijft er over als je die weghaalt?"
      : w === totaal + btw(totaal, tarief) ? `Moet het bedrag excl. btw hoger of lager zijn dan ${euro(totaal)}?` : null,

    /* Bedrag of btw zoeken op een factuur waar enkel het totaal op staat. */
    factuurexcl: (w, { totaal, tarief }) =>
      w === totaal - btw(totaal, tarief) ? "Op welk bedrag is de btw berekend: het bedrag excl. btw of het bedrag incl. btw?"
      : w === totaal - excl(totaal, tarief) ? "Dat is de btw. Welk bedrag blijft er over als je die weghaalt?"
      : w === totaal + btw(totaal, tarief) ? "Moet het bedrag excl. btw hoger of lager zijn dan het bedrag incl. btw (bij Te betalen)?" : null,

    factuurbtw: (w, { totaal, tarief }) =>
      w === btw(totaal, tarief) ? "Op welk bedrag is de btw berekend: het bedrag excl. btw of het bedrag incl. btw?" : fouten.btwbedrag(w, { tarief }),

    /* Tarief en prijs samen, bij de stapcheck van stap 2. */
    tariefprijs: (t, w, { prijs, tarief, staat, is }) =>
      t !== tarief ? (w === incl(prijs, t) ? `Je rekende juist, maar met een ander tarief. Waar ${staat} in de tariefwijzer?` : null)
      : w === prijs + tarief * 100 ? `Je telde ${tarief} euro op. Maar ${tarief}% is ${tarief} euro per 100 euro. ${is} meer of minder dan ${euro(10000)}?`
      : fouten.totaal(w, { prijs, tarief }),

    terugbtw: (w, { totaal, tarief }) =>
      w === btw(totaal, tarief) ? "Op welk bedrag is de btw berekend: het bedrag excl. btw of het bedrag incl. btw?" : null,

    doorstorten: (w, { ontvangen, betaald, wie }) =>
      !betaald ? null
      : w === ontvangen ? `Dat ontving ${wie}. Betaalde die zelf ook al btw?`
      : w === ontvangen + betaald ? "Welke btw komt binnen, en welke ging er al uit?" : null,
  };

  /* Rekent een keten van schakels volledig uit. */
  function keten(schakels) {
    let vorige = null;
    const rijen = schakels.map((s) => {
      const r = {
        naam: s.naam, tarief: s.tarief,
        aExcl: vorige ? vorige.vExcl : 0, aBtw: vorige ? vorige.vBtw : 0, aIncl: vorige ? vorige.vIncl : 0,
        vExcl: s.verkoop, vBtw: btw(s.verkoop, s.tarief), vIncl: incl(s.verkoop, s.tarief),
      };
      r.waarde = r.vExcl - r.aExcl;
      r.door = r.vBtw - r.aBtw;
      vorige = r;
      return r;
    });
    const som = (k) => rijen.reduce((t, r) => t + r[k], 0);
    return { rijen, waarde: som("waarde"), door: som("door"), laatste: vorige };
  }

  /* De test van stap 4: drie lege bedragen en één fout bedrag in de zes betalingen. versie 0 = A, 1 = B, 2 = C. De fout staat in elke versie bij een andere betaling.
     In A is het foute bedrag de btw van betaling 5. Daarom staat die btw er, en ontbreken daar het totaal en de btw van betaling 3: anders verklapt de fout een leeg bedrag. */
  function testketen(schakels, versie) {
    const { rijen: [een, twee, drie] } = keten(schakels), inB = versie === 1, inA = versie === 0;
    return {
      leeg: [...(inA ? [{ k: "l2", betaling: 3, soort: "btw", bedrag: twee.vBtw }, { k: "l1", betaling: 5, soort: "incl", bedrag: drie.vIncl }] : [{ k: "l1", betaling: 3, soort: "incl", bedrag: twee.vIncl }, { k: "l2", betaling: 5, soort: "btw", bedrag: drie.vBtw }]), inB ? { k: "l3", betaling: 6, soort: "door", bedrag: drie.door } : { k: "l3", betaling: 4, soort: "door", bedrag: twee.door }],
      fout: [{ betaling: 6, staat: drie.vBtw, juist: drie.door }, { betaling: 4, staat: twee.vBtw, juist: twee.door }, { betaling: 2, staat: 0, juist: een.door }][versie],
    };
  }

  /* Rekenmachine: + − × ÷ en haakjes, zonder eval. Leest elk getal zoals leesBedrag. Geeft een getal of null. */
  function bereken(tekst) {
    const t = String(tekst).replace(/\s|€/g, "").replace(/[×x]/g, "*").replace(/[÷:]/g, "/").replace(/−/g, "-");
    let i = 0;
    const factor = () => {
      if (t[i] === "-") { i++; return -factor(); }
      if (t[i] === "(") { i++; const v = som(); if (t[i++] !== ")") throw 0; return procent(v); }
      const m = /^[\d.,]+/.exec(t.slice(i)), g = m && leesGetal(m[0]);
      if (g === null) throw 0;
      i += m[0].length;
      return procent(g);
    };
    const procent = (v) => { while (t[i] === "%") { i++; v /= 100; } return v; };
    const maal = () => { let v = factor(); while (t[i] === "*" || t[i] === "/") { const op = t[i++], w = factor(); v = op === "*" ? v * w : v / w; } return v; };
    const som = () => { let v = maal(); while (t[i] === "+" || t[i] === "-") { const op = t[i++], w = maal(); v = op === "+" ? v + w : v - w; } return v; };
    try { const v = som(); return i === t.length && Number.isFinite(v) ? Number(v.toPrecision(12)) : null; } catch { return null; }
  }

  /* Kijkt een vrij getypte berekening na die op nul moet uitkomen, bv. "24 − 9 − 15 = 0" of "24 − 9 = 15, 15 − 15 = 0".
     Juist als elke gelijkheid klopt, elk bedrag erin staat en de uitkomst 0 er staat. Woorden tellen niet mee.
     "24 − 9 = 15 − 15 = 0" mag ook: wie zo verder rekent, begint met de vorige uitkomst. */
  function bewijstNul(tekst, bedragen) {
    const t = String(tekst ?? "").toLowerCase().replace(/[−–—]/g, "-").replace(/[a-zà-ÿ]+(?:-[a-zà-ÿ]+)*/g, " ").replace(/[^\d.,+\-=()\s]/g, " ");
    const delen = t.match(/\d+(?:[.,]\d+)*|[-+=()]|\n/g) || [], sommen = [[]];
    for (const d of delen) {
      const nu = sommen.at(-1), vorig = nu.at(-1);
      if (d === "\n") continue;
      if (/^\d/.test(d) && vorig && /^[\d)]/.test(vorig)) sommen.push([d]); else nu.push(d);
    }
    const getallen = delen.filter((d) => /^\d/.test(d)).map(leesBedrag);
    if (!bedragen.every((b) => getallen.includes(b)) || !getallen.includes(0)) return false;
    let gerekend = false;
    for (const som of sommen) {
      const kanten = som.join(" ").split("=").map((k) => k.trim()).filter(Boolean);
      let vorige = null;
      for (const k of kanten) {
        const w = bereken(k); if (w === null) return false;
        const cent = rond(w * 100) + 0, eerste = leesBedrag((/\d[\d.,]*/.exec(k) || [""])[0]);
        if (vorige !== null && cent !== vorige && eerste !== vorige) return false;
        if (/\d.*[-+]/.test(k) && kanten.length > 1) gerekend = true;
        vorige = cent;
      }
    }
    return gerekend;
  }

  return { btw, incl, excl, euro, getal, leesBedrag, zijnVierTarieven, fouten, keten, testketen, bereken, bewijstNul };
});
