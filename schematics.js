/**
 * ============================================================================
 * GLADSTONEOG // WHIMSICAL DUAL-LAYER CARTRIDGE ARTWORK
 * ============================================================================
 * Each of the 14 games has TWO bespoke vector worlds:
 *  1) getGameCoverArt(game, scope)  — Bright, playful Toybox Sticker-Art cover
 *  2) getGameSecretArt(game, scope) — Stylized Cloudflare Edge / Workers /
 *     Durable Objects / WebRTC architecture diagram revealed under liquid cursor
 * ============================================================================
 */

window.GAME_COVER_ART = {
  capsa: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-cps-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#34D399"/>
        <stop offset="100%" stop-color="#059669"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-cps-${s})"/>
    <ellipse cx="180" cy="96" rx="145" ry="62" fill="#10B981" stroke="#1B1917" stroke-width="2.5" stroke-dasharray="8 6"/>
    <circle cx="48" cy="34" r="10" fill="#FDE047" stroke="#1B1917" stroke-width="2"/>
    <circle cx="316" cy="38" r="8" fill="#FDA4AF" stroke="#1B1917" stroke-width="2"/>
    <circle cx="302" cy="126" r="11" fill="#FEF08A" stroke="#1B1917" stroke-width="2"/>
    <g transform="translate(180, 96)">
      <g transform="rotate(-24) translate(-72, -56)">
        <rect width="66" height="92" rx="10" fill="#FFFDF9" stroke="#1B1917" stroke-width="2.8"/>
        <text x="9" y="21" font-family="Bricolage Grotesque, sans-serif" font-size="15" font-weight="800" fill="#E11D48">A♥</text>
        <path d="M33 64 C16 50 18 35 28 35 C31 35 33 39 33 39 C33 39 35 35 38 35 C48 35 50 50 33 64Z" fill="#E11D48" stroke="#1B1917" stroke-width="2"/>
      </g>
      <g transform="rotate(-7) translate(-34, -66)">
        <rect width="68" height="94" rx="10" fill="#FEF9C3" stroke="#1B1917" stroke-width="2.8"/>
        <text x="9" y="21" font-family="Bricolage Grotesque, sans-serif" font-size="15" font-weight="800" fill="#EA580C">K♦</text>
        <polygon points="34,30 50,52 34,74 18,52" fill="#F97316" stroke="#1B1917" stroke-width="2.2"/>
        <circle cx="29" cy="50" r="2.2" fill="#1B1917"/><circle cx="39" cy="50" r="2.2" fill="#1B1917"/>
        <path d="M30 57 Q34 61 38 57" stroke="#1B1917" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g transform="rotate(14) translate(6, -60)">
        <rect width="70" height="96" rx="10" fill="#FFFFFF" stroke="#1B1917" stroke-width="3"/>
        <rect x="6" y="6" width="58" height="84" rx="6" fill="#FCE7F3" stroke="#E11D48" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text x="11" y="24" font-family="Bricolage Grotesque, sans-serif" font-size="16" font-weight="800" fill="#1B1917">2♠</text>
        <path d="M35 34 C49 48 51 60 35 58 C19 60 21 48 35 34Z" fill="#1B1917"/>
        <polygon points="35,54 41,68 29,68" fill="#1B1917"/>
        <polygon points="22,28 26,18 35,24 44,18 48,28" fill="#FACC15" stroke="#1B1917" stroke-width="2" stroke-linejoin="round"/>
      </g>
    </g>
    <g transform="translate(16, 118) rotate(-4)">
      <rect width="106" height="24" rx="12" fill="#FACC15" stroke="#1B1917" stroke-width="2.2"/>
      <text x="53" y="16" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="800" fill="#1B1917">BIG TWO 4P!</text>
    </g>
  </svg>`,

  slaythespire: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-sts-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFEDD5"/>
        <stop offset="55%" stop-color="#FDBA74"/>
        <stop offset="100%" stop-color="#F97316"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-sts-${s})"/>
    <circle cx="298" cy="40" r="24" fill="#FEF08A" stroke="#1B1917" stroke-width="2.5"/>
    <path d="M22 44 Q38 28 56 42 Q72 34 84 48 H16 Z" fill="#FFFDF9" stroke="#1B1917" stroke-width="2" stroke-linejoin="round"/>
    <g transform="translate(36, 20)">
      <polygon points="44,4 66,52 78,130 10,130 22,52" fill="#4338CA" stroke="#1B1917" stroke-width="2.8" stroke-linejoin="round"/>
      <polygon points="44,4 58,48 30,48" fill="#FACC15" stroke="#1B1917" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="44" cy="68" r="10" fill="#FB923C" stroke="#1B1917" stroke-width="2.2"/>
      <rect x="36" y="92" width="16" height="24" rx="8" fill="#FEF08A" stroke="#1B1917" stroke-width="2.2"/>
    </g>
    <g transform="translate(152, 114)">
      <circle r="22" fill="#FACC15" stroke="#1B1917" stroke-width="2.8"/>
      <circle r="15" fill="#FEF9C3"/>
      <text x="0" y="6" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-size="16" font-weight="800" fill="#1B1917">3/3</text>
    </g>
    <g transform="translate(216, 40)">
      <g transform="rotate(-14)">
        <rect x="-20" y="8" width="54" height="76" rx="9" fill="#FFFDF9" stroke="#1B1917" stroke-width="2.6"/>
        <rect x="-14" y="14" width="42" height="32" rx="5" fill="#EF4444" stroke="#1B1917" stroke-width="2"/>
        <path d="M7 22 L15 38 L-1 38 Z" fill="#FEF08A"/>
      </g>
      <g transform="translate(18, -4)">
        <rect width="56" height="78" rx="9" fill="#FFFDF9" stroke="#1B1917" stroke-width="2.8"/>
        <rect x="6" y="6" width="44" height="34" rx="5" fill="#10B981" stroke="#1B1917" stroke-width="2"/>
        <circle cx="28" cy="23" r="9" fill="#FEF08A" stroke="#1B1917" stroke-width="2"/>
        <line x1="12" y1="52" x2="44" y2="52" stroke="#1B1917" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="16" y1="62" x2="40" y2="62" stroke="#1B1917" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      </g>
      <g transform="rotate(14) translate(56, -4)">
        <rect width="54" height="76" rx="9" fill="#FFFDF9" stroke="#1B1917" stroke-width="2.6"/>
        <rect x="6" y="6" width="42" height="32" rx="5" fill="#38BDF8" stroke="#1B1917" stroke-width="2"/>
        <circle cx="27" cy="22" r="8" fill="#FFFFFF" stroke="#1B1917" stroke-width="2"/>
      </g>
    </g>
    <g transform="translate(148, 54)">
      <path d="M0 16 C-12 6 -10 -12 0 -22 C10 -12 12 6 0 16Z" fill="#EF4444" stroke="#1B1917" stroke-width="2.2"/>
      <path d="M0 12 C-6 6 -5 -4 0 -10 C5 -4 6 6 0 12Z" fill="#FEF08A"/>
    </g>
  </svg>`,

  ctr: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-ctr-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38BDF8"/>
        <stop offset="55%" stop-color="#BAE6FD"/>
        <stop offset="100%" stop-color="#FED7AA"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-ctr-${s})"/>
    <path d="M-10 132 Q110 74 210 104 T370 68 L370 168 L-10 168 Z" fill="#F97316" stroke="#1B1917" stroke-width="2.8"/>
    <path d="M-10 144 Q115 92 212 118 T370 88" stroke="#FEF08A" stroke-width="6" stroke-dasharray="14 10"/>
    <g transform="translate(232, 92) rotate(-14)">
      <polygon points="0,0 18,-10 18,10" fill="#22C55E" stroke="#1B1917" stroke-width="2"/>
      <polygon points="20,0 38,-10 38,10" fill="#FACC15" stroke="#1B1917" stroke-width="2"/>
      <polygon points="40,0 58,-10 58,10" fill="#38BDF8" stroke="#1B1917" stroke-width="2"/>
    </g>
    <g transform="translate(140, 86) rotate(-8)">
      <path d="M-54 -4 C-78 -14 -92 0 -72 8 C-90 14 -68 24 -52 10 Z" fill="#FACC15" stroke="#1B1917" stroke-width="2.2"/>
      <path d="M-54 0 C-68 -6 -72 4 -56 8 Z" fill="#EF4444"/>
      <rect x="-48" y="-14" width="96" height="32" rx="12" fill="#0284C7" stroke="#1B1917" stroke-width="2.8"/>
      <rect x="-24" y="-26" width="44" height="18" rx="8" fill="#FF5A00" stroke="#1B1917" stroke-width="2.5"/>
      <circle cx="0" cy="-28" r="14" fill="#F97316" stroke="#1B1917" stroke-width="2.6"/>
      <rect x="2" y="-33" width="12" height="8" rx="4" fill="#FEF08A" stroke="#1B1917" stroke-width="1.8"/>
      <circle cx="-30" cy="18" r="14" fill="#1B1917"/><circle cx="-30" cy="18" r="6" fill="#FACC15"/>
      <circle cx="30" cy="18" r="14" fill="#1B1917"/><circle cx="30" cy="18" r="6" fill="#FACC15"/>
    </g>
    <g transform="translate(306, 36)">
      <circle r="15" fill="#FB923C" stroke="#1B1917" stroke-width="2.4"/>
      <path d="M0 -15 Q8 -24 14 -16 Q6 -12 0 -15Z" fill="#22C55E" stroke="#1B1917" stroke-width="1.8"/>
    </g>
    <g transform="translate(26, 20) rotate(-10)">
      <rect width="36" height="24" rx="4" fill="#FFFFFF" stroke="#1B1917" stroke-width="2.2"/>
      <rect width="12" height="12" fill="#1B1917"/><rect x="24" width="12" height="12" fill="#1B1917"/>
      <rect x="12" y="12" width="12" height="12" fill="#1B1917"/>
    </g>
  </svg>`,

  gta3: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-gta-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FDE68A"/>
        <stop offset="60%" stop-color="#FDBA74"/>
        <stop offset="100%" stop-color="#99F6E4"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-gta-${s})"/>
    <g stroke="#1B1917" stroke-width="2.4" stroke-linejoin="round">
      <rect x="22" y="64" width="38" height="72" rx="6" fill="#64748B"/>
      <rect x="68" y="34" width="46" height="102" rx="6" fill="#0D9488"/>
      <rect x="122" y="52" width="42" height="84" rx="6" fill="#F59E0B"/>
      <path d="M174 134 L208 48 L242 134 M254 134 L288 48 L322 134" stroke="#E11D48" stroke-width="3.5"/>
      <path d="M174 102 Q248 56 322 102" stroke="#1B1917" stroke-width="2.5" stroke-dasharray="6 4"/>
      <rect x="-4" y="126" width="368" height="40" fill="#334155"/>
    </g>
    <g transform="translate(216, 114)">
      <rect x="-42" y="-12" width="84" height="24" rx="8" fill="#FACC15" stroke="#1B1917" stroke-width="2.6"/>
      <path d="M-24 -12 L-14 -26 H16 L26 -12 Z" fill="#FEF08A" stroke="#1B1917" stroke-width="2.4"/>
      <rect x="-8" y="-32" width="16" height="7" rx="3" fill="#FFFFFF" stroke="#1B1917" stroke-width="1.8"/>
      <circle cx="-24" cy="14" r="9" fill="#1B1917"/><circle cx="-24" cy="14" r="3.5" fill="#E2E8F0"/>
      <circle cx="24" cy="14" r="9" fill="#1B1917"/><circle cx="24" cy="14" r="3.5" fill="#E2E8F0"/>
    </g>
    <g transform="translate(230, 18)">
      <polygon points="10,0 13,7 20,7 14,12 16,19 10,15 4,19 6,12 0,7 7,7" fill="#FACC15" stroke="#1B1917" stroke-width="1.8"/>
      <polygon transform="translate(26,0)" points="10,0 13,7 20,7 14,12 16,19 10,15 4,19 6,12 0,7 7,7" fill="#FACC15" stroke="#1B1917" stroke-width="1.8"/>
      <polygon transform="translate(52,0)" points="10,0 13,7 20,7 14,12 16,19 10,15 4,19 6,12 0,7 7,7" fill="#EF4444" stroke="#1B1917" stroke-width="1.8"/>
      <polygon transform="translate(78,0)" points="10,0 13,7 20,7 14,12 16,19 10,15 4,19 6,12 0,7 7,7" fill="#FFFFFF" stroke="#1B1917" stroke-width="1.8"/>
    </g>
  </svg>`,

  emerald: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-pkm-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#A7F3D0"/>
        <stop offset="55%" stop-color="#34D399"/>
        <stop offset="100%" stop-color="#059669"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-pkm-${s})"/>
    <path d="M-10 42 Q90 12 180 54 T370 36" stroke="#FEF08A" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
    <g transform="translate(114, 84)">
      <circle r="44" fill="#FFFFFF" stroke="#1B1917" stroke-width="3.2"/>
      <path d="M-44 0 A44 44 0 0 1 44 0 Z" fill="#EF4444" stroke="#1B1917" stroke-width="3.2"/>
      <line x1="-44" y1="0" x2="44" y2="0" stroke="#1B1917" stroke-width="5"/>
      <circle r="14" fill="#FFFFFF" stroke="#1B1917" stroke-width="3.2"/>
      <circle r="6.5" fill="#10B981" stroke="#1B1917" stroke-width="2"/>
      <ellipse cx="-16" cy="-22" rx="10" ry="5" transform="rotate(-24 -16 -22)" fill="#FFFFFF" opacity="0.5"/>
    </g>
    <g transform="translate(256, 82)">
      <polygon points="0,-48 36,-18 36,18 0,48 -36,18 -36,-18" fill="#10B981" stroke="#1B1917" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="0,-48 36,-18 16,-10 0,-28" fill="#6EE7B7"/>
      <polygon points="0,-28 18,-10 18,10 0,28 -18,10 -18,-10" fill="#A7F3D0" stroke="#1B1917" stroke-width="2"/>
      <path d="M44 -34 L48 -44 L52 -34 L62 -30 L52 -26 L48 -16 L44 -26 L34 -30 Z" fill="#FEF08A" stroke="#1B1917" stroke-width="1.6"/>
    </g>
    <polyline points="164,84 176,72 186,94 198,74 210,84" stroke="#FEF08A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  metalslug: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-msl-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FEF3C7"/>
        <stop offset="60%" stop-color="#FDE68A"/>
        <stop offset="100%" stop-color="#FB923C"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-msl-${s})"/>
    <path d="M-4 128 Q90 96 190 126 T364 116 V168 H-4 Z" fill="#D97706" stroke="#1B1917" stroke-width="2.4"/>
    <g transform="translate(52, 46)" stroke="#1B1917" stroke-width="2.6" stroke-linejoin="round">
      <rect x="86" y="18" width="66" height="14" rx="5" fill="#F97316"/>
      <rect x="144" y="13" width="14" height="24" rx="4" fill="#1B1917"/>
      <path d="M26 42 C26 6 94 6 98 42 Z" fill="#84CC16"/>
      <rect x="46" y="6" width="26" height="12" rx="4" fill="#4D7C0F"/>
      <rect x="14" y="42" width="100" height="24" rx="8" fill="#BEF264"/>
      <rect x="6" y="62" width="118" height="28" rx="14" fill="#334155"/>
      <circle cx="26" cy="76" r="8" fill="#FACC15"/>
      <circle cx="52" cy="76" r="8" fill="#FACC15"/>
      <circle cx="78" cy="76" r="8" fill="#FACC15"/>
      <circle cx="104" cy="76" r="8" fill="#FACC15"/>
    </g>
    <g transform="translate(264, 68)">
      <polygon points="0,-34 10,-12 34,-18 18,2 34,22 10,14 0,34 -10,14 -34,22 -18,2 -34,-18 -10,-12" fill="#EF4444" stroke="#1B1917" stroke-width="2.4"/>
      <polygon points="0,-18 6,-6 18,-8 10,2 18,12 6,8 0,18 -6,8 -18,12 -10,2 -18,-8 -6,-6" fill="#FEF08A"/>
      <text x="0" y="4" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-size="11" font-weight="800" fill="#1B1917">POW!</text>
    </g>
  </svg>`,

  brotato: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-brt-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#DDD6FE"/>
        <stop offset="55%" stop-color="#A78BFA"/>
        <stop offset="100%" stop-color="#7C3AED"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-brt-${s})"/>
    <circle cx="180" cy="82" r="58" stroke="#FEF08A" stroke-width="2.5" stroke-dasharray="8 6"/>
    <g stroke="#1B1917" stroke-width="2.2">
      <rect x="106" y="72" width="24" height="14" rx="5" fill="#38BDF8"/>
      <rect x="230" y="72" width="24" height="14" rx="5" fill="#38BDF8"/>
      <rect x="130" y="24" width="22" height="14" rx="5" transform="rotate(35 141 31)" fill="#FB923C"/>
      <rect x="208" y="24" width="22" height="14" rx="5" transform="rotate(-35 219 31)" fill="#34D399"/>
      <rect x="130" y="120" width="22" height="14" rx="5" transform="rotate(-35 141 127)" fill="#34D399"/>
      <rect x="208" y="120" width="22" height="14" rx="5" transform="rotate(35 219 127)" fill="#FB923C"/>
    </g>
    <g transform="translate(180, 82)">
      <ellipse rx="28" ry="34" fill="#F59E0B" stroke="#1B1917" stroke-width="3.2"/>
      <ellipse cx="-8" cy="-12" rx="8" ry="10" fill="#FDE68A" opacity="0.6"/>
      <path d="M-26 -10 Q0 -18 26 -10 L27 -2 Q0 -10 -27 -2 Z" fill="#EF4444" stroke="#1B1917" stroke-width="2"/>
      <circle cx="-9" cy="2" r="3.8" fill="#1B1917"/>
      <circle cx="9" cy="2" r="3.8" fill="#1B1917"/>
      <path d="M-6 13 Q0 18 6 13" stroke="#1B1917" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <g transform="translate(48, 48)">
      <circle r="14" fill="#F472B6" stroke="#1B1917" stroke-width="2.4"/>
      <circle cx="-4" cy="-2" r="2.5" fill="#1B1917"/><circle cx="4" cy="-2" r="2.5" fill="#1B1917"/>
    </g>
    <g transform="translate(312, 112)">
      <circle r="16" fill="#4ADE80" stroke="#1B1917" stroke-width="2.4"/>
      <circle cx="-4" cy="-2" r="2.5" fill="#1B1917"/><circle cx="4" cy="-2" r="2.5" fill="#1B1917"/>
    </g>
  </svg>`,

  tetris: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-tet-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#E0F2FE"/>
        <stop offset="60%" stop-color="#7DD3FC"/>
        <stop offset="100%" stop-color="#0284C7"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-tet-${s})"/>
    <rect x="98" y="14" width="164" height="132" rx="14" fill="#FFFDF9" stroke="#1B1917" stroke-width="3"/>
    <g transform="translate(152, 26)" stroke="#1B1917" stroke-width="2.4">
      <rect x="20" y="0" width="20" height="20" rx="5" fill="#A855F7"/>
      <rect x="0" y="20" width="20" height="20" rx="5" fill="#A855F7"/>
      <rect x="20" y="20" width="20" height="20" rx="5" fill="#A855F7"/>
      <rect x="40" y="20" width="20" height="20" rx="5" fill="#A855F7"/>
    </g>
    <g transform="translate(110, 96)" stroke="#1B1917" stroke-width="2.2">
      <rect x="0" y="20" width="20" height="20" rx="5" fill="#F97316"/>
      <rect x="20" y="20" width="20" height="20" rx="5" fill="#F97316"/>
      <rect x="0" y="0" width="20" height="20" rx="5" fill="#F97316"/>
      <rect x="40" y="20" width="20" height="20" rx="5" fill="#3B82F6"/>
      <rect x="60" y="20" width="20" height="20" rx="5" fill="#22C55E"/>
      <rect x="80" y="20" width="20" height="20" rx="5" fill="#22C55E"/>
      <rect x="100" y="20" width="20" height="20" rx="5" fill="#F43F5E"/>
      <rect x="100" y="0" width="20" height="20" rx="5" fill="#F43F5E"/>
      <rect x="120" y="20" width="20" height="20" rx="5" fill="#06B6D4"/>
      <rect x="120" y="0" width="20" height="20" rx="5" fill="#06B6D4"/>
      <rect x="120" y="-20" width="20" height="20" rx="5" fill="#06B6D4"/>
      <rect x="120" y="-40" width="20" height="20" rx="5" fill="#06B6D4"/>
    </g>
    <g transform="translate(18, 42) rotate(-10)">
      <rect width="68" height="30" rx="12" fill="#FACC15" stroke="#1B1917" stroke-width="2.4"/>
      <text x="34" y="19" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-size="11" font-weight="800" fill="#1B1917">TETRIS!</text>
    </g>
  </svg>`,

  nfsu2: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-nfs-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#1E1B4B"/>
        <stop offset="55%" stop-color="#312E81"/>
        <stop offset="100%" stop-color="#0891B2"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-nfs-${s})"/>
    <circle cx="290" cy="48" r="28" fill="#F43F5E" stroke="#1B1917" stroke-width="2.4"/>
    <line x1="20" y1="40" x2="120" y2="40" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
    <line x1="50" y1="54" x2="160" y2="54" stroke="#E879F9" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(46, 56)">
      <ellipse cx="132" cy="64" rx="92" ry="12" fill="#EC4899" opacity="0.7"/>
      <path d="M12 40 C-18 32 -28 46 -8 52 C-24 58 -6 66 14 54 Z" fill="#38BDF8" stroke="#1B1917" stroke-width="2"/>
      <polygon points="10,14 40,18 38,24 12,20" fill="#A855F7" stroke="#1B1917" stroke-width="2.2"/>
      <path d="M22 54 L18 34 L48 26 L88 8 L156 8 L198 28 L244 34 L254 50 L242 58 L22 58 Z" fill="#06B6D4" stroke="#1B1917" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M68 28 L94 14 L150 14 L178 28 Z" fill="#FEF08A" stroke="#1B1917" stroke-width="2.2"/>
      <circle cx="66" cy="56" r="18" fill="#1B1917"/><circle cx="66" cy="56" r="9" fill="#FACC15"/>
      <circle cx="204" cy="56" r="18" fill="#1B1917"/><circle cx="204" cy="56" r="9" fill="#FACC15"/>
    </g>
  </svg>`,

  marioparty3: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-mp3-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#60A5FA"/>
        <stop offset="60%" stop-color="#93C5FD"/>
        <stop offset="100%" stop-color="#FEF08A"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-mp3-${s})"/>
    <path d="M20 124 Q100 94 180 120 T340 100" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
    <circle cx="52" cy="116" r="11" fill="#2563EB" stroke="#1B1917" stroke-width="2.4"/>
    <circle cx="116" cy="108" r="11" fill="#22C55E" stroke="#1B1917" stroke-width="2.4"/>
    <circle cx="184" cy="120" r="11" fill="#EF4444" stroke="#1B1917" stroke-width="2.4"/>
    <circle cx="252" cy="116" r="11" fill="#2563EB" stroke="#1B1917" stroke-width="2.4"/>
    <circle cx="314" cy="102" r="13" fill="#FACC15" stroke="#1B1917" stroke-width="2.4"/>
    <g transform="translate(114, 58)" stroke="#1B1917" stroke-width="2.6" stroke-linejoin="round">
      <polygon points="0,-32 32,-16 32,18 0,34 -32,18 -32,-16" fill="#FFFFFF"/>
      <polygon points="0,-32 32,-16 0,0 -32,-16" fill="#FACC15"/>
      <polygon points="-32,-16 0,0 0,34 -32,18" fill="#DBEAFE"/>
      <polygon points="32,-16 0,0 0,34 32,18" fill="#FEE2E2"/>
      <text x="-8" y="-11" font-family="Bricolage Grotesque, sans-serif" font-size="13" font-weight="800" fill="#1B1917" stroke="none">10</text>
    </g>
    <g transform="translate(244, 56)">
      <polygon points="0,-36 10,-12 36,-12 16,4 22,30 0,15 -22,30 -16,4 -36,-12 -10,-12" fill="#FACC15" stroke="#1B1917" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="-6" cy="-2" r="3" fill="#1B1917"/>
      <circle cx="6" cy="-2" r="3" fill="#1B1917"/>
      <path d="M-5 6 Q0 11 5 6" stroke="#1B1917" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  </svg>`,

  monopoly: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-mnp-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#CCFBF1"/>
        <stop offset="100%" stop-color="#99F6E4"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-mnp-${s})"/>
    <g transform="translate(22, 86)" stroke="#1B1917" stroke-width="2.4">
      <rect x="0" y="0" width="54" height="54" rx="8" fill="#FFFDF9"/>
      <text x="27" y="34" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-size="16" font-weight="800" fill="#EF4444" stroke="none">GO↗</text>
      <rect x="62" y="0" width="44" height="54" rx="8" fill="#FFFDF9"/>
      <rect x="62" y="0" width="44" height="16" rx="6" fill="#38BDF8"/>
      <rect x="114" y="0" width="44" height="54" rx="8" fill="#FFFDF9"/>
      <rect x="114" y="0" width="44" height="16" rx="6" fill="#EC4899"/>
      <rect x="166" y="0" width="44" height="54" rx="8" fill="#FFFDF9"/>
      <rect x="166" y="0" width="44" height="16" rx="6" fill="#F97316"/>
    </g>
    <g transform="translate(248, 34)" stroke="#1B1917" stroke-width="2.6" stroke-linejoin="round">
      <polygon points="0,24 42,0 84,24 84,82 0,82" fill="#EF4444"/>
      <rect x="14" y="34" width="18" height="18" rx="4" fill="#FEF08A"/>
      <rect x="52" y="34" width="18" height="18" rx="4" fill="#FEF08A"/>
      <rect x="33" y="56" width="18" height="26" rx="4" fill="#1B1917"/>
    </g>
    <g transform="translate(88, 28) rotate(-10)" stroke="#1B1917" stroke-width="2.4">
      <rect width="38" height="38" rx="8" fill="#FFFFFF"/>
      <circle cx="11" cy="11" r="3.5" fill="#EF4444" stroke="none"/>
      <circle cx="27" cy="27" r="3.5" fill="#EF4444" stroke="none"/>
    </g>
    <g transform="translate(142, 22) rotate(12)" stroke="#1B1917" stroke-width="2.4">
      <rect width="38" height="38" rx="8" fill="#FEF08A"/>
      <circle cx="11" cy="11" r="3.2" fill="#1B1917" stroke="none"/>
      <circle cx="19" cy="19" r="3.2" fill="#1B1917" stroke="none"/>
      <circle cx="27" cy="27" r="3.2" fill="#1B1917" stroke="none"/>
    </g>
  </svg>`,

  gtavc: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-vc-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FBCFE8"/>
        <stop offset="50%" stop-color="#F472B6"/>
        <stop offset="100%" stop-color="#22D3EE"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-vc-${s})"/>
    <circle cx="180" cy="86" r="52" fill="#FEF08A" stroke="#1B1917" stroke-width="2.8"/>
    <line x1="126" y1="96" x2="234" y2="96" stroke="#F472B6" stroke-width="4"/>
    <line x1="132" y1="108" x2="228" y2="108" stroke="#F472B6" stroke-width="5"/>
    <rect x="-4" y="114" width="368" height="52" fill="#06B6D4" stroke="#1B1917" stroke-width="2.6"/>
    <g stroke="#1B1917" stroke-width="2.6" stroke-linecap="round">
      <path d="M56 116 Q66 74 80 48" stroke="#0F766E" stroke-width="5"/>
      <path d="M80 48 Q52 40 42 58" fill="none" stroke="#10B981" stroke-width="5"/>
      <path d="M80 48 Q106 38 118 54" fill="none" stroke="#10B981" stroke-width="5"/>
      <path d="M80 48 Q74 26 92 26" fill="none" stroke="#34D399" stroke-width="5"/>
    </g>
    <g transform="translate(216, 108)">
      <rect x="-56" y="-14" width="112" height="26" rx="10" fill="#EC4899" stroke="#1B1917" stroke-width="2.8"/>
      <path d="M-24 -14 L-12 -26 H22 L32 -14 Z" fill="#FFFFFF" stroke="#1B1917" stroke-width="2.4"/>
      <line x1="-46" y1="-2" x2="46" y2="-2" stroke="#22D3EE" stroke-width="4" stroke-linecap="round"/>
      <circle cx="-32" cy="14" r="11" fill="#1B1917"/><circle cx="-32" cy="14" r="4.5" fill="#FEF08A"/>
      <circle cx="32" cy="14" r="11" fill="#1B1917"/><circle cx="32" cy="14" r="4.5" fill="#FEF08A"/>
    </g>
  </svg>`,

  snakes: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-snl-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FEF3C7"/>
        <stop offset="55%" stop-color="#D1FAE5"/>
        <stop offset="100%" stop-color="#FDE68A"/>
      </linearGradient>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-snl-${s})"/>
    <g transform="translate(26, 22)" stroke="#1B1917" stroke-width="2.4">
      <rect width="196" height="116" rx="12" fill="#FFFBEB"/>
      <rect x="0" y="0" width="49" height="38" rx="6" fill="#FDE047"/>
      <rect x="98" y="0" width="49" height="38" fill="#A7F3D0"/>
      <rect x="49" y="38" width="49" height="38" fill="#FED7AA"/>
      <rect x="147" y="38" width="49" height="38" fill="#A7F3D0"/>
      <rect x="0" y="76" width="49" height="40" rx="6" fill="#6EE7B7"/>
      <rect x="98" y="76" width="49" height="40" fill="#FDE68A"/>
      <g transform="translate(76, 58) rotate(24)">
        <rect x="-12" y="-48" width="6" height="96" rx="3" fill="#F59E0B"/>
        <rect x="6" y="-48" width="6" height="96" rx="3" fill="#F59E0B"/>
        <rect x="-6" y="-32" width="12" height="5" fill="#FEF08A"/>
        <rect x="-6" y="-12" width="12" height="5" fill="#FEF08A"/>
        <rect x="-6" y="8" width="12" height="5" fill="#FEF08A"/>
        <rect x="-6" y="28" width="12" height="5" fill="#FEF08A"/>
      </g>
      <path d="M168 22 C132 24 128 52 156 64 C184 76 176 98 136 104" stroke="#1B1917" stroke-width="14" stroke-linecap="round"/>
      <path d="M168 22 C132 24 128 52 156 64 C184 76 176 98 136 104" stroke="#10B981" stroke-width="9" stroke-linecap="round"/>
      <circle cx="172" cy="22" r="10" fill="#34D399" stroke="#1B1917" stroke-width="2.4"/>
      <circle cx="175" cy="19" r="2.2" fill="#1B1917"/>
      <circle cx="175" cy="25" r="2.2" fill="#1B1917"/>
    </g>
    <g transform="translate(284, 78)" stroke="#1B1917" stroke-width="2.6" stroke-linejoin="round">
      <polygon points="0,-34 32,-17 0,0 -32,-17" fill="#FFFDF9"/>
      <polygon points="-32,-17 0,0 0,34 -32,17" fill="#FEF3C7"/>
      <polygon points="32,-17 0,0 0,34 32,17" fill="#FDE68A"/>
      <circle cx="0" cy="-17" r="4" fill="#EF4444" stroke="none"/>
      <circle cx="-14" cy="-17" r="3" fill="#1B1917" stroke="none"/>
      <circle cx="14" cy="-17" r="3" fill="#1B1917" stroke="none"/>
    </g>
  </svg>`,

  we2002: (g, s) => `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cv-we02-${s}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#065F46"/>
        <stop offset="55%" stop-color="#059669"/>
        <stop offset="100%" stop-color="#10B981"/>
      </linearGradient>
      <clipPath id="cv-we02-ball-${s}"><circle cx="0" cy="0" r="40"/></clipPath>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cv-we02-${s})"/>
    <!-- Striped stadium turf -->
    <g opacity="0.24" fill="#34D399">
      <rect x="0" y="0" width="60" height="160"/>
      <rect x="120" y="0" width="60" height="160"/>
      <rect x="240" y="0" width="60" height="160"/>
    </g>
    <!-- Pitch markings -->
    <line x1="180" y1="-4" x2="180" y2="164" stroke="#ECFDF5" stroke-width="2.6" opacity="0.72"/>
    <circle cx="180" cy="80" r="36" stroke="#ECFDF5" stroke-width="2.6" opacity="0.72"/>
    <circle cx="180" cy="80" r="4.5" fill="#ECFDF5" opacity="0.85"/>
    <rect x="14" y="34" width="46" height="92" rx="4" stroke="#ECFDF5" stroke-width="2.2" opacity="0.65"/>
    <rect x="300" y="34" width="46" height="92" rx="4" stroke="#ECFDF5" stroke-width="2.2" opacity="0.65"/>
    <!-- Stadium floodlight & gold speed trails -->
    <path d="M52 24 L132 58 L78 88 Z" fill="#FEF08A" opacity="0.18"/>
    <path d="M108 68 H164" stroke="#FACC15" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M122 82 H166" stroke="#FEF08A" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M114 96 H162" stroke="#FACC15" stroke-width="3.5" stroke-linecap="round"/>
    <!-- Classic PS1 football centerpiece -->
    <g transform="translate(216, 78)">
      <circle cx="0" cy="0" r="40" fill="#FFFDF9"/>
      <g clip-path="url(#cv-we02-ball-${s})">
        <polygon points="0,-16 15.22,-4.94 9.40,12.94 -9.40,12.94 -15.22,-4.94" fill="#1E293B"/>
        <g stroke="#1B1917" stroke-width="2.4">
          <line x1="0" y1="-15.2" x2="0" y2="-35.2"/>
          <line x1="14.46" y1="-4.70" x2="33.48" y2="-10.88"/>
          <line x1="8.93" y1="12.30" x2="20.69" y2="28.48"/>
          <line x1="-8.93" y1="12.30" x2="-20.69" y2="28.48"/>
          <line x1="-14.46" y1="-4.70" x2="-33.48" y2="-10.88"/>
        </g>
        <g fill="#1E293B">
          <circle cx="0" cy="-42.4" r="12"/>
          <circle cx="40.32" cy="-13.10" r="12"/>
          <circle cx="24.92" cy="34.30" r="12"/>
          <circle cx="-24.92" cy="34.30" r="12"/>
          <circle cx="-40.32" cy="-13.10" r="12"/>
        </g>
      </g>
      <circle cx="0" cy="0" r="40" fill="none" stroke="#1B1917" stroke-width="3.4"/>
    </g>
    <!-- Gold sticker tag -->
    <g transform="translate(18, 118) rotate(-4)">
      <rect width="114" height="24" rx="12" fill="#FACC15" stroke="#1B1917" stroke-width="2.2"/>
      <text x="57" y="16" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="800" fill="#1B1917">WE 2002 PS1!</text>
    </g>
  </svg>`,
};

/**
 * Stylized Cloudflare Architecture Blueprint revealed under the liquid cursor:
 * Browser WASM Clients <-> WebRTC P2P Mesh <-> Cloudflare Worker Edge <-> Durable Object + SQLite
 */
window.getGameSecretArt = function (game, scope = "sec") {
  const p = (game.theme && game.theme.primary) || "#F97316";
  const s = (game.theme && game.theme.secondary) || "#38BDF8";
  const code = String(game.code || "GAME");
  const isWebGPU = String(game.engine || "").toLowerCase().includes("webgpu");
  const runtimeTag = isWebGPU ? "WASM + WEBGPU" : "WASM + WEBGL2";
  const hasP2P = String(game.network || "").toLowerCase().includes("webrtc");
  const transportTag = hasP2P ? "WEBRTC P2P" : "WS ROOM SYNC";

  return `
  <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" class="schematic-svg" aria-hidden="true">
    <defs>
      <linearGradient id="cf-bg-${game.id}-${scope}" x1="0" y1="0" x2="360" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0B1120"/>
        <stop offset="55%" stop-color="#111827"/>
        <stop offset="100%" stop-color="#0F172A"/>
      </linearGradient>
      <pattern id="cf-grid-${game.id}-${scope}" width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M18 0 L0 0 0 18" stroke="#38BDF8" stroke-opacity="0.14" stroke-width="0.8"/>
      </pattern>
    </defs>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cf-bg-${game.id}-${scope})"/>
    <rect x="-4" y="-4" width="368" height="168" fill="url(#cf-grid-${game.id}-${scope})"/>

    <!-- Top Technical Header -->
    <text x="16" y="20" font-family="JetBrains Mono, monospace" font-size="8.2" font-weight="800" fill="#FB923C">CLOUDFLARE EDGE // ${code}</text>
    <text x="344" y="20" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#38BDF8">${runtimeTag}</text>

    <!-- Routing Pipes (Clients -> Worker -> Durable Object -> SQLite) -->
    <path d="M84 62 H130" stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="M84 108 H130" stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="M52 78 V92" stroke="${s}" stroke-width="2"/>
    <path d="M214 85 H254" stroke="#FB923C" stroke-width="2.2"/>
    <path d="M298 106 V122" stroke="#FACC15" stroke-width="1.8" stroke-dasharray="3 2"/>

    <!-- Packet Dots -->
    <circle cx="107" cy="62" r="3" fill="#38BDF8"/>
    <circle cx="107" cy="108" r="3" fill="#38BDF8"/>
    <circle cx="234" cy="85" r="3.4" fill="#FB923C"/>

    <!-- Left Nodes: Browser Peers -->
    <g transform="translate(18, 44)">
      <rect width="66" height="34" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/>
      <text x="33" y="15" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="800" fill="#F8FAFC">PEER 01</text>
      <text x="33" y="26" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.8" fill="#7DD3FC">BROWSER</text>
    </g>
    <g transform="translate(18, 92)">
      <rect width="66" height="34" rx="8" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/>
      <text x="33" y="15" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="800" fill="#F8FAFC">PEER 02</text>
      <text x="33" y="26" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.8" fill="#7DD3FC">${transportTag}</text>
    </g>

    <!-- Center Node: Cloudflare Worker + Edge Cloud -->
    <g transform="translate(130, 50)">
      <rect width="84" height="70" rx="12" fill="#1E293B" stroke="#F97316" stroke-width="2.2"/>
      <!-- Stylized Orange Cloud Icon -->
      <path d="M28 29 H56 C60 29 62 25 60 22 C59 19 56 18 54 19 C52 13 44 12 40 16 C37 15 34 17 34 20 C30 20 26 23 28 29 Z" fill="#F97316"/>
      <text x="42" y="45" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="800" fill="#FFFFFF">CF WORKER</text>
      <text x="42" y="58" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" fill="#FDBA74">EDGE ROUTER</text>
    </g>

    <!-- Right Node: Durable Object Room State -->
    <g transform="translate(254, 56)">
      <rect width="88" height="50" rx="10" fill="#1E293B" stroke="${p}" stroke-width="2"/>
      <text x="44" y="21" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" font-weight="800" fill="#FEF08A">DURABLE OBJ</text>
      <text x="44" y="34" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" fill="#CBD5E1">LOBBY + SYNC</text>
      <circle cx="10" cy="10" r="3" fill="#4ADE80"/>
    </g>

    <!-- Bottom Right SQLite Storage Cylinder Pill -->
    <g transform="translate(254, 122)">
      <rect width="88" height="22" rx="11" fill="#0F172A" stroke="#FACC15" stroke-width="1.6"/>
      <text x="44" y="14" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="800" fill="#FDE047">SQLITE SAVES</text>
    </g>

    <!-- Bottom Left Telemetry Tag -->
    <text x="18" y="144" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="700" fill="#94A3B8">ZERO-INSTALL · WORKERS.DEV</text>
  </svg>`;
};

window.getGameSchematic = function (game, scope = "card") {
  const renderer = window.GAME_COVER_ART[game.id];
  if (renderer) return renderer(game, scope);
  return window.getGameSecretArt(game, scope);
};
