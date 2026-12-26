// One paint library keeps clay lighting consistent from the pot to the smallest stamp.
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')
function flower(id, paint, count, width) {
  return `<g id="${id}">
    ${repeat(count, (i) => `<ellipse transform="rotate(${(360 * i) / count})" cy="-15" rx="${width}" ry="15.5" fill="url(#${paint})"/>`)}
    <circle r="10" fill="url(#gold)"/>
    ${repeat(9, (i) => `<circle transform="rotate(${i * 40})" cy="-6.6" r="1.1" fill="#b4661e" opacity=".38"/>`)}
  </g>`
}
const paints = {
  pink: ['#ffe2d9', '#ff9fae', '#df5b76'],
  butter: ['#fffbcb', '#ffda64', '#e28d27'],
  milk: ['#fffff4', '#fff7db', '#daba8b'],
  lilac: ['#fff2ff', '#beaff6', '#725aa7'],
  gold: ['#fff2ad', '#ffc744', '#d87c1e'],
  green: ['#e0e993', '#84b85c', '#357044'],
  terra: ['#ffd5ad', '#ee956e', '#b35441'],
  blue: ['#dbeeff', '#80b0cd', '#44659c'],
  glaze: ['#bcb8ee', '#7775a3', '#3d4067'],
  waxred: ['#fa936f', '#d85341', '#873132'],
  forest: ['#78a687', '#387450', '#1a4031'],
  ink: ['#70524a', '#523831', '#2d2427'],
}
const gradients = Object.entries(paints)
  .map(
    ([id, [light, body, edge]]) =>
      `<radialGradient id="${id}" cx=".32" cy=".19" r=".88"><stop stop-color="${light}"/><stop offset=".58" stop-color="${body}"/><stop offset="1" stop-color="${edge}"/></radialGradient>`,
  )
  .join('')
const sprigs = repeat(
  5,
  (i) => `<g transform="translate(${[65, 142, 224, 308, 398][i]} 195) rotate(${[-12, -5, 3, 6, 16][i]})">
  <g class="shoot" style="--i:${i}">
    <path d="M0 0Q-14 -48 0 -${[92, 134, 112, 146, 94][i]}" stroke="#50774c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <use href="#leaf" transform="translate(-5 -39) scale(.56)"/>
    <use href="#leaf" transform="translate(-4 -24) scale(-.47 .47)"/>
    <use href="#${['daisy', 'cosmos', 'sun', 'rose', 'daisy'][i]}" transform="translate(0 -${[92, 134, 112, 146, 94][i]}) rotate(${i * 25}) scale(${[0.88, 1.23, 1.34, 1.18, 0.9][i]})"/>
  </g></g>`,
)
const art = `<svg width="0" height="0" class="palette" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<defs>
${gradients}
<linearGradient id="paper-tone" x2=".18" y2="1"><stop stop-color="var(--light)"/><stop offset="1" stop-color="var(--deep)"/></linearGradient>
<linearGradient id="lip" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="smudge" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="4"/></filter>
<pattern id="check" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M0 6H25M6 0V25" stroke="#df795c" stroke-width="12" opacity=".27"/></pattern>
<pattern id="stars" width="70" height="55" patternUnits="userSpaceOnUse"><circle cx="8" cy="17" r="1.5" fill="#efcc85"/><path d="M50 28l1 5 4 1-4 1-1 5-1-5-4-1 4-1z" fill="#ffdf9f"/></pattern>
${flower('rose', 'pink', 6, 11)}
${flower('daisy', 'milk', 9, 7)}
${flower('sun', 'butter', 12, 6)}
${flower('cosmos', 'lilac', 7, 10)}
<g id="bloom"><use href="#rose" class="post"/><use href="#daisy" class="picnic"/><use href="#cosmos" class="night"/></g>
<path id="star" d="M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10" fill="#efb742"/>
<g id="ground">
  <ellipse cx="178" cy="250" rx="125" ry="10" fill="#5e3927" opacity=".16" filter="url(#smudge)"/>
  <ellipse cx="175" cy="249" rx="66" ry="8" fill="#523323" opacity=".2"/>
  <use href="#daisy" transform="translate(74 242) rotate(-8) scale(.54 .38)"/>
  <ellipse cx="101" cy="251" rx="8" ry="4" fill="url(#pink)" transform="rotate(-14 101 251)"/>
  <use href="#bloom" transform="translate(258 247) rotate(15) scale(.57 .39)"/>
  <ellipse cx="289" cy="243" rx="6" ry="3" fill="url(#gold)"/>
</g>
<g id="pot">
  <path d="M102 166Q100 231 133 245Q175 261 219 245Q249 232 248 166Z" fill="var(--pot)"/>
  <path class="picnic" d="M117 228Q175 242 233 228M124 236Q175 250 226 236" stroke="#fff5db" stroke-width="4" fill="none"/>
  <path class="night" d="M118 222Q175 243 232 222" stroke="#f5c082" stroke-width="2" fill="none"/>
  <path d="M102 175Q168 206 248 175L247 187Q180 216 103 187Z" fill="#57241f" opacity=".15"/>
  <path d="M96 158C97 130 254 130 255 158V173C255 200 96 200 96 173Z" fill="var(--pot)"/>
  <ellipse cx="175" cy="157" rx="79" ry="18" fill="url(#lip)"/>
  <ellipse cx="175" cy="157" rx="69" ry="13" fill="#8c4c36"/>
  <ellipse cx="175" cy="160" rx="64" ry="10" fill="#693d2d"/>
  <path d="M111 179Q126 184 145 184" stroke="#fff9e8" opacity=".54" stroke-width="4" stroke-linecap="round" fill="none"/>
  <g fill="#73382d" opacity=".22"><circle cx="118" cy="196" r="2"/><circle cx="123" cy="200" r="1.2"/><circle cx="214" cy="231" r="1.7"/><circle cx="220" cy="227" r="1"/></g>
</g>
<g id="face">
  <g fill="#f56e69" opacity=".68"><ellipse cx="142" cy="220" rx="8" ry="4"/><ellipse cx="208" cy="220" rx="8" ry="4"/></g>
  <g class="day" fill="#432c2a"><ellipse cx="152" cy="212" rx="4" ry="5.5"/><ellipse cx="198" cy="212" rx="4" ry="5.5"/>
  <g fill="white"><circle cx="151" cy="210" r="1.4"/><circle cx="197" cy="210" r="1.4"/></g></g>
  <g stroke="#482d28" stroke-linecap="round" fill="none" stroke-width="3.2">
    <path class="night" d="M146 212q6 7 12 0m34 0q6 7 12 0"/>
    <path d="M169 216q6 8 12 0"/>
  </g>
</g>
<g id="leaf">
  <path d="M0 0C-33 11-77-12-81-47Q-21-60 0 0" fill="url(#green)"/>
  <path d="M-58-36Q-18-20 0 0" fill="none" stroke="#326932" stroke-opacity=".46" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M-63-42Q-45-45-30-35" fill="none" stroke="#f6f8b2" stroke-opacity=".52" stroke-width="4" stroke-linecap="round"/>
</g>
<path id="stalk" d="M177 158Q182 135 166 109Q158 97 162 65" stroke="#568246" stroke-linecap="round" stroke-width="9" fill="none"/>
<g id="foliage">
  <use href="#leaf" transform="translate(172 124) rotate(-4) scale(1.12 1)"/>
  <use href="#leaf" transform="translate(177 143) rotate(-8) scale(-1.05 1.08)"/>
</g>
<g id="bud">
  <ellipse cy="-6" rx="25" ry="32" fill="var(--bud)"/>
  <path d="M-30-17Q-4-11 1 15Q8-11 30-17C33 36-30 40-30-17" fill="var(--bud)"/>
  <path d="M-22 14Q-14 13 0 23Q12 13 22 14Q13 31 0 30Q-14 30-22 14" fill="url(#green)"/>
</g>
<g id="bee">
  <path class="trail" d="M280 74C321 76 325 47 311 52C289 60 337 93 334 114" stroke="var(--flight)" fill="none" stroke-width="1.7" stroke-dasharray="3 6" stroke-linecap="round"/>
  <g transform="translate(267 65) rotate(15)">
    <g fill="#fffbec" stroke="#dfd4b6"><ellipse cy="-18" rx="9" ry="14" transform="rotate(-18)"/><ellipse cy="-17" rx="9" ry="13" transform="rotate(30)"/></g>
    <ellipse rx="26" ry="18" fill="url(#gold)"/>
    <path d="M0-17Q10-1 0 17M14-14Q22 0 14 14" stroke="url(#ink)" stroke-width="7" fill="none"/>
    <circle cx="-17" cy="1" r="14" fill="url(#gold)"/>
    <circle class="day" cx="-22" cy="-1" r="2.6" fill="#452b22"/>
    <path class="night" d="M-26-1q4 5 8 0" stroke="#452b22" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <ellipse cx="-18" cy="5" rx="4.5" ry="2.2" fill="#ed9373"/>
    <path d="M-22-10Q-27-22-33-17" stroke="#463126" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <g class="hat" transform="translate(-20 -12) rotate(-20)"><path d="M-14 1C-15-23 13-25 14 1Z" fill="url(#pink)"/><ellipse rx="18" ry="4" fill="url(#pink)"/></g>
  </g>
</g>
<g id="sparks"><use href="#star" x="76" y="49"/><use href="#star" transform="translate(60 62) scale(.52)"/><use href="#star" x="278" y="133"/></g>
<g id="stamp">
  <g transform="rotate(8 91 42)">
    <rect x="62" y="8" width="57" height="68" fill="var(--border)" stroke="var(--border)" stroke-width="6" stroke-dasharray="4 3"/>
    <rect x="67" y="13" width="47" height="58" fill="var(--stamp)"/>
    <path d="M91 61Q91 44 87 36" stroke="#587754" stroke-width="3" fill="none"/>
    <use href="#leaf" transform="translate(90 56) scale(.18)"/><use href="#leaf" transform="translate(91 60) scale(-.2 .22)"/>
    <use href="#bloom" transform="translate(88 35) rotate(-12) scale(.59)"/>
  </g>
  <g stroke="var(--print)" fill="none" opacity=".55" stroke-width="1.2">
    <circle cx="52" cy="50" r="18"/><circle cx="52" cy="50" r="14"/>
    ${repeat(3, (i) => `<path d="M4 ${45 + i * 6}q9-6 17-2t15 0"/>`)}
  </g>
  <path d="M52 55C35 45 51 39 52 48C54 39 68 45 52 55" fill="var(--print)" opacity=".53"/>
</g>
<g id="mini"><rect x="2" y="4" width="56" height="38" rx="5" fill="url(#paper-tone)" stroke="var(--seam)" stroke-width="2"/><path d="M3 6L30 28L57 6" stroke="var(--seam)" stroke-width="2" fill="none"/><circle cx="30" cy="25" r="8" fill="var(--wax)"/></g>
<g id="parcel-back">
  <ellipse cx="250" cy="318" rx="176" ry="14" filter="url(#smudge)" opacity=".15" fill="#38221a"/>
  <rect x="49" y="93" width="402" height="230" rx="9" fill="var(--seam)"/>
</g>
<g id="tucked">
  <rect x="66" y="104" width="368" height="194" rx="5" fill="#fffaed"/>
  <use href="#leaf" transform="translate(176 112) rotate(4) scale(1.4)"/>
  <use href="#leaf" transform="translate(309 117) rotate(-8) scale(-1.35 1)"/>
  <use href="#bloom" transform="translate(173 82) rotate(-18) scale(1.95)"/>
  <use href="#sun" transform="translate(263 70) rotate(6) scale(1.74)"/>
  <use href="#daisy" transform="translate(339 82) rotate(22) scale(1.32)"/>
</g>
<g id="pocket">
  <rect x="50" y="94" width="400" height="228" rx="8" fill="url(#paper-tone)"/>
  <path d="M53 318L239 173Q250 164 261 173L447 318" fill="url(#paper-tone)" stroke="var(--seam)" stroke-width="1.5"/>
  <rect class="picnic" x="50" y="94" width="400" height="228" rx="8" fill="url(#check)"/>
  <rect class="night" x="50" y="94" width="400" height="228" rx="8" fill="url(#stars)"/>
  <path d="M61 310H439" stroke="var(--seam)" stroke-width="1.2" stroke-dasharray="3 4"/>
  <use href="#star" x="86" y="264"/><use href="#star" x="413" y="266"/>
</g>
<g id="fold">
  <path d="M52 95H448L263 236Q250 246 237 236Z" fill="url(#paper-tone)" stroke="var(--seam)" stroke-width="1.6"/>
  <path d="M84 106H416L250 229Z" fill="none" stroke="var(--seam)" stroke-dasharray="4 4"/>
  <use href="#star" x="250" y="135"/>
</g>
<g id="wax" transform="translate(250 219)">
  <circle r="43" cy="4" fill="#522019" opacity=".24"/>
  <path d="M-39-16C-33-34-15-44 0-41S34-36 40-13S40 25 22 35S-17 48-31 29S-48 3-39-16" fill="var(--wax)"/>
  <circle r="35" fill="none" stroke="#fff1b7" stroke-width="2" opacity=".46"/>
  <use href="#bloom" transform="rotate(-10) scale(.89)"/>
</g>
<g id="valley">
  <path d="M0 50Q160 47 318 180T688 210T1200 70V320H0Z" fill="#686c9c"/>
  <path d="M0 130Q200 122 430 220T820 247T1200 135V320H0Z" fill="#454e7b"/>
  <path d="M0 197Q200 209 440 272T901 275T1200 196V320H0Z" fill="#273451"/>
</g>
</defs></svg>`
document.querySelector('.scene').insertAdjacentHTML('afterbegin', art)
for (const svg of document.querySelectorAll('.meadow')) {
  svg.innerHTML = `<ellipse cx="230" cy="199" rx="195" ry="7" fill="#9ba96f" opacity=".18" filter="url(#smudge)"/>${sprigs}`
}
