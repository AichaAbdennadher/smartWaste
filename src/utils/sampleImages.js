function encodeSvg(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

export const SAMPLE_SCENES = {
  urbanStreet: {
    id: 'sample-urban-street',
    title: 'Trottoir urbain — Mélange recyclable & résiduel',
    location: 'Secteur Centre-Ville · Zone Nord',
    description: 'Bouteilles PET, canette aluminium, carton écrasé et reste organique.',
    imageUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e2e8f0"/>
            <stop offset="42%" stop-color="#cbd5e1"/>
            <stop offset="43%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#64748b"/>
          </linearGradient>
          <linearGradient id="pet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.78"/>
          </linearGradient>
          <linearGradient id="can" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#e2e8f0"/>
            <stop offset="50%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#475569"/>
          </linearGradient>
        </defs>
        <rect width="800" height="500" fill="url(#bg1)"/>
        <!-- Sidewalk curb & pavement tiles -->
        <line x1="0" y1="215" x2="800" y2="215" stroke="#475569" stroke-width="5"/>
        <line x1="200" y1="215" x2="110" y2="500" stroke="#475569" stroke-opacity="0.3" stroke-width="2"/>
        <line x1="420" y1="215" x2="410" y2="500" stroke="#475569" stroke-opacity="0.3" stroke-width="2"/>
        <line x1="630" y1="215" x2="720" y2="500" stroke="#475569" stroke-opacity="0.3" stroke-width="2"/>
        <!-- Subtle wall texture -->
        <rect x="0" y="0" width="800" height="212" fill="#f1f5f9" fill-opacity="0.45"/>
        <!-- Shadows -->
        <ellipse cx="185" cy="360" rx="68" ry="18" fill="#1e293b" fill-opacity="0.24"/>
        <ellipse cx="365" cy="390" rx="52" ry="15" fill="#1e293b" fill-opacity="0.25"/>
        <ellipse cx="565" cy="340" rx="95" ry="22" fill="#1e293b" fill-opacity="0.22"/>
        <ellipse cx="675" cy="430" rx="55" ry="14" fill="#1e293b" fill-opacity="0.22"/>

        <!-- 1. Plastic PET Bottle (left: x 115..255, y 250..365) -->
        <g transform="translate(120,255) rotate(-18 65 55)">
          <rect x="28" y="25" width="95" height="52" rx="14" fill="url(#pet)" stroke="#0284c7" stroke-width="2.5"/>
          <rect x="52" y="25" width="38" height="52" fill="#0ea5e9" fill-opacity="0.55"/>
          <rect x="123" y="38" width="18" height="26" rx="4" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
          <rect x="139" y="36" width="11" height="30" rx="3" fill="#0369a1"/>
        </g>

        <!-- 2. Aluminum Can (center-left: x 310..420, y 300..405) -->
        <g transform="translate(322,305) rotate(12 45 45)">
          <rect x="15" y="12" width="56" height="82" rx="8" fill="url(#can)" stroke="#334155" stroke-width="2"/>
          <rect x="15" y="30" width="56" height="34" fill="#ef4444" fill-opacity="0.82"/>
          <ellipse cx="43" cy="14" rx="26" ry="7" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
          <path d="M22 65 L64 56" stroke="#ffffff" stroke-opacity="0.6" stroke-width="3"/>
        </g>

        <!-- 3. Cardboard Box (right: x 465..670, y 225..355) -->
        <g transform="translate(472,232)">
          <polygon points="10,48 125,18 188,52 72,92" fill="#d97706" stroke="#92400e" stroke-width="2.5"/>
          <polygon points="10,48 72,92 72,120 10,82" fill="#b45309" stroke="#78350f" stroke-width="2"/>
          <polygon points="72,92 188,52 188,82 72,120" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>
          <line x1="45" y1="39" x2="152" y2="66" stroke="#fef3c7" stroke-width="4" stroke-opacity="0.7"/>
        </g>

        <!-- 4. Organic peel/waste (bottom-right: x 615..735, y 370..450) -->
        <g transform="translate(625,375)">
          <path d="M12,55 C28,12 78,10 96,46 C76,42 52,50 38,62 Z" fill="#a3e635" stroke="#4d7c0f" stroke-width="2.5"/>
          <path d="M26,52 C42,26 68,26 84,48 C64,54 44,58 26,52 Z" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
          <circle cx="52" cy="40" r="5" fill="#713f12" fill-opacity="0.55"/>
        </g>
      </svg>
    `),
  },

  hazardousSite: {
    id: 'sample-hazardous-site',
    title: 'Dépôt sauvage — Alerte déchets dangereux',
    location: 'Zone Industrielle Sud · Parcelle B4',
    description: 'Bidon chimique fissuré, batterie lithium-ion, verre brisé et plastique souillé.',
    imageUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
        <defs>
          <linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#d6d3d1"/>
            <stop offset="38%" stop-color="#a8a29e"/>
            <stop offset="39%" stop-color="#78716c"/>
            <stop offset="100%" stop-color="#44403c"/>
          </linearGradient>
        </defs>
        <rect width="800" height="500" fill="url(#bg2)"/>
        <!-- Ground gravel speckles -->
        <circle cx="140" cy="430" r="4" fill="#292524" fill-opacity="0.35"/>
        <circle cx="490" cy="450" r="5" fill="#292524" fill-opacity="0.3"/>
        <circle cx="710" cy="390" r="4" fill="#292524" fill-opacity="0.3"/>
        <!-- Chemical spill puddle -->
        <ellipse cx="265" cy="395" rx="115" ry="26" fill="#991b1b" fill-opacity="0.35"/>
        <ellipse cx="520" cy="395" rx="68" ry="18" fill="#1c1917" fill-opacity="0.3"/>
        <ellipse cx="660" cy="355" rx="58" ry="16" fill="#1c1917" fill-opacity="0.26"/>

        <!-- 1. Chemical Drum / Bidon (left: x 145..340, y 175..395) -->
        <g transform="translate(155,180)">
          <rect x="20" y="25" width="145" height="175" rx="18" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/>
          <rect x="58" y="4" width="68" height="24" rx="6" fill="#991b1b" stroke="#7f1d1d" stroke-width="2.5"/>
          <rect x="34" y="70" width="117" height="72" rx="6" fill="#fef2f2" stroke="#fca5a5" stroke-width="2"/>
          <polygon points="92,82 118,128 66,128" fill="#facc15" stroke="#b45309" stroke-width="2.5"/>
          <text x="92" y="121" text-anchor="middle" font-size="24" font-weight="bold" fill="#78350f">!</text>
          <!-- Crack -->
          <path d="M135,145 L122,168 L138,185" fill="none" stroke="#450a0a" stroke-width="3"/>
        </g>

        <!-- 2. Lithium-ion Battery Pack (center: x 435..595, y 285..405) -->
        <g transform="translate(445,295)">
          <rect x="10" y="18" width="132" height="78" rx="10" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
          <rect x="26" y="6" width="24" height="14" rx="3" fill="#ef4444"/>
          <rect x="102" y="6" width="24" height="14" rx="3" fill="#94a3b8"/>
          <path d="M78,34 L64,58 L77,58 L71,82 L92,52 L78,52 Z" fill="#facc15"/>
        </g>

        <!-- 3. Broken Green Glass Bottle (right: x 600..730, y 250..365) -->
        <g transform="translate(610,255) rotate(22 50 50)">
          <path d="M22,20 L65,20 L74,45 L62,55 L76,78 L50,86 L24,78 L32,52 Z" fill="#10b981" fill-opacity="0.78" stroke="#065f46" stroke-width="2.5"/>
          <polygon points="82,66 104,76 86,90" fill="#34d399" fill-opacity="0.75" stroke="#065f46" stroke-width="2"/>
        </g>

        <!-- 4. Crushed Plastic Bag (bottom-left: x 55..175, y 340..445) -->
        <g transform="translate(62,345)">
          <path d="M15,45 Q35,10 68,22 Q105,12 102,55 Q92,88 45,86 Q8,80 15,45 Z" fill="#e0f2fe" fill-opacity="0.82" stroke="#0284c7" stroke-width="2"/>
          <path d="M35,38 Q55,54 78,42" fill="none" stroke="#7dd3fc" stroke-width="2.5"/>
        </g>
      </svg>
    `),
  },

  recyclingStation: {
    id: 'sample-recycling-station',
    title: 'Point de collecte — Emballages triés',
    location: 'Éco-Campus · Station Est',
    description: 'Bouteilles en verre, bocaux, boîtes de conserve et cartons propres.',
    imageUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
        <defs>
          <linearGradient id="bg3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ecfdf5"/>
            <stop offset="48%" stop-color="#d1fae5"/>
            <stop offset="49%" stop-color="#e2e8f0"/>
            <stop offset="100%" stop-color="#cbd5e1"/>
          </linearGradient>
        </defs>
        <rect width="800" height="500" fill="url(#bg3)"/>
        <!-- Sorting table -->
        <rect x="40" y="240" width="720" height="210" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>

        <!-- 1. Glass Bottle (left: x 105..210, y 155..385) -->
        <g transform="translate(115,165)">
          <rect x="30" y="0" width="24" height="58" rx="6" fill="#059669" fill-opacity="0.82" stroke="#065f46" stroke-width="2.5"/>
          <path d="M30,55 Q10,75 10,105 L10,195 Q10,208 24,208 L60,208 Q74,208 74,195 L74,105 Q74,75 54,55 Z" fill="#10b981" fill-opacity="0.72" stroke="#065f46" stroke-width="2.5"/>
          <rect x="18" y="112" width="48" height="44" rx="4" fill="#ffffff" fill-opacity="0.85"/>
        </g>

        <!-- 2. Glass Jar (center-left: x 240..365, y 235..385) -->
        <g transform="translate(248,245)">
          <rect x="16" y="0" width="76" height="18" rx="4" fill="#d97706" stroke="#92400e" stroke-width="2"/>
          <rect x="10" y="18" width="88" height="114" rx="16" fill="#a7f3d0" fill-opacity="0.62" stroke="#059669" stroke-width="2.5"/>
          <rect x="22" y="54" width="64" height="36" rx="4" fill="#ffffff" fill-opacity="0.8"/>
        </g>

        <!-- 3. Steel Tin Can (center-right: x 410..525, y 250..385) -->
        <g transform="translate(418,258)">
          <rect x="8" y="12" width="88" height="106" rx="8" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/>
          <line x1="8" y1="36" x2="96" y2="36" stroke="#64748b" stroke-width="2"/>
          <line x1="8" y1="62" x2="96" y2="62" stroke="#64748b" stroke-width="2"/>
          <line x1="8" y1="88" x2="96" y2="88" stroke="#64748b" stroke-width="2"/>
          <ellipse cx="52" cy="12" rx="44" ry="9" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
        </g>

        <!-- 4. Stacked Paper & Cardboard (right: x 555..725, y 245..390) -->
        <g transform="translate(562,255)">
          <rect x="8" y="65" width="144" height="58" rx="6" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
          <rect x="16" y="34" width="128" height="34" rx="4" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
          <rect x="26" y="8" width="108" height="28" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        </g>
      </svg>
    `),
  },
}

export const SAMPLE_PRESET_LIST = Object.values(SAMPLE_SCENES)
