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
    const keur = () => { melding.textContent = !a.link ? "Zonder link ziet de leerling: “Vraag dit " + (a.filmpje ? "filmpje" : "artikel") + " aan je leerkracht.”" : Instel.linkOk(a.link) ? "" : "Een link moet met https:// beginnen."; if (Instel.isKrantenarchief(a.link)) { a.aanmelden = true; vakje.checked = true; } };
    woorden[id] = Object.entries(a.woorden).map(([w, u]) => `${w}: ${u}`).join("\n");
    return h("section", { class: "kaart" }, h("h2", {}, Inhoud.contexten[id].naam),
      veld("Titel", a.titel, (v) => { a.titel = v; }),
      veld("In één zin", a.inEenZin, (v) => { a.inEenZin = v; }, "groot"),
      veld("Korte tekst (Lees kort)", a.korteTekst, (v) => { a.korteTekst = v; }, "groot"),
      veld("Geluidsbestand bij de korte tekst (mag leeg blijven)", a.geluid, (v) => { a.geluid = v.trim(); }, "text", h("p", { class: "klein" }, "Zet het bestand op GitHub in de map van de app, bijvoorbeeld als geluid/frietjes.mp3, en vul dat hier in. Een https-link mag ook. Leeg? Dan leest de computerstem de korte tekst voor.")),
      veld("Link naar het volledige artikel of het filmpje", a.link, (v) => { a.link = v.trim(); keur(); }, "url", [melding, h("button", { type: "button", class: "knop tweede", onclick: () => { keur(); if (Instel.linkOk(a.link)) window.open(a.link, "_blank", "noopener"); } }, "Test link")]), vinkje, vink("De link gaat naar een filmpje, niet naar een artikel", a.filmpje, (v) => { a.filmpje = v; keur(); })[0],
      veld("Luistertip bij het artikel (mag leeg blijven)", a.luistertip, (v) => { a.luistertip = v; }),
      veld("Extra zin bij het artikel (mag leeg blijven)", a.extraZin, (v) => { a.extraZin = v; }, "groot"),
      veld("Moeilijke woorden, één per lijn (woord: uitleg)", woorden[id], (v) => { woorden[id] = v; }, "groot"),
      veld("Zin bij de start van de oefeningen in stap 2 (“We rekenen met …”)", a.label, (v) => { a.label = v; }, "groot"), veld("Wat is er van het plan geworden? (stap 7)", a.afloop, (v) => { a.afloop = v; }, "groot"));
  };
  const lees = () => {
    const uit = structuredClone(x);
    for (const t of Object.keys(lijsten)) uit.tariefwijzer.tarieven[t] = lijsten[t].split("\n").map((r) => r.trim()).filter(Boolean);
    for (const id of Object.keys(woorden)) uit.artikels[id].woorden = Object.fromEntries(leesWoorden(woorden[id]));
    return uit;
  };
  const problemen = (u) => [...Object.entries(u.artikels).filter(([, a]) => a.link && !Instel.linkOk(a.link)).map(([id]) => `${Inhoud.contexten[id].naam}: de link moet met https:// beginnen.`),
    ...Object.entries(u.artikels).flatMap(([id, a]) => [a.geluid && !Instel.geluidOk(a.geluid) && "het geluidsbestand moet een naam hebben zoals geluid/frietjes.mp3, of een https-link zijn.", ...Object.entries(a.woorden).map(([w, t]) => !t && `bij het moeilijke woord “${w}” ontbreekt de uitleg. Schrijf: woord: uitleg.`)].filter(Boolean).map((t) => `${Inhoud.contexten[id].naam}: ${t}`)),
    ...(u.terzake.link && !Instel.linkOk(u.terzake.link) ? ["Terzake: de link moet met https:// beginnen."] : []),
    ...(u.unizoOpdracht.tonen && !Instel.linkOk(u.unizoOpdracht.link) ? ["UNIZO: de link moet met https:// beginnen."] : []), ...Instel.controleerWijzer(u)];
  const toonProblemen = (u) => { const l = problemen(u); return l.length ? h("div", { class: "feedback" }, h("div", { class: "kop" }, icoon("info"), "Kijk dit na"), h("ul", {}, l.map((t) => h("li", {}, t)))) : ""; };
  const toonVoorbeeld = () => { const u = lees(); leeg(voorbeeld, toonProblemen(u), h("h2", { style: "margin-top:1rem" }, "Zo ziet de leerling het"), Object.entries(u.artikels).map(([id, a]) => h("section", {}, nieuwskaart(id, a), h("p", {}, h("strong", {}, "Label: "), a.label), h("p", {}, h("strong", {}, "Stap 7: "), a.afloop)))); voorbeeld.scrollIntoView(); };
  const bewaar = () => { const u = lees(); leeg(voorbeeld, toonProblemen(u) || h("p", { class: "melding" }, "Het bestand instellingen.json staat in je map Downloads.")); download("instellingen.json", JSON.stringify(u, null, 2) + "\n"); };
  const [uv] = vink("Toon de extra opzoekopdracht over UNIZO (route Op eigen kracht, stap 2)", x.unizoOpdracht.tonen, (v) => { x.unizoOpdracht.tonen = v; });

  leeg(hoofd, h("h1", {}, "Instellingen"),
    Instel.meldingen.length > 0 && h("div", { class: "feedback", role: "alert", style: "margin-bottom:1rem" }, h("div", { class: "kop" }, icoon("info"), "Let op"), h("ul", {}, Instel.meldingen.map((t) => h("li", {}, t)))),
    h("section", { class: "kaart uitleg" }, h("h2", {}, "Zo bewaar je een wijziging"), h("ol", {}, ["Vul de velden in en klik op “Bekijk voorbeeld”.", "Klik op “Download instellingen”. Je krijgt het bestand instellingen.json.", "Zet dat bestand op GitHub in de map van de app, in de plaats van het oude. Na een paar minuten zien alle leerlingen de nieuwe links."].map((t) => h("li", {}, t))), p("Een wijziging op deze pagina is enkel op jouw scherm te zien, tot het bestand op GitHub staat. Verandert een tarief zelf, dan moeten ook de oefeningen mee veranderen. Dat kan niet hier.")),
    Object.keys(x.artikels).map(artikel),
    h("section", { class: "kaart" }, h("h2", {}, "Tariefwijzer"), veld("Stand van zaken", x.tariefwijzer.standVanZaken, (v) => { x.tariefwijzer.standVanZaken = v; }), ["0", "6", "12", "21"].map((t) => { lijsten[t] = x.tariefwijzer.tarieven[t].join("\n"); return veld(`${t}%, één product per lijn`, lijsten[t], (v) => { lijsten[t] = v; }, "groot"); })),
    h("section", { class: "kaart" }, h("h2", {}, "Fragment van Terzake (stap 7, opdracht B)"), veld("Link naar het fragment. Leeg? Dan zien de leerlingen enkel de sketch.", x.terzake.link, (v) => { x.terzake.link = v.trim(); }, "url")),
    h("section", { class: "kaart" }, h("h2", {}, "Extra opzoekopdracht"), uv, veld("Link naar UNIZO", x.unizoOpdracht.link, (v) => { x.unizoOpdracht.link = v.trim(); }, "url")),
    h("div", { class: "knoppen" }, h("button", { type: "button", class: "knop tweede", onclick: toonVoorbeeld }, "Bekijk voorbeeld"), h("button", { type: "button", class: "knop", onclick: bewaar }, "Download instellingen")), voorbeeld);
})();
