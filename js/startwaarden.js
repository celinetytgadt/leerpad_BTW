/* Ingebouwde startwaarden. Gebruikt als instellingen.json ontbreekt of fout is.
   Zelfde inhoud als instellingen.json: test/test.js controleert dat. */
(function (wortel, waarde) {
  if (typeof module === "object" && module.exports) module.exports = waarde;
  else wortel.STARTWAARDEN = waarde;
})(typeof self !== "undefined" ? self : this,
{
  "versie": 1,
  "artikels": {
    "frietjes": {
      "titel": "Frietjes afhalen wordt duurder",
      "bron": "De Standaard",
      "datum": "2025-11-25",
      "link": "https://bibliotheek.be/krantenarchief/artikel/841b3192-4dee-418b-a7ab-f381c24ec087",
      "aanmelden": true,
      "filmpje": false,
      "inEenZin": "De regering wil meer btw op afhaalmaaltijden, en frituren zijn daar niet blij mee.",
      "korteTekst": "Haal je frietjes af? Dan betaal je 6% btw. In november 2025 kwam de regering met een plan: op afhaalmaaltijden zou je 12% btw betalen. Zo wil ze meer geld binnenkrijgen. Frituren zijn daar niet blij mee. Als een pakje frietjes duurder wordt, komen er misschien minder klanten.",
      "geluid": "",
      "woorden": {
        "begrotingsakkoord": "afspraak in de regering over wat ze uitgeeft en binnenkrijgt",
        "marge": "wat de zaak overhoudt op een verkoop",
        "koopkracht": "hoeveel je met je geld kunt kopen",
        "doorrekenen": "de klant laten meebetalen"
      },
      "extraZin": "In het artikel lees je ook dat de btw op frisdrank op café zou dalen naar 12%. Dat ging niet door: die is nog altijd 21%.",
      "label": "We rekenen met 6%. De verhoging naar 12% uit het nieuws is er niet gekomen.",
      "afloop": "Niet doorgegaan. Afhalen staat nog op 6%.",
      "luistertip": ""
    },
    "hotel": {
      "titel": "Btw-tarief voor hotels en campings verdubbelt vandaag naar 12 procent",
      "bron": "VRT NWS",
      "datum": "2026-03-01",
      "link": "https://www.vrt.be/vrtnws/nl/2026/02/25/stijging-btw-hotels-campings-b-b-s-6-procent-12-procent/",
      "aanmelden": false,
      "filmpje": false,
      "inEenZin": "Op hotels en campings komt er meer btw, en uitbaters vrezen dat er minder gasten komen.",
      "korteTekst": "Slaap je in een hotel of op een camping? Dan betaal je sinds 1 maart 2026 12% btw. Vroeger was dat 6%. De regering wil zo meer geld binnenkrijgen. Veel uitbaters zijn bezorgd. Als een nacht duurder wordt, boeken er misschien minder mensen.",
      "geluid": "",
      "woorden": {
        "sector": "alle ondernemingen die hetzelfde soort werk doen",
        "incasseren": "hier: het verlies zelf dragen",
        "prijsgevoelig": "snel afhaken als iets duurder wordt",
        "prijsvoordeel": "goedkoper zijn dan een ander"
      },
      "extraZin": "",
      "label": "We rekenen met 12%. Dit nieuwe tarief geldt sinds 1 maart 2026.",
      "afloop": "Ingevoerd op 1 maart 2026, van 6% naar 12%.",
      "luistertip": "Liever luisteren? Klik op de pagina van VRT op Artikel luisteren."
    },
    "pukkelpop": {
      "titel": "Pukkelpop communiceert 2 tarieven bij de ticketverkoop",
      "bron": "VRT NWS",
      "datum": "2026-02-11",
      "link": "https://www.vrt.be/vrtnws/nl/2026/02/10/pukkelpop-ticketprijs-stijgt-en-dubbel-tarief-afhankelijk-van-bt/",
      "aanmelden": false,
      "filmpje": false,
      "inEenZin": "Pukkelpop toont twee ticketprijzen, omdat nog niet zeker is hoeveel btw erop komt.",
      "korteTekst": "Pukkelpop verkocht in februari 2026 tickets met twee prijzen. Een dagticket kostte € 134 met 6% btw, of € 142 met 12% btw. Het festival wist nog niet welk tarief er zou komen. De regering wilde meer btw op tickets, om meer geld binnen te krijgen. Komt er meer btw op een ticket, dan betaalt de bezoeker meer.",
      "geluid": "",
      "woorden": {
        "communiceren": "laten weten",
        "op de helling staan": "niet meer zeker zijn",
        "juridische basis": "steun in de wet",
        "ongeacht": "wat er ook gebeurt"
      },
      "extraZin": "",
      "label": "We rekenen met 6%. De verhoging naar 12% uit het nieuws ging niet door voor festivaltickets. Enkel een losse camping staat sinds 1 maart 2026 op 12%.",
      "afloop": "Niet ingevoerd voor festivaltickets. Die staan nog op 6%.",
      "luistertip": ""
    }
  },
  "tariefwijzer": {
    "standVanZaken": "december 2026",
    "tarieven": {
      "0": [
        "Krant",
        "Nieuwsweekblad (algemeen nieuws, minstens 48 keer per jaar)"
      ],
      "6": [
        "Brood",
        "Groenten en fruit",
        "Melk",
        "Fles frisdrank uit de supermarkt",
        "Frieten of pizza om mee te nemen",
        "Boek",
        "Maandblad",
        "Ticket voor een concert, festival of bioscoop",
        "Treinticket",
        "Geneesmiddelen",
        "Fiets of schoenen laten herstellen (werkuren)"
      ],
      "12": [
        "Eten op restaurant of in de frituur, met bediening",
        "Hotelovernachting",
        "Camping"
      ],
      "21": [
        "Kleding",
        "Schoenen",
        "Smartphone",
        "Game",
        "Meubels",
        "Fiets",
        "Fietshelm",
        "Koffer",
        "Kapper",
        "Cola of ander drankje bij je maaltijd ter plaatse",
        "Bier en wijn"
      ]
    }
  },
  "unizoOpdracht": {
    "tonen": true,
    "link": "https://www.unizo.be/advies/welke-btw-tarieven-moet-u-toepassen"
  },
  "terzake": {
    "link": "https://www.vrt.be/vrtnws/nl/kijk/2026/02/26/is-het-nu-6-12-of-21-procent-btw-terzake-test-politici-op-kenn?autoplay=false"
  }
}
);
