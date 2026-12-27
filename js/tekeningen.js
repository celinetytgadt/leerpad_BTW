/* Tekeningen in de huisstijlkleuren. Vaste SVG, zonder invoer van buitenaf. */
"use strict";
const TEKENING = {
  frietjes: ["Een zakje frietjes", "0 0 240 150", `
    <circle cx="120" cy="78" r="66" fill="#e9eaf7"/>
    <g fill="#fff" stroke="#000791" stroke-width="3" stroke-linejoin="round">
      <path d="M84 72l-9-42 11-2 10 44z"/><path d="M98 72l-5-54 12 0 4 54z"/><path d="M114 72l1-46 12 1-2 45z"/><path d="M128 72l7-55 12 2-8 53z"/><path d="M143 74l13-41 11 4-14 40z"/><path d="M106 74l-1-30 11 0 1 30zM135 74l0-32 11 0 0 32z"/>
    </g>
    <path d="M74 66q46 20 92 0l-14 72q-32 8-64 0z" fill="#ff4435" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <path d="M96 73l6 68M120 76v67M144 73l-6 68" stroke="#fff" stroke-width="7"/>
    <path d="M74 66q46 20 92 0l-14 72q-32 8-64 0z" fill="none" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <path d="M185 40q-6-7 0-14t0-14M199 46q-6-7 0-14t0-14" fill="none" stroke="#000791" stroke-width="3" stroke-linecap="round"/>`],
  hotel: ["Een tent onder de sterren", "0 0 240 150", `
    <circle cx="120" cy="78" r="66" fill="#e9eaf7"/>
    <path d="M164 24a17 17 0 1 0 14 27 15 15 0 0 1-14-27z" fill="#fff" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#000791"><path d="M66 38l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M100 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><circle cx="140" cy="26" r="2.5"/><circle cx="48" cy="66" r="2.5"/><circle cx="196" cy="72" r="2.5"/></g>
    <path d="M20 128h200" stroke="#000791" stroke-width="3" stroke-linecap="round"/>
    <path d="M120 46l62 82H58z" fill="#00d183" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <path d="M120 46l26 82H94z" fill="#fff" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <path d="M120 46v82l-12 0q10-30 12-82z" fill="#000791"/>
    <path d="M120 46l-5-11M120 46l5-11M58 128l-16 6M182 128l16 6" stroke="#000791" stroke-width="3" stroke-linecap="round"/>`],
  pukkelpop: ["Een zanger op het hoofdpodium van een festival", "0 0 240 150", `
    <path d="M22 122V22h196v100z" fill="#e9eaf7" stroke="#000791" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 22h196v13H22z" fill="#000791"/><path d="M28 34l8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11 8 11 8-11" fill="none" stroke="#fff" stroke-width="1.5"/>
    <path d="M62 37L88 106h64l26-69z" fill="#fff" opacity=".75"/><path d="M62 37l70 69H98zM178 37l-70 69h34z" fill="#00d183" opacity=".45"/>
    <g fill="#ff4435" stroke="#000791" stroke-width="2.5"><circle cx="62" cy="40" r="6"/><circle cx="120" cy="40" r="6"/><circle cx="178" cy="40" r="6"/></g>
    <g fill="#fff" stroke="#000791" stroke-width="3"><path d="M30 66h24v40H30zM186 66h24v40h-24z"/><circle cx="42" cy="78" r="5"/><circle cx="42" cy="94" r="8"/><circle cx="198" cy="78" r="5"/><circle cx="198" cy="94" r="8"/></g>
    <path d="M22 106h196v16H22z" fill="#000791"/>
    <g stroke="#000791" stroke-linecap="round" stroke-linejoin="round"><path d="M115 88l-7 18M124 88l8 18" stroke-width="7"/><path d="M111 68h17l-2 23h-13z" fill="#ff4435" stroke-width="3"/><path d="M127 71l17-15" stroke-width="5"/><path d="M112 71l-9 5 6-15" fill="none" stroke-width="5"/><circle cx="119" cy="57" r="9" fill="#fff" stroke-width="3"/><path d="M110 55q3-12 14-8 6 2 5 8-10-5-19 0z" fill="#000791" stroke-width="1"/><path d="M108 60l-6-3" stroke-width="5"/></g>
    <g fill="#000791" stroke="#fff" stroke-width="1.5"><circle cx="34" cy="138" r="10"/><circle cx="62" cy="142" r="10"/><circle cx="92" cy="138" r="10"/><circle cx="121" cy="143" r="10"/><circle cx="150" cy="138" r="10"/><circle cx="180" cy="142" r="10"/><circle cx="208" cy="138" r="10"/></g>
    <path d="M48 138l-4-19M76 140l5-20M106 138l-4-18M136 140l5-20M166 138l-3-18M194 140l4-20" stroke="#000791" stroke-width="5" stroke-linecap="round"/>`],
  start: ["Een vrolijk kasticket met een idee, naast een robot die ligt te slapen", "0 0 420 270", `
    <ellipse cx="210" cy="150" rx="198" ry="108" fill="#e9eaf7"/>
    <path d="M22 238h376" stroke="#000791" stroke-width="4" stroke-linecap="round"/>
    <g stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M116 206v28h-14M154 206v28h14" fill="none"/>
      <path d="M84 60l10-9 10 9 10-9 10 9 11-9 10 9 10-9 10 9 11-9 10 9v146l-10 8-11-8-10 8-10-8-10 8-11-8-10 8-10-8-10 8-10-8z" fill="#fff"/>
      <path d="M84 140q-24 4-26 30M186 132q24-10 26-40" fill="none"/>
    </g>
    <g fill="#000791"><circle cx="118" cy="92" r="6"/><circle cx="152" cy="92" r="6"/></g>
    <path d="M116 108q19 20 38 0" fill="none" stroke="#000791" stroke-width="4" stroke-linecap="round"/>
    <rect x="98" y="136" width="74" height="13" rx="4" fill="#e3faf1" stroke="#00d183" stroke-width="3"/><rect x="98" y="156" width="74" height="13" rx="4" fill="#ffece9" stroke="#ff4435" stroke-width="3"/><rect x="98" y="176" width="74" height="13" rx="4" fill="#e9eaf7" stroke="#000791" stroke-width="3"/>
    <g stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M203 76q-17-12-13-30 5-18 23-18t23 18q4 18-13 30z" fill="#fff"/><path d="M204 84h18M207 92h12" /><path d="M206 74l-5-22 12 7 12-7-5 22" fill="none" stroke="#00d183"/><path d="M213 16V7M243 28l7-6M183 28l-7-6M249 52h9" /></g>
    <g stroke="#000791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <rect x="306" y="182" width="78" height="52" rx="10" fill="#fff"/><path d="M322 198h30M322 212h18" stroke="#ff4435"/><circle cx="366" cy="206" r="6" fill="#00d183"/>
      <path d="M384 222h12v12M318 234v-4" fill="none"/><path d="M306 206h-12" />
      <rect x="236" y="168" width="60" height="50" rx="12" fill="#fff" transform="rotate(-14 266 193)"/><path d="M249 197q5 5 11 1M272 191q6 4 11-2M260 211q6-4 12-3" fill="none"/><path d="M255 170l-5-15" /><circle cx="249" cy="150" r="5" fill="#ff4435"/>
      <path d="M232 230q36-14 72 2" fill="none"/>
    </g>
    <g fill="none" stroke="#000791" stroke-linecap="round" stroke-linejoin="round"><path d="M292 146h12l-12 14h12" stroke-width="3.5"/><path d="M314 118h16l-16 18h16" stroke-width="4"/><path d="M342 82h21l-21 24h21" stroke-width="4.5"/></g>`],
};
function tekening(naam, klas = "") {
  const [alt, vak, inhoud] = TEKENING[naam], t = document.createElement("template");
  t.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vak}" role="img" class="tekening ${klas}">${inhoud}</svg>`;
  const el = t.content.firstChild; el.setAttribute("aria-label", alt);
  return el;
}
