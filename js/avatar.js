// Juragan Kos v1.0 — Layered Vector Avatar System (Zero Emoji, 4 Expressions, Full Indonesian Urban Wardrobe)
(function (global) {
  'use strict';

  const AVATAR_OPTIONS = {
    skins: [
      { id: '#F5D6BA', label: 'Cerahkan' },
      { id: '#E8BA94', label: 'Kuning Langsat' },
      { id: '#D69F72', label: 'Sawo Muda' },
      { id: '#C08253', label: 'Sawo Matang' },
      { id: '#9C623B', label: 'Cokelat Hangat' },
      { id: '#7A4929', label: 'Cokelat Gelap' }
    ],
    hairs: [
      { id: 'pendek', label: 'Pendek Rapi' },
      { id: 'belah_tengah', label: 'Belah Tengah' },
      { id: 'rapi_klimis', label: 'Klimis Kantor' },
      { id: 'ikal', label: 'Ikal Natural' },
      { id: 'bob', label: 'Bob Modern' },
      { id: 'panjang', label: 'Panjang Lurus' },
      { id: 'hijab_modern', label: 'Hijab Segi Empat' },
      { id: 'hijab_pashmina', label: 'Hijab Pashmina' },
      { id: 'peci_nasional', label: 'Peci Nasional' }
    ],
    hairColors: [
      { id: '#1E1B18', label: 'Hitam' },
      { id: '#3B2820', label: 'Cokelat Tua' },
      { id: '#5A3A28', label: 'Kastanye' },
      { id: '#2C2F3A', label: 'Biru Malam' },
      { id: '#0F766E', label: 'Teal Hijab' },
      { id: '#9A3412', label: 'Terakota' }
    ],
    outfits: [
      { id: 'batik_parang', label: 'Kemeja Batik' },
      { id: 'kemeja_juragan', label: 'Kemeja Juragan' },
      { id: 'kaus_santai', label: 'Kaus Polo Santai' },
      { id: 'baju_koko', label: 'Baju Koko' },
      { id: 'jaket_kasual', label: 'Jaket Kasual' },
      { id: 'kardigan', label: 'Kardigan Hangat' }
    ],
    outfitColors: [
      { id: '#1E3A8A', label: 'Biru Navy' },
      { id: '#0F766E', label: 'Hijau Zamrud' },
      { id: '#92400E', label: 'Sogan Batik' },
      { id: '#B45309', label: 'Oker Hangat' },
      { id: '#334155', label: 'Abu Arsitek' },
      { id: '#9F1239', label: 'Marun' }
    ],
    glasses: [
      { id: 'none', label: 'Tanpa Kacamata' },
      { id: 'bulat', label: 'Frame Bulat' },
      { id: 'kotak', label: 'Frame Kotak' }
    ],
    facialHair: [
      { id: 'none', label: 'Bersih' },
      { id: 'kumis', label: 'Kumis Tipis' },
      { id: 'janggut_tipis', label: 'Janggut Rapi' }
    ],
    accessories: [
      { id: 'none', label: 'Polos' },
      { id: 'kunci_kos', label: 'Gantungan Kunci' },
      { id: 'tas_selempang', label: 'Tas Selempang' },
      { id: 'jam_tangan', label: 'Pin Juragan' }
    ]
  };

  function defaultAvatar() {
    return {
      skin: '#E8BA94',
      hair: 'rapi_klimis',
      hairColor: '#1E1B18',
      outfit: 'batik_parang',
      outfitColor: '#1E3A8A',
      glasses: 'none',
      facialHair: 'none',
      accessory: 'kunci_kos'
    };
  }

  function renderAvatarSVG(rawCfg, expr = 'netral', size = 64) {
    const c = { ...defaultAvatar(), ...(rawCfg || {}) };
    const isHijab = c.hair === 'hijab_modern' || c.hair === 'hijab_pashmina';

    // Hair / Hijab back layer
    let hairBack = '';
    if (c.hair === 'panjang') {
      hairBack = `<path d="M22 36 Q20 62 24 78 L76 78 Q80 62 78 36 Z" fill="${c.hairColor}"/>`;
    } else if (c.hair === 'bob') {
      hairBack = `<path d="M23 36 Q21 56 26 65 L74 65 Q79 56 77 36 Z" fill="${c.hairColor}"/>`;
    } else if (isHijab) {
      hairBack = `<path d="M22 40 Q20 64 26 84 L74 84 Q80 64 78 40 Q76 16 50 16 Q24 16 22 40 Z" fill="${c.hairColor}"/>`;
    }

    // Outfit body layer
    let outfitExtra = '';
    if (c.outfit === 'batik_parang') {
      outfitExtra = `<path d="M30 78 L42 96 M44 76 L56 96 M58 76 L70 96" stroke="rgba(255,255,255,0.28)" stroke-width="2.5"/>`;
    } else if (c.outfit === 'kemeja_juragan' || c.outfit === 'baju_koko') {
      outfitExtra = `<path d="M44 74 L50 84 L56 74" fill="none" stroke="#FFFFFF" stroke-width="2.5"/><line x1="50" y1="84" x2="50" y2="100" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>`;
    } else if (c.outfit === 'jaket_kasual' || c.outfit === 'kardigan') {
      outfitExtra = `<rect x="44" y="75" width="12" height="25" fill="#F8FAFC"/>`;
    }

    // Accessory layer
    let accLayer = '';
    if (c.accessory === 'tas_selempang') {
      accLayer = `<line x1="30" y1="74" x2="68" y2="98" stroke="#451A03" stroke-width="5" stroke-linecap="round"/>`;
    } else if (c.accessory === 'kunci_kos') {
      accLayer = `<circle cx="66" cy="86" r="4" fill="none" stroke="#F59E0B" stroke-width="2"/><line x1="66" y1="90" x2="66" y2="97" stroke="#F59E0B" stroke-width="2.2"/>`;
    } else if (c.accessory === 'jam_tangan') {
      accLayer = `<circle cx="36" cy="85" r="4" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.5"/>`;
    }

    // Hair / Hijab front layer
    let hairFront = '';
    if (c.hair === 'pendek') {
      hairFront = `<path d="M27 42 Q28 20 50 20 Q72 20 73 42 Q64 30 50 30 Q36 30 27 42 Z" fill="${c.hairColor}"/>`;
    } else if (c.hair === 'belah_tengah') {
      hairFront = `<path d="M26 44 Q26 19 50 20 Q74 19 74 44 Q64 34 50 29 Q36 34 26 44 Z" fill="${c.hairColor}"/>`;
    } else if (c.hair === 'rapi_klimis') {
      hairFront = `<path d="M27 40 Q27 18 52 19 Q73 20 73 40 Q60 28 35 32 Z" fill="${c.hairColor}"/>`;
    } else if (c.hair === 'ikal') {
      hairFront = `<path d="M25 42 C24 22, 36 16, 50 18 C64 16, 76 22, 75 42 C66 32, 58 28, 50 31 C42 28, 34 32, 25 42 Z" fill="${c.hairColor}"/>`;
    } else if (c.hair === 'bob' || c.hair === 'panjang') {
      hairFront = `<path d="M26 44 Q27 19 50 19 Q73 19 74 44 Q64 29 50 29 Q36 29 26 44 Z" fill="${c.hairColor}"/>`;
    } else if (c.hair === 'peci_nasional') {
      hairFront = `<rect x="28" y="16" width="44" height="19" rx="4" fill="#111827"/><line x1="28" y1="32" x2="72" y2="32" stroke="#D97706" stroke-width="1.8"/>`;
    } else if (isHijab) {
      hairFront = `<path d="M26 44 Q28 22 50 22 Q72 22 74 44 Q72 30 50 30 Q28 30 26 44 Z" fill="${c.hairColor}"/>` +
        `<path d="M25 56 Q34 74 50 76 Q66 74 75 56 L73 84 L27 84 Z" fill="${c.hairColor}" opacity="0.96"/>`;
    }

    // Expressions
    let eyes = `<circle cx="40" cy="48" r="2.6" fill="#0F172A"/><circle cx="60" cy="48" r="2.6" fill="#0F172A"/>`;
    let brows = `<path d="M35 42 Q40 40 45 42 M55 42 Q60 40 65 42" stroke="#1E1B18" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    let mouth = `<path d="M44 60 Q50 64 56 60" stroke="#7C2D12" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;

    if (expr === 'senang') {
      eyes = `<path d="M36 48 Q40 44 44 48 M56 48 Q60 44 64 48" stroke="#0F172A" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      mouth = `<path d="M42 59 Q50 67 58 59" stroke="#7C2D12" stroke-width="2.4" fill="#FFFFFF" stroke-linecap="round"/>`;
    } else if (expr === 'serius') {
      brows = `<path d="M35 41 L45 44 M65 41 L55 44" stroke="#1E1B18" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      mouth = `<line x1="44" y1="61" x2="56" y2="61" stroke="#7C2D12" stroke-width="2.2" stroke-linecap="round"/>`;
    } else if (expr === 'kaget') {
      brows = `<path d="M35 39 Q40 36 45 39 M55 39 Q60 36 65 39" stroke="#1E1B18" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      mouth = `<ellipse cx="50" cy="61" rx="3.5" ry="4.5" fill="#7C2D12"/>`;
    }

    // Facial hair
    let facial = '';
    if (!isHijab && c.facialHair === 'kumis') {
      facial = `<path d="M43 56 Q50 53 57 56" stroke="#1E1B18" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    } else if (!isHijab && c.facialHair === 'janggut_tipis') {
      facial = `<path d="M43 56 Q50 53 57 56" stroke="#1E1B18" stroke-width="2.2" fill="none"/><path d="M41 64 Q50 71 59 64" stroke="#1E1B18" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }

    // Glasses
    let glasses = '';
    if (c.glasses === 'bulat') {
      glasses = `<circle cx="40" cy="48" r="6.5" fill="rgba(255,255,255,0.18)" stroke="#0F172A" stroke-width="2"/><circle cx="60" cy="48" r="6.5" fill="rgba(255,255,255,0.18)" stroke="#0F172A" stroke-width="2"/><line x1="46.5" y1="48" x2="53.5" y2="48" stroke="#0F172A" stroke-width="2"/>`;
    } else if (c.glasses === 'kotak') {
      glasses = `<rect x="33" y="43" width="14" height="10" rx="2" fill="rgba(255,255,255,0.18)" stroke="#0F172A" stroke-width="2"/><rect x="53" y="43" width="14" height="10" rx="2" fill="rgba(255,255,255,0.18)" stroke="#0F172A" stroke-width="2"/><line x1="47" y1="48" x2="53" y2="48" stroke="#0F172A" stroke-width="2"/>`;
    }

    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" style="display:block;border-radius:50%;background:#E2E8F0;flex-shrink:0">
      <rect width="100" height="100" fill="#EFF6FF"/>
      ${hairBack}
      <path d="M18 100 Q20 74 50 74 Q80 74 82 100 Z" fill="${c.outfitColor}"/>
      ${outfitExtra}
      ${accLayer}
      <rect x="43" y="64" width="14" height="13" rx="5" fill="${c.skin}"/>
      <ellipse cx="50" cy="48" rx="22" ry="24" fill="${c.skin}"/>
      ${brows}
      ${eyes}
      <path d="M50 49 L48.5 54 L51.5 54" stroke="rgba(0,0,0,0.22)" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      ${facial}
      ${mouth}
      ${glasses}
      ${hairFront}
    </svg>`;
  }

  global.JKAvatar = { OPTIONS: AVATAR_OPTIONS, defaultAvatar, renderAvatarSVG };
})(window);
