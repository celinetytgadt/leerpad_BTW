/* Alle teksten en bedragen van het leerpad, per context. Bron: leerpad.md.
   Bedragen in eurocent. Afgeleide bedragen (btw, totaal, ...) rekent de app zelf uit.
   **vet** en [[vakwoord]] of [[vakwoord|zoals het in de zin staat]] zijn opmaak. */
(function (wortel, maak) {
  const m = maak();
  if (typeof module === "object" && module.exports) module.exports = m;
  else wortel.Inhoud = m;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const contexten = {
    hotel: {
      naam: "Hotel", tarief: 12,
      denkwaarde: "Omdat het hotel er iets van maakt: een kamer die klaar is",
      beeld: { tussen: "→", vakken: [{ boven: "vroeger", groot: "6% btw" }, { boven: "sinds 1 maart 2026", groot: "12% btw" }] },
      denk1: "Een hotel huurt voor € 40 lakens, handdoeken en badjassen. Een gast betaalt € 100 voor een nacht. Waarom wil die gast meer betalen dan € 40?",
      doet: "Het hotel richt de kamers in, huurt lakens, handdoeken en badjassen en maakt je kamer klaar. Zo kun jij er comfortabel slapen.", som: ["de lakens, handdoeken en badjassen", "de overnachting"], alsof: "het hotel enkel lakens, handdoeken en badjassen huurt. De huurprijs is hier de aankoopprijs",
      stap1: { verkoop: 10000, aankoop: 4000, was: "was het gehuurde linnen", vraag: "Een hotel huurt lakens, handdoeken en badjassen voor € 40 en verkoopt 1 nacht voor € 100. Bereken de toegevoegde waarde." },
      opzoeken: [["Hotelovernachting", 12, "Hotelovernachting"], ["Diner in het hotelrestaurant", 12, "Eten op restaurant of in de frituur, met bediening"], ["Koffer kopen voor je reis", 21, "Koffer"], ["Pizza om mee te nemen naar je kamer", 6, "Frieten of pizza om mee te nemen"], ["Krant", 0, "Krant"]],
      wat2: "Een overnachting kost",
      stap2: { voorbeeld: 10000, half: 20000, zelf: 15000, extra: [9000, 25000] },
      stap3: { zelf: 8960, extra: [13440, 33600] },
      factuur: { verkoper: "Linnenverhuurder", koper: "Hotel", lijn: "Huur van linnen", nr: "2026-214", datum: "14 september 2026", excl: 4000, tarief: 21 },
      keten: [{ naam: "Linnen\u00adfabri\u00adkant", wie: "de linnenfabrikant", tarief: 21, verkoop: 2000 }, { naam: "Linnen\u00adver\u00adhuur\u00adder", wie: "de linnenverhuurder", zin: "De linnenverhuurder rekent huur aan het hotel.", tarief: 21, verkoop: 4000 }, { naam: "Hotel", wie: "het hotel", tarief: 12, verkoop: 10000 }],
      ketenTitel: "Hotel: 1 nacht",
      extra5: { vraag: "Het hotel voegt de meeste waarde toe, maar betaalt de minste btw aan de overheid. Hoe komt dat?", model: "Het hotel betaalde 21% btw op de aankoop, maar rekent zelf een lager tarief aan. Het totaal klopt nog altijd met wat de consument betaalt." },
      vraag21: "Waarom staat er 21% op de factuur van de linnenverhuurder, terwijl de consument voor de overnachting een ander tarief betaalt?",
      waarom21: "Het tarief hangt af van wat er verkocht wordt. Hier is dat de huur van linnen, geen overnachting.",
      onderneming: "het hotel", klant: "de hotelgast",
      model6: (b) => [`Het hotel betaalt ${b.betaald} btw bij de aankoop. Die mag het aftrekken. Van de consument ontvangt het ${b.ontvangen} btw. Daarvan betaalt het ${b.door} aan de overheid. Er blijft geen btw over in de kassa, dus btw is voor het hotel geen kost en ook geen opbrengst.`,
        `Jij betaalt ${b.ontvangen} btw en kunt niets aftrekken, want je verkoopt de overnachting niet door. Voor jou is btw wel een kost.`],
      opdrachtA: { van: 6, naar: 12, nu: 10600, straks: 11200, zelfdeExcl: 9464, was: 10000, noot: "vóór 1 maart 2026", sinds: "1 maart 2026" },
    },
    pukkelpop: {
      naam: "Pukkelpop", tarief: 6,
      denkwaarde: "Omdat het festival er iets van maakt: artiesten, een podium en sfeer",
      beeld: { tussen: "of", vakken: [{ boven: "dagticket", prijs: 13400, onder: "met 6% btw" }, { boven: "dagticket", prijs: 14200, onder: "met 12% btw" }] },
      denk1: "Een festival huurt een geluidsinstallatie. Dat kost € 20 per bezoeker. Een ticket kost € 100. Waarom wil jij meer betalen dan € 20?",
      doet: "Het festival huurt een geluidsinstallatie en boekt artiesten. Het bouwt een podium en zorgt voor toiletten en EHBO. Zo kun jij genieten van je favoriete artiesten.", som: ["de geluidsinstallatie", "het ticket"], alsof: "het festival enkel een geluidsinstallatie huurt. De huurprijs is hier de aankoopprijs",
      stap1: { verkoop: 10000, aankoop: 2000, was: "was de gehuurde geluidsinstallatie", vraag: "Een festival huurt een geluidsinstallatie voor € 20 per bezoeker en verkoopt 1 ticket voor € 100. Bereken de toegevoegde waarde." },
      opzoeken: [["Festivalticket", 6, "Ticket voor een concert, festival of bioscoop"], ["Losse festivalcamping", 12, "Camping"], ["Hamburger in een restaurant", 12, "Eten op restaurant of in de frituur, met bediening"], ["Hamburger van een foodtruck", 6, "Frieten of pizza om mee te nemen"]],
      wat2: "Een festivalticket kost",
      stap2: { voorbeeld: 10000, half: 11000, zelf: 12000, extra: [13000, 14000] },
      stap3: { zelf: 7420, extra: [15900, 21200] },
      factuur: { verkoper: "Verhuurder van geluidsinstallaties", koper: "Festivalorganisator", lijn: "Huur van een geluidsinstallatie", nr: "2026-066", datum: "17 augustus 2026", excl: 2000, tarief: 21 },
      keten: [{ naam: "Luid\u00adspreker\u00adfabri\u00adkant", wie: "de luidsprekerfabrikant", tarief: 21, verkoop: 1000 }, { naam: "Ver\u00adhuur\u00adder van de geluids\u00adinstal\u00adlatie", wie: "de verhuurder van de geluidsinstallatie", zin: "De verhuurder van de geluidsinstallatie rekent huur aan de festivalorganisator.", tarief: 21, verkoop: 2000 }, { naam: "Festival\u00adorgani\u00adsator", wie: "de festivalorganisator", tarief: 6, verkoop: 10000 }],
      ketenTitel: "Pukkelpop: 1 ticket",
      extra5: { vraag: "De festivalorganisator voegt de meeste waarde toe, maar betaalt de minste btw aan de overheid. Hoe komt dat?", model: "De festivalorganisator betaalde 21% btw op de aankoop, maar rekent zelf een lager tarief aan. Het totaal klopt nog altijd met wat de consument betaalt." },
      vraag21: "Waarom staat er 21% op de factuur van de verhuurder van geluidsinstallaties, terwijl de consument voor het ticket een ander tarief betaalt?",
      waarom21: "Het tarief hangt af van wat er verkocht wordt. Hier is dat de huur van een geluidsinstallatie, geen ticket.",
      onderneming: "de festivalorganisator", klant: "de festivalganger",
      model6: (b) => [`De festivalorganisator betaalt ${b.betaald} btw bij de aankoop. Die mag ze aftrekken. Van de consument ontvangt ze ${b.ontvangen} btw. Daarvan betaalt ze ${b.door} aan de overheid. Er blijft geen btw over in de kassa, dus btw is voor haar geen kost en ook geen opbrengst.`,
        `Jij betaalt ${b.ontvangen} btw en kunt niets aftrekken, want je verkoopt het ticket niet door. Voor jou is btw wel een kost.`],
      opdrachtA: { van: 6, naar: 12, echt: [{ incl: 13400, tarief: 6, excl: 12642 }, { incl: 14200, tarief: 12, excl: 12679 }] },
    },
    game: {
      naam: "Game", tarief: 21,
      denkwaarde: "Omdat de winkel er iets voor doet: de game ligt klaar en je krijgt advies",
      beeld: { tussen: "→", vakken: [{ boven: "nu", groot: "21% btw" }, { boven: "voorstel", groot: "22% btw", plan: true }] },
      denk1: "Een gamewinkel koopt een game voor € 40. Jij betaalt er € 60 voor. Waarom wil jij meer betalen dan € 40?",
      doet: "De gamewinkel koopt games in, zet ze klaar in de winkel, geeft advies en helpt bij problemen, zodat jij meteen kunt spelen.", som: ["de game", "de game"], alsof: "de gamewinkel alleen deze game aankoopt",
      stap1: { verkoop: 6000, aankoop: 4000, was: "was de game", vraag: "Een gamewinkel koopt een game voor € 40 en verkoopt die voor € 60. Bereken de toegevoegde waarde." },
      opzoeken: [["Game", 21, "Game"], ["Pizza om mee te nemen voor je game-avond", 6, "Frieten of pizza om mee te nemen"], ["Smartphone om op te gamen", 21, "Smartphone"], ["Ticket voor een film over een game", 6, "Ticket voor een concert, festival of bioscoop"], ["Eten op restaurant", 12, "Eten op restaurant of in de frituur, met bediening"]],
      wat2: "Een game kost",
      stap2: { voorbeeld: 3000, half: 5000, zelf: 4000, extra: [7000, 2000] },
      stap3: { zelf: 7260, extra: [9680, 3630] },
      factuur: { verkoper: "Groothandel in games", koper: "Gamewinkel", lijn: "1 game", nr: "2026-1520", datum: "21 september 2026", excl: 4000, tarief: 21 },
      keten: [{ naam: "Game\u00adstudio", wie: "de gamestudio", tarief: 21, verkoop: 3000 }, { naam: "Groot\u00adhandel", wie: "de groothandel", tarief: 21, verkoop: 4000 }, { naam: "Game\u00adwinkel", wie: "de gamewinkel", tarief: 21, verkoop: 6000 }],
      ketenTitel: "Game: 1 stuk",
      extra5: { vraag: "Elke schakel betaalt hier precies 21% van de eigen toegevoegde waarde aan de overheid. Hoe komt dat?", model: "Elke schakel koopt en verkoopt aan hetzelfde tarief, 21%. Zijn de tarieven verschillend, dan klopt dat niet meer per schakel." },
      vraag21: "Op de factuur van de groothandel staat 21%. Jij betaalt ook 21% als je de game koopt. Is dat toeval?",
      waarom21: "Nee. Het tarief hangt af van wat er verkocht wordt. Hier is dat twee keer een game.",
      onderneming: "de gamewinkel", klant: "de gamer",
      model6: (b) => [`De gamewinkel betaalt ${b.betaald} btw bij de aankoop. Die mag de winkel aftrekken. Van de consument ontvangt de winkel ${b.ontvangen} btw. Daarvan betaalt de winkel ${b.door} aan de overheid. Er blijft geen btw over in de kassa, dus btw is voor de gamewinkel geen kost en ook geen opbrengst.`,
        `Jij betaalt ${b.ontvangen} btw en kunt niets aftrekken, want je verkoopt de game niet door. Voor jou is btw wel een kost.`],
      opdrachtA: { van: 21, naar: 22, nu: 7260, straks: 7320, zelfdeExcl: 5951, was: 6000, noot: "de prijs van nu" },
    },
  };

  /* Het voorbeeld voor iedereen in stap 4. De houthakker betaalt niets voor het hout. */
  const skateboard = [{ naam: "Hout\u00adhakker", wie: "de houthakker", tarief: 21, verkoop: 2000 }, { naam: "Fabri\u00adkant", wie: "de fabrikant", tarief: 21, verkoop: 5000 }, { naam: "Winkel", wie: "de winkel", tarief: 21, verkoop: 10000 }];
  const skateverhaal = {
    intro: "We volgen het geld, van het hout tot bij jou. Stel dat iedereen start met € 200 in de kassa of portemonnee.",
    schakels: ["**De houthakker** heeft een bos vol hout. De houthakker betaalt niets voor dat hout.", "**De fabrikant** koopt het hout van de houthakker voor € 20 excl. btw en maakt er een skateboard van.", "**De winkel** koopt het skateboard van de fabrikant voor € 50 excl. btw en verkoopt het aan consumenten zoals jij.", "**Jij** koopt het skateboard van de winkel voor € 100 excl. btw."],
    tarief: "Het btw-tarief is 21%. We doen alsof dit de enige aankopen zijn.",
  };

  const routes = {
    samen: { naam: "Samen op weg", wie: "Ik wil hier nog meer uitleg over", wat: "Een uitgewerkt voorbeeld, daarna een half ingevulde oefening, daarna zelf" },
    duwtje: { naam: "Met een duwtje", wie: "Ik snap het ongeveer", wat: "Meteen oefenen, met hulp die je zelf openklikt" },
    kracht: { naam: "Op eigen kracht", wie: "Ik wil het zelf uitzoeken", wat: "Een moeilijker probleem, en pas hulp na een fout" },
  };

  /* Bijlage C */
  const btwformule = "Btw-bedrag = bedrag excl. btw * btw-tarief (bij 6% is dat * 0,06)";
  /* later = wat het stappenplan toont zodra stap 2a open is, buiten stap 1: daar gaat het nog niet over btw. Zie planVan in onderdelen.js. */
  const plannen = {
    1: { titel: "Toegevoegde waarde", vraag: "Wat betaalt de consument, en wat betaalde de onderneming zelf?", stappen: ["Zoek wat de consument betaalt: de verkoopprijs.", "Zoek wat de onderneming zelf betaalde: de aankoopprijs.", "Verkoopprijs − aankoopprijs."],
      later: { vraag: "Wat zijn de verkoopprijs en de aankoopprijs, zonder btw?", stappen: ["Zoek de verkoopprijs zonder btw.", "Zoek de aankoopprijs zonder btw.", "Verkoopprijs − aankoopprijs."] } },
    2: { titel: "Btw berekenen", vraag: "Welk bedrag is hier 100%?", stappen: ["Zoek het bedrag excl. btw.", btwformule + ".", "Bedrag incl. btw = bedrag excl. btw + btw-bedrag."] },
    3: { titel: "Terugrekenen", vraag: "Hoeveel procent is het bedrag incl. btw?", stappen: ["Zoek het bedrag incl. btw.", "Bedrag excl. btw = bedrag incl. btw / (1 + btw-tarief). Bij 6% is dat / 1,06.", "Btw-bedrag = bedrag incl. btw − bedrag excl. btw."] },
    4: { titel: "Factuur", vraag: "Op welk bedrag is de btw berekend?", intro: "Zo controleer je de factuur van de skateboardfabrikant:", stappen: ["Reken de btw na: € 50 * 0,21 = € 10,50", "Tel op: € 50 + € 10,50 = € 60,50", "Reken terug: € 60,50 / 1,21 = € 50"], slot: "Kom je bij 3 weer uit op de maatstaf van heffing? Dan kloppen de bedragen." },
    5: { titel: "Btw betalen aan de overheid", vraag: "Van wie ontvangt deze onderneming btw? Aan wie betaalt deze onderneming btw?", stappen: ["Welke btw kreeg de onderneming van de koper?", "Welke btw betaalde de onderneming aan de leverancier?", "Ontvangen btw − betaalde btw."] },
    6: { titel: "Kassa", vraag: "Welk deel van dit bedrag is btw?", stappen: ["Aankoop: haal het bedrag incl. btw af van het saldo.", "Verkoop: tel het bedrag incl. btw op bij het saldo.", "Btw naar overheid: haal ontvangen btw − betaalde btw af van het saldo."] },
  };

  /* Bijlage B */
  const woorden = {
    "bedrijfskolom": ["Alle ondernemingen na elkaar, tot bij de consument", "Houthakker, skateboardfabrikant, winkelier"],
    "btw": ["Belasting over de toegevoegde waarde", null],
    "consument": ["Wie iets koopt om het zelf te gebruiken", "Jij, als je een skateboard koopt"],
    "directe belasting": ["Belasting die je rechtstreeks aan de overheid betaalt", "De personenbelasting"],
    "doorgeefluik": ["Wie geld krijgt en het gewoon doorgeeft", "De winkel geeft de btw door aan de overheid"],
    "drager van de btw": ["Wie de btw draagt en niet terugkrijgt. Dit is de eindgebruiker of de consument", "jij die een skateboard koopt in de winkel"],
    "exclusief btw": ["Zonder btw", null],
    "inclusief btw": ["Met btw", null],
    "factuur": ["Document met wat er verkocht is, de prijs en de btw", null],
    "indirecte belasting": ["Belasting die je via iemand anders betaalt", "Btw, via de winkel"],
    "leverancier": ["De onderneming waar je iets aankoopt", "De fabrikant is de leverancier van de winkel"],
    "maatstaf van heffing": ["Het bedrag waarop je de btw berekent", null],
    "saldo": ["Het geld dat op dit moment in de kassa zit", "€ 200 bij de start"],
    "schakel": ["Eén onderneming in de bedrijfskolom", "De winkel"],
    "toegevoegde waarde": ["Verkoopprijs min aankoopprijs, zonder btw", "€ 50 − € 20 = € 30"],
  };

  const quizniveaus = [
    ["Competent", "vraag 10 en 11", "je volgt het geld in de kassa en bewijst met bedragen voor wie btw een kost is."],
    ["In ontwikkeling", "vraag 7 tot 9", "je rekent terug, berekent wat de winkel aan de overheid betaalt en legt uit hoe de winkel waarde toevoegt."],
    ["Starter", "vraag 1 tot 6", "je kent de tarieven, berekent btw, controleert een factuur en weet voor wie btw een kost is."],
  ];

  /* Alle onderdelen, in volgorde. Pas de minuten enkel hier aan. nr = het nummer op het scherm, plan = het stappenplan onder Hulp,
     snel = de stap waar de check van "Ken je deze stap al?" bij hoort. */
  const pad = [
    { id: "start", les: 1, min: 7, titel: "Start" },
    { id: "voorspel", les: 1, min: 3, titel: "Voorspel en bekijk je doelen" },
    { id: "stap1", nr: "1", les: 1, min: 8, titel: "Toegevoegde waarde", plan: 1, snel: "stap1" },
    { id: "stap2a", nr: "2a", les: 1, min: 8, titel: "De tarieven", plan: 2, snel: "stap2b" },
    { id: "stap2b", nr: "2b", les: 1, min: 10, titel: "Btw berekenen", plan: 2 },
    { id: "stap3a", nr: "3a", les: 1, min: 9, titel: "Terugrekenen", plan: 3, snel: "stap3b" },
    { id: "stap3b", nr: "3b", les: 1, min: 10, titel: "Facturen", plan: 4 },
    { id: "terugblik1", les: 1, min: 5, titel: "Terugblik" },
    { id: "fris2", les: 2, min: 5, titel: "Even opfrissen!" },
    { id: "stap4", nr: "4", les: 2, min: 15, titel: "Het geld volgen", plan: 5, snel: "stap4" },
    { id: "stap5", nr: "5", les: 2, min: 10, titel: "De kassa en de portemonnee", plan: 6 },
    { id: "stap6", nr: "6", les: 2, min: 10, titel: "Terug naar het nieuws" },
    { id: "quiz", les: 2, min: 10, titel: "Eindquiz en slotreflectie" },
    { id: "week", les: 3, min: 5, titel: "Een week later: vijf vragen" },
  ];

  /* Per stap: wat de leerling daarna kan. stappen = de onderdelen die samen bij dit doel horen. Het doel komt op het ticket na het laatste.
     groot = de grote zin, kan = de details eronder. */
  const doelen = [
    { les: 1, nr: "1", stappen: ["stap1"], groot: "Ik leg uit waarom de verkoopprijs van een winkel hoger ligt dan de aankoopprijs", kan: ["Ik geef 2 voorbeelden van toegevoegde waarde", "Ik bereken de toegevoegde waarde"] },
    { les: 1, nr: "2", stappen: ["stap2a", "stap2b"], groot: "Ik reken elk kasticket na", kan: ["Ik noem de 4 btw-tarieven", "Ik zoek het btw-tarief van goederen en diensten op", "Ik bereken het btw-bedrag en het bedrag incl. btw", "Ik leg uit waarom btw een indirecte belasting is"] },
    { les: 1, nr: "3", stappen: ["stap3a", "stap3b"], groot: "Ik controleer of een factuur klopt", kan: ["Ik bereken het bedrag excl. btw als ik het bedrag incl. btw ken", "Ik duid de maatstaf van heffing, het bedrag excl. btw, het btw-bedrag en het bedrag incl. btw aan", "Ik vind een rekenfout en verbeter ze"] },
    { les: 2, nr: "4", stappen: ["stap4"], groot: "Ik volg het geld van de consument tot bij de overheid", kan: ["Ik bereken hoeveel btw een onderneming aan de overheid betaalt", "Ik leg uit wie de btw draagt in een bedrijfskolom"] },
    { les: 2, nr: "5", stappen: ["stap5"], groot: "Ik bewijs voor wie btw een kost is", kan: ["Ik leg met bedragen uit voor wie btw een kost is, en voor wie niet"] },
  ];
  /* De regels op "Mijn ticket": de grote zin met de details eronder. Stap 6 heeft geen eigen doel, maar wel een regel (geenDoel): die telt niet mee bij "Nog ... doelen te gaan". */
  const ticket = [...doelen.map((d) => ({ les: d.les, nr: d.nr, stap: d.stappen.at(-1), tekst: d.groot, details: d.kan })), { les: 2, nr: "6", stap: "stap6", tekst: "Ik begrijp het nieuws over btw", geenDoel: true }];

  /* Verkopers en kopers op de facturen: [naam, btw-nummer]. Alles is verzonnen. */
  const partijen = {
    "Skateboardfabrikant": ["Plank en Wiel bv", "BE 0412.300.145"], "Skateboardwinkel": ["De Rollende Plank bv", "BE 0412.300.246"],
    "Linnenverhuurder": ["Fris Gestreken bv", "BE 0412.300.347"], "Hotel": ["Hotel De Slaapmuts bv", "BE 0412.300.448"],
    "Verhuurder van geluidsinstallaties": ["Volle Bas bv", "BE 0412.300.549"], "Festivalorganisator": ["Modder en Muziek vzw", "BE 0412.300.650"],
    "Groothandel in games": ["Pixelpakhuis bv", "BE 0412.300.751"], "Gamewinkel": ["De Laatste Level bv", "BE 0412.300.852"],
    "Meubelfabriek": ["Stoel en Co bv", "BE 0412.300.953"], "Meubelwinkel": ["Zit Goed bv", "BE 0412.301.054"],
    "Uitgeverij": ["Uitgeverij Ezelsoor bv", "BE 0412.301.155"], "Boekhandel": ["Boekhandel De Leeslamp bv", "BE 0412.301.256"],
    "Kledingfabriek": ["Naald en Draad bv", "BE 0412.301.357"], "Kledingwinkel": ["De Volle Kleerkast bv", "BE 0412.301.458"],
    "Fietsenfabriek": ["Trap Door bv", "BE 0412.301.862"], "Fietsenwinkel": ["De Blije Bel bv", "BE 0412.301.964"], "Drukkerij": ["Drukkerij Inktvlek bv", "BE 0412.302.064"],
    "Bakkerij": ["Bakkerij Kruimel bv", "BE 0412.301.559"], "Lampenfabriek": ["Lichtpunt bv", "BE 0412.301.660"], "Winkel": ["Winkel Allerlei bv", "BE 0412.301.761"],
  };

  /* Deze woorden verklappen wie de btw draagt. Ze staan pas in de woordenlijst vanaf de stap, of het scherm van die stap, waar ze aan bod komen. */
  const woordVanaf = { "drager van de btw": "stap4/wie", "doorgeefluik": "stap5/uitleg" };

  const tarieven = [
    [0, "Enkele uitzonde\u00adringen", "Kranten en weekbladen"],
    [6, "Vooral basis\u00adproducten", "Voeding, boeken, afhaal\u00admaaltijden, concert\u00adtickets"],
    [12, "Een kleine tussen\u00adgroep", "Eten op restaurant, hotel, camping"],
    [21, "Al de rest", "Kleding, smartphones, meubels"],
  ];

  /* Gemeenschappelijke oefeningen */
  const samen = {
    start1: { vraag: "Een kapper koopt shampoo voor € 5 en vraagt € 30 voor een wasbeurt met knipbeurt. Hoeveel waarde voegt de kapper toe?", verkoop: 3000, aankoop: 500 },
    bakker1: { verkoop: 6000, aankoop: 1500 },
    naaister1: { verkoop: 9000, aankoop: 3000, was: "was de stof" },
    omgekeerd1: { verkoop: 12000, waarde: 7000 },
    check1: [
      { vraag: "Een schrijnwerker koopt hout voor € 80 en verkoopt een tafel voor € 200. Bereken de toegevoegde waarde.", verkoop: 20000, aankoop: 8000, was: "was het hout" },
      { vraag: "Een bloemist koopt bloemen voor € 25 en verkoopt de boeketten voor € 70. Bereken de toegevoegde waarde.", verkoop: 7000, aankoop: 2500, was: "waren de bloemen" },
      { vraag: "Een kleermaker koopt stof voor € 40 en verkoopt een kostuum voor € 110. Bereken de toegevoegde waarde.", verkoop: 11000, aankoop: 4000, was: "was de stof" }],
    extra1: [
      { vraag: "Een pizzeria koopt ingrediënten voor € 30 en verkoopt de pizza’s voor € 80. Bereken de toegevoegde waarde.", verkoop: 8000, aankoop: 3000, was: "waren de ingrediënten" },
      { vraag: "Een juwelier koopt zilver voor € 60 en verkoopt ringen voor € 150. Bereken de toegevoegde waarde.", verkoop: 15000, aankoop: 6000, was: "was het zilver" }],
    /* De gok bij de start: de prijs is mét 21% btw. */
    /* De mandjes van stap 2a, voor iedereen dezelfde: [product, tarief, regel in de tariefwijzer]. Met opzet door elkaar. */
    mandjes2: [["Smartphone", 21, "Smartphone"], ["Frieten om mee te nemen", 6, "Frieten of pizza om mee te nemen"], ["Krant", 0, "Krant"], ["Hotel\u00adovernachting", 12, "Hotelovernachting"], ["Appels", 6, "Groenten en fruit"], ["Koffer", 21, "Koffer"],
      ["Frieten in de frituur, met bediening", 12, "Eten op restaurant of in de frituur, met bediening"], ["Weekblad", 0, "Weekblad (algemeen nieuws, minstens 48 keer per jaar)"], ["Festivalticket", 6, "Ticket voor een concert, festival of bioscoop"], ["Game", 21, "Game"]],
    gok: { prijs: 13000, tarief: 21 },
    procent2: { prijs: 20000, tarieven: [10, 1, 21] },
    start2: { vraag: "Hoeveel is de btw (6%) als het bedrag excl. btw € 400 is?", prijs: 40000, tarief: 6 },
    zoektarief2: { excl: 5000, incl: 5600, tarief: 12 },
    actie3: { incl: 12100, tarief: 21 },
    ticket2: { naam: "Café De Soeplepel", datum: "Donderdag 15 oktober 2026", producten: [["1 Appeltaart", 560], ["1 Pompoensoep", 560]], excl: 1000, tarief: 12 },
    uitleg2: { prijs: 30000, tarief: 6 },
    start3: { vraag: "Een boek kost € 31,80 incl. 6% btw. Wat is het bedrag excl. btw?", totaal: 3180, tarief: 6 },
    check2: [
      { vraag: "Een boek kost € 20 excl. btw. Zoek het tarief op en bereken hoeveel je betaalt.", prijs: 2000, tarief: 6, staat: "staat een boek", is: "Is het boek", wijzer: "Boek" },
      { vraag: "Schoenen kosten € 80 excl. btw. Zoek het tarief op en bereken hoeveel je betaalt.", prijs: 8000, tarief: 21, staat: "staan schoenen", is: "Zijn de schoenen", wijzer: "Schoenen" },
      { vraag: "Een maaltijd op restaurant kost € 25 excl. btw. Zoek het tarief op en bereken hoeveel je betaalt.", prijs: 2500, tarief: 12, staat: "staat een maaltijd op restaurant", is: "Is de maaltijd", wijzer: "Eten op restaurant of in de frituur, met bediening" }],
    tabel3: { 6: 10600, 12: 22400, 21: 121000 },
    zwembril3: { totaal: 2420, tarief: 21 },
    /* Stapcheck van 3a en 3b: de factuur van vraag 1, die van vraag 2 en de foute factuur van vraag 3. */
    check3: [
      { verkoper: "Meubelfabriek", koper: "Meubelwinkel", lijn: "1 tafel", nr: "2026-118", datum: "3 november 2026", excl: 15000, tarief: 21 },
      { verkoper: "Uitgeverij", koper: "Boekhandel", lijn: "30 leesboeken", nr: "2026-0467", datum: "12 november 2026", excl: 45000, tarief: 6 },
      { verkoper: "Kledingfabriek", koper: "Kledingwinkel", lijn: "10 truien", nr: "2026-253", datum: "20 november 2026", excl: 22000, tarief: 21 }],
    check3begrip: [
      { verkoper: "Meubelfabriek", koper: "Meubelwinkel", lijn: "1 kast", nr: "2026-124", datum: "5 november 2026", excl: 30000, tarief: 21 },
      { verkoper: "Uitgeverij", koper: "Boekhandel", lijn: "20 kinderboeken", nr: "2026-0474", datum: "16 november 2026", excl: 35000, tarief: 6 },
      { verkoper: "Kledingfabriek", koper: "Kledingwinkel", lijn: "6 jassen", nr: "2026-260", datum: "24 november 2026", excl: 60000, tarief: 21 }],
    check3fout: [
      { verkoper: "Meubelfabriek", koper: "Meubelwinkel", lijn: "5 stoelen", nr: "2026-131", datum: "9 november 2026", excl: 50000, tarief: 21, fouteBtw: 2100, foutTotaal: 52100, mis: "Het tarief staat er als bedrag. 21% is niet € 21." },
      { verkoper: "Uitgeverij", koper: "Boekhandel", lijn: "20 stripverhalen", nr: "2026-0482", datum: "18 november 2026", excl: 20000, tarief: 6, fouteBtw: 1272, foutTotaal: 21272, mis: "De btw is berekend op het bedrag incl. btw, in plaats van op de maatstaf van heffing." },
      { verkoper: "Kledingfabriek", koper: "Kledingwinkel", lijn: "4 broeken", nr: "2026-268", datum: "26 november 2026", excl: 8000, tarief: 21, foutTotaal: 6320, mis: "De btw is afgetrokken in plaats van opgeteld." }],
    skatefactuur: { verkoper: "Skateboardfabrikant", koper: "Skateboardwinkel", lijn: "1 skateboard", nr: "2026-041", datum: "5 oktober 2026", excl: 5000, tarief: 21 },
    /* Oefening 2 van stap 3b: de vlekkenfactuur. De extra oefeningen zijn extra4. */
    vlek3: { verkoper: "Fietsenfabriek", koper: "Fietsenwinkel", lijn: "2 fietsen", nr: "2026-0093", datum: "6 oktober 2026", excl: 44000, tarief: 21 },
    /* Oefening 3: een factuur met een fout. Eerst voor Samen op weg en Met een duwtje, dan voor Op eigen kracht. */
    fout3: { verkoper: "Uitgeverij", koper: "Boekhandel", lijn: "25 kookboeken", nr: "2026-0455", datum: "7 oktober 2026", excl: 25000, tarief: 6, foutTotaal: 23500, mis: "De btw is afgetrokken in plaats van opgeteld." },
    foutefactuur: { verkoper: "Lampenfabriek", koper: "Hotel", lijn: "5 bureaulampen", nr: "2026-321", datum: "9 oktober 2026", excl: 10000, tarief: 21, fouteBtw: 2541, foutTotaal: 12541, mis: "De btw is berekend op € 121 in plaats van op € 100." },
    /* Extra bij Op eigen kracht: één factuur met twee tarieven. */
    tweetarieven3: { verkoper: "Drukkerij", koper: "Boekhandel", nr: "2026-1088", datum: "13 oktober 2026", lijnen: [["Boeken", 10000, 6], ["Pennen", 5000, 21]] },
    extra4: [
      { verkoper: "Bakkerij", koper: "Hotel", lijn: "Brood", nr: "2026-877", datum: "2 oktober 2026", excl: 20000, tarief: 6 },
      { verkoper: "Lampenfabriek", koper: "Winkel", lijn: "Lampen", nr: "2026-309", datum: "8 oktober 2026", excl: 40000, tarief: 21 }],
    /* "Herhalen" en opfrissen bij facturen. */
    herhaal4: [
      { verkoper: "Uitgeverij", koper: "Boekhandel", lijn: "50 stripverhalen", nr: "2026-0518", datum: "24 november 2026", excl: 65000, tarief: 6 },
      { verkoper: "Fietsenfabriek", koper: "Fietsenwinkel", lijn: "4 fietshelmen", nr: "2026-0127", datum: "17 november 2026", excl: 12000, tarief: 21 }],
    /* Stapcheck van stap 2, vraag 3. */
    indirect2: [
      { vraag: "Btw is een ... belasting", opties: ["directe", "indirecte"], juist: "indirecte", uitleg: "Btw betaal je via de winkel, dus indirect." },
      { vraag: "De personenbelasting is een ... belasting", opties: ["directe", "indirecte"], juist: "directe", uitleg: "De personenbelasting betaal je rechtstreeks aan de overheid, dus direct." },
      { vraag: "Waarom is btw een indirecte belasting?", opties: ["Omdat je ze via de winkel betaalt", "Omdat er vier tarieven zijn", "Omdat niet iedereen evenveel betaalt"], juist: "Omdat je ze via de winkel betaalt", uitleg: "Je betaalt de btw aan de winkel. De winkel geeft ze door aan de overheid." }],
    lamp: { prijs: 7000, tarief: 21 },
    strip: { totaal: 1272, tarief: 6 },
    terugfactuur: [14000, 2940, 16940],
    /* Test jezelf van stap 5: versie A, B en C */
    check5: [{ een: "Een speelgoedwinkel", wie: "de speelgoedwinkel", betaald: 900, ontvangen: 2400 }, { een: "Een meubelwinkel", wie: "de meubelwinkel", betaald: 1600, ontvangen: 4000 }, { een: "Een fietsenmaker", wie: "de fietsenmaker", betaald: 500, ontvangen: 1800 }],
    fris2: { verkoop: 10000, aankoop: 4500, lamp: 5000, totaal: 10890, factuur: [8000, 1680, 9680] },
    fiets: { aankoop: 20000, verkoop: 30000, tarief: 21, foutTotaal: 23200, helm: 5445, kassa: 50000 },
    week: { sleutelhanger: 1210, betaald: 1000, ontvangen: 2500, factuur: [5000, 1050, 6050] },
  };

  return { contexten, skateboard, skateverhaal, routes, btwformule, plannen, woorden, woordVanaf, partijen, pad, quizniveaus, doelen, ticket, tarieven, samen };
});
