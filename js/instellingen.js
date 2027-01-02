/* Instellingenpagina voor de leerkracht. Wijzigt enkel het formulier; het bestand gaat zelf naar GitHub. */
"use strict";
(async function () {
  await Instel.laad();
  document.getElementById("versie").textContent = VERSIE;
  const hoofd = document.getElementById("hoofd"), x = structuredClone(Instel.nu), voorbeeld = h("div", { "aria-live": "polite" });
  const veld = (label, waarde, bij, soort = "text", extra) => { const id = "v" + Math.random().toString(36).slice(2); const el = soort === "groot" ? h("textarea", { id, rows: 3, value: waarde, oninput: (e) => bij(e.target.value) }) : h("input", { id, type: soort, value: waarde, oninput: (e) => bij(e.target.value) }); return h("div", { class: "formrij" }, h("label", { for: id }, label), el, extra); };
  const vink = (label, aan, bij) => { const i = h("input", { type: "checkbox", checked: aan, onchange: (e) => bij(e.target.checked) }); return [h("label", { class: "optie", style: "margin-bottom:.9rem" }, i, h("span", {}, label)), i]; };
  const lijsten = {}, woorden = {};
  /* Eén woord per lijn: "woord: uitleg" */
  const leesWoorden = (t) => t.split("\n").map((r) => r.trim()).filter(Boolean).map((r) => { const i = r.indexOf(":"); return i > 0 ? [r.slice(0, i).trim(), r.slice(i + 1).trim()] : [r, ""]; });

  const artikel = (id) => {
    const a = x.artikels[id], melding = h("p", { class: "melding", role: "status" });
    const [vinkje, vakje] = vink("Leerlingen moeten zich aanmelden (Mijn Bibliotheek-profiel)", a.aanmelden, (v) => { a.aanmelden = v; });
    const keur = () => { melding.textContent = !a.link ? "Zonder link ziet de leerling: “Vraag dit " + (a.filmpje ? "filmpje" : "artikel") + " aan je expert.”" : Instel.linkOk(a.link) ? "" : "Een link moet met https:// beginnen."; if (Instel.isKrantenarchief(a.link)) { a.aanmelden = true; vakje.checked = true; } };
    woorden[id] = Object.entries(a.woorden).map(([w, u]) => `${w}: ${u}`).join("\n");
    return h("section", { class: "kaart" }, h("h2", {}, Inhoud.contexten[id].naam),
      veld("Titel", a.titel, (v) => { a.titel = v; }),
      veld("Het nieuws in 3 korte zinnen, één per lijn", a.kort, (v) => { a.kort = v; }, "groot"),
      veld("Link naar het volledige artikel of het filmpje", a.link, (v) => { a.link = v.trim(); keur(); }, "url", [melding, maakKnop("knop tweede", () => { keur(); if (Instel.linkOk(a.link)) window.open(a.link, "_blank", "noopener"); }, "Test link")]), vinkje, vink("De link gaat naar een filmpje, niet naar een artikel", a.filmpje, (v) => { a.filmpje = v; keur(); })[0],
      veld("Luistertip bij het artikel (mag leeg blijven)", a.luistertip, (v) => { a.luistertip = v; }),
      veld("Extra zin bij het artikel (mag leeg blijven)", a.extraZin, (v) => { a.extraZin = v; }, "groot"),
      veld("Moeilijke woorden, één per lijn (woord: uitleg)", woorden[id], (v) => { woorden[id] = v; }, "groot"),
      veld("Zin bij de start van de oefeningen in stap 2b (“We rekenen met …”)", a.label, (v) => { a.label = v; }, "groot"), veld("Wat is er van het plan geworden? (stap 6)", a.afloop, (v) => { a.afloop = v; }, "groot"));
  };
  const lees = () => {
    const uit = structuredClone(x);
    for (const t of Object.keys(lijsten)) uit.tariefwijzer.tarieven[t] = lijsten[t].split("\n").map((r) => r.trim()).filter(Boolean);
    for (const id of Object.keys(woorden)) uit.artikels[id].woorden = Object.fromEntries(leesWoorden(woorden[id]));
    return uit;
  };
  const problemen = (u) => [...Object.entries(u.artikels).filter(([, a]) => a.link && !Instel.linkOk(a.link)).map(([id]) => `${Inhoud.contexten[id].naam}: de link moet met https:// beginnen.`),
    ...Object.entries(u.artikels).flatMap(([id, a]) => [...Object.entries(a.woorden).map(([w, t]) => !t && `bij het moeilijke woord “${w}” ontbreekt de uitleg. Schrijf: woord: uitleg.`)].filter(Boolean).map((t) => `${Inhoud.contexten[id].naam}: ${t}`)),
    ...Instel.controleerWijzer(u)];
  const toonProblemen = (u) => { const l = problemen(u); return l.length ? h("div", { class: "feedback" }, h("div", {}, icoon("info"), "Kijk dit na"), h("ul", {}, l.map((t) => h("li", {}, t)))) : ""; };
  const toonVoorbeeld = () => { const u = lees(); leeg(voorbeeld, toonProblemen(u), h("h2", { style: "margin-top:1rem" }, "Zo ziet de leerling het"), Object.entries(u.artikels).map(([id, a]) => h("section", {}, nieuwskaart(id, a), a.label && h("p", {}, h("strong", {}, "Label: "), a.label), h("p", {}, h("strong", {}, "Stap 6: "), a.afloop)))); voorbeeld.scrollIntoView(); };
  const bewaar = () => { const u = lees(); leeg(voorbeeld, toonProblemen(u) || h("p", { class: "melding" }, "Het bestand instellingen.json staat in je map Downloads.")); download("instellingen.json", JSON.stringify(u, null, 2) + "\n"); };

  /* ---------- Het werk van een leerling bekijken ---------- */
  /* Leest enkel het gekozen bestand. Er wordt niets bewaard, dus het werk in deze browser verandert niet. */
  const ZEKER = { zeker: "zeker", twijfel: "twijfel", gok: "gok" };
  const CHECKVRAAG = { som: "de berekening", tarieven: "de vier tarieven", prijs: "het tarief en de prijs", indirect: "de indirecte belasting", bedragen: "de bedragen op de factuur", begrippen: "de begrippen op de factuur", fout: "de foute factuur", vul: "de ontbrekende bedragen", betaling: "de foute betaling", echt: "wie de btw draagt" };
  const werkVan = (s) => {
    const thuis = (id) => { const x = id.split(".")[0]; return { gok: "start", tb1: "terugblik1", fr2: "fris2", slot: "quiz", stap4a: "stap4", stap4b: "stap4" }[x] || (x.startsWith("nieuws") ? "start" : x); };
    const rij = (o) => {
      const van = (deel) => Object.entries(s[deel]).filter(([id]) => thuis(id) === o.id), start = s.toets["start." + o.id], check = s.check[o.id], stukken = [];
      const pogingen = van("oef").filter(([, x]) => x.n).map(([id, x]) => [x.q || id, x.n + (s.eerder[id] || 0), x.s === "juist" ? "juist" : x.s === "getoond" ? "oplossing bekeken" : "nog bezig", x.t]);
      for (const [id, n] of van("eerder")) if (!s.oef[id]?.n) pogingen.push(["Oefening van een eerdere beurt", n, "opnieuw te maken", ""]);
      for (const [id, x] of van("toets")) if (!id.startsWith("start.") && x.uit) pogingen.push([x.q || id, x.n || 1, x.uit === "open" ? `zelf nagekeken: ${{ juist: "juist", bijna: "bijna", niet: "nog niet" }[x.zelf] || "nog niet"}` : x.uit === "juist" ? "juist" : "nog niet juist", x.t]);
      if (s.route[o.id]) stukken.push(h("p", {}, h("strong", {}, "Route: "), Inhoud.routes[s.route[o.id]].naam));
      if (start?.uit) stukken.push(h("p", {}, h("strong", {}, "Startvraag: "), `${start.uit === "juist" ? "juist" : "nog niet juist"}, zekerheid: ${ZEKER[start.zeker] || "niet ingevuld"}`));
      if (check?.hist.length) stukken.push(h("p", {}, h("strong", {}, "Stapcheck: ")), h("ul", {}, check.hist.map((r) => h("li", {}, `Versie ${"ABC"[r.versie]}${r.snel ? " (snelle test)" : ""}: ${r.fout.length ? "nog niet juist" : "juist"}`, r.fout.length > 0 && r.fout.length + r.goed.length > 1 && ` bij ${r.fout.map((k) => CHECKVRAAG[k] || k).join(", ")}`))));
      if (pogingen.length) stukken.push(h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, ["Oefening", "Pogingen", "Resultaat", "Laatste antwoord"].map((t) => h("th", { scope: "col" }, t)))), h("tbody", {}, pogingen.map((r) => h("tr", {}, r.map((c) => h("td", {}, String(c ?? "")))))))));
      const open = van("antw").filter(([, a]) => !a.stil && a.v.trim());
      if (open.length) stukken.push(h("h3", {}, "Antwoorden"), open.map(([, a]) => h("div", { class: "leerlingantwoord" }, h("strong", {}, a.q || ""), h("div", {}, a.t || a.v))));
      if (!stukken.length && !s.klaar[o.id]) return null;
      return h("section", { class: "kaart" }, h("h2", {}, (o.nr ? `Stap ${o.nr}: ` : "") + o.titel), h("p", {}, h("strong", {}, s.klaar[o.id] ? "Klaar" : "Bezig"), Object.values(s.nog).includes(o.id) && [" · ", h("em", { class: "herhalen" }, "nog te herhalen")]), stukken);
    };
    /* Werk van voor 2.5.0 heeft geen tijden. */
    const gemeten = Inhoud.pad.filter((o) => s.tijd[o.id]), som = (f) => gemeten.reduce((t, o) => t + f(o), 0);
    const tijden = h("section", { class: "kaart" }, h("h2", {}, "Tijd per deel"), gemeten.length ? [p("Dit is een schatting. Gebeurt er langer dan 5 minuten niets, dan telt die pauze niet mee. Later terugkeren naar een deel telt wel mee."),
      h("div", { class: "tabel" }, h("table", {}, h("thead", {}, h("tr", {}, ["Deel", "Tijd", "Richttijd"].map((t) => h("th", { scope: "col" }, t)))),
        h("tbody", {}, Inhoud.pad.filter((o) => s.tijd[o.id] || s.klaar[o.id]).map((o) => h("tr", {}, h("td", {}, (o.nr ? `Stap ${o.nr}: ` : "") + o.titel), h("td", {}, s.tijd[o.id] ? Tijd.tekst(s.tijd[o.id]) : "niet gemeten"), h("td", {}, `${o.min} min`))),
          h("tr", {}, h("td", {}, h("strong", {}, "Samen (gemeten delen)")), h("td", {}, h("strong", {}, Tijd.tekst(som((o) => s.tijd[o.id])))), h("td", {}, `${som((o) => o.min)} min`)))))] : p("Niet gemeten: dit werk komt uit een versie van voor 2.5.0."));
    const herhaal = Object.values(s.herhaal).filter(Boolean).join(", ");
    return [h("p", {}, "Gekozen nieuws: ", h("strong", {}, s.context ? Inhoud.contexten[s.context].naam : "nog niets"), s.datum && `. Laatst bewaard: ${new Date(s.datum).toLocaleString("nl-BE")}`, herhaal && `. Wil nog herhalen: ${herhaal}`), tijden, Inhoud.pad.map(rij).filter(Boolean)];
  };
  const werkvak = h("div", { "aria-live": "polite" }), kies = h("input", { type: "file", accept: ".json,application/json", hidden: true, "aria-label": "Kies het bestand van een leerling", onchange: async () => {
    const f = kies.files[0]; if (!f) return;
    let s = null; try { if (f.size < 5e6) s = Werk.keur(JSON.parse(await f.text())); } catch { /* geen geldig bestand */ }
    kies.value = "";
    leeg(werkvak, s ? [h("div", { class: "knoppen verder" }, h("h2", { tabindex: "-1" }, "Werk uit " + f.name), maakKnop("knop tweede", () => { leeg(werkvak); knop.focus(); }, "Sluit")), werkVan(s)] : h("p", { class: "melding" }, "Dit is geen bestand van dit leerpad. Zoek een bestand dat begint met leerpad-btw."));
    werkvak.querySelector("h2")?.focus();
  } });
  const knop = maakKnop("knop", () => kies.click(), "Bekijk het werk van een leerling");

  leeg(hoofd, h("h1", {}, "Instellingen"),
    h("section", { class: "kaart" }, h("h2", {}, "Werk van een leerling"), p("Kies het bestand **leerpad-btw.json** dat de leerling inleverde. Je ziet per stap de tijd, de pogingen, de route, de stapcheck en de antwoorden. Er wordt niets bewaard."), h("div", { class: "knoppen" }, knop), kies), werkvak,
    Instel.meldingen.length > 0 && h("div", { class: "feedback", role: "alert", style: "margin-bottom:1rem" }, h("div", {}, icoon("info"), "Let op"), h("ul", {}, Instel.meldingen.map((t) => h("li", {}, t)))),
    h("section", { class: "kaart uitleg" }, h("h2", {}, "Zo bewaar je een wijziging"), h("ol", {}, ["Vul de velden in en klik op “Bekijk voorbeeld”.", "Klik op “Download instellingen”. Je krijgt het bestand instellingen.json.", "Zet dat bestand op GitHub in de map van de app, in de plaats van het oude. Na een paar minuten zien alle leerlingen de nieuwe links."].map((t) => h("li", {}, t))), p("Een wijziging op deze pagina is enkel op jouw scherm te zien, tot het bestand op GitHub staat. Verandert een tarief zelf, dan moeten ook de oefeningen mee veranderen. Dat kan niet hier.")),
    Object.keys(x.artikels).map(artikel),
    h("section", { class: "kaart" }, h("h2", {}, "Tariefwijzer"), veld("Stand van zaken", x.tariefwijzer.standVanZaken, (v) => { x.tariefwijzer.standVanZaken = v; }), ["0", "6", "12", "21"].map((t) => { lijsten[t] = x.tariefwijzer.tarieven[t].join("\n"); return veld(`${t}%, één product per lijn`, lijsten[t], (v) => { lijsten[t] = v; }, "groot"); })),
    h("div", { class: "knoppen" }, maakKnop("knop tweede", toonVoorbeeld, "Bekijk voorbeeld"), maakKnop("knop", bewaar, "Download instellingen")), voorbeeld);
})();
