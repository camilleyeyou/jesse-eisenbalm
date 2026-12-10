import React from 'react';

/* Code-drawn artwork for the homepage: desert scenes, honeycomb, night sky.
   Everything here is decorative SVG; no text is rendered. */

const SQRT3 = Math.sqrt(3);

const hexPoints = (cx, cy, r) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 180) * (60 * k - 90);
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');

/* Outlined honeycomb; `filled` lists cell indexes drawn solid. Uses currentColor. */
export function Honeycomb({ cols = 6, rows = 5, r = 30, filled = [], strokeWidth = 1.25, className = '', style }) {
  const w = SQRT3 * r;
  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      cells.push([w * (col + 0.5) + (row % 2 ? w / 2 : 0), r + row * 1.5 * r]);
    }
  }
  return (
    <svg
      viewBox={`0 0 ${(w * (cols + 0.5)).toFixed(0)} ${(r * (1.5 * rows + 0.5)).toFixed(0)}`}
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      {cells.map(([cx, cy], i) => (
        <polygon
          key={i}
          points={hexPoints(cx, cy, r - 1.5)}
          fill={filled.includes(i) ? 'currentColor' : 'none'}
          fillOpacity={filled.includes(i) ? 0.55 : 0}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

function Frame({ id, sky, label, className, children }) {
  return (
    <svg
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      className={className}
    >
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          {sky.map((c, i) => (
            <stop key={i} offset={i / (sky.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#sky-${id})`} />
      {children}
    </svg>
  );
}

const SCENES = {
  dawn: {
    label: 'Illustration of desert dunes at sunrise',
    sky: ['#F7DFC2', '#F3BE8E', '#E79F6C'],
    art: (
      <>
        <circle cx="100" cy="118" r="38" fill="#FFF4DE" />
        <circle cx="100" cy="118" r="52" fill="none" stroke="#FFF4DE" strokeOpacity="0.45" />
        <circle cx="100" cy="118" r="68" fill="none" stroke="#FFF4DE" strokeOpacity="0.25" />
        <path d="M0 128 Q48 104 100 124 T200 112 V200 H0Z" fill="#D98F5C" />
        <path d="M0 158 Q62 132 122 154 T200 146 V200 H0Z" fill="#B8683B" />
        <path d="M0 158 Q62 132 122 154" fill="none" stroke="#8E4A26" strokeOpacity="0.35" />
      </>
    ),
  },
  tube: {
    label: 'Illustration of a lip balm tube standing in the desert at midday',
    sky: ['#BFE4E6', '#E6EBD8', '#F5E5CA'],
    art: (
      <>
        <circle cx="148" cy="52" r="15" fill="#FFFDF6" />
        <path d="M0 138 Q55 118 110 134 T200 126 V200 H0Z" fill="#E6C493" />
        <ellipse cx="124" cy="158" rx="34" ry="5" fill="#A97A45" fillOpacity="0.35" />
        <rect x="88" y="64" width="24" height="96" rx="5" fill="#F4EAD3" />
        <rect x="88" y="64" width="7" height="96" rx="3.5" fill="#FFFFFF" fillOpacity="0.5" />
        <path d="M88 136 H112" stroke="#CDBE9C" strokeWidth="1" />
        <rect x="101" y="78" width="3" height="34" rx="1" fill="#15120E" />
        <polygon points={hexPoints(97, 122, 4)} fill="none" stroke="#15120E" strokeWidth="0.8" />
        <polygon points={hexPoints(104, 122, 4)} fill="#C98A2B" stroke="#15120E" strokeWidth="0.8" />
        <polygon points={hexPoints(100.5, 128, 4)} fill="none" stroke="#15120E" strokeWidth="0.8" />
        <path d="M0 164 Q70 146 130 162 T200 158 V200 H0Z" fill="#CFA06A" />
      </>
    ),
  },
  saguaro: {
    label: 'Illustration of a saguaro cactus against a desert sunset',
    sky: ['#3A2B59', '#A8482F', '#F0A257'],
    art: (
      <>
        <circle cx="100" cy="132" r="34" fill="#FFD9A0" />
        <path d="M0 150 Q50 136 100 148 T200 142 V200 H0Z" fill="#3A2238" />
        <g fill="#1C1426">
          <rect x="93" y="62" width="14" height="104" rx="7" />
          <path d="M95 124 H80 a7 7 0 0 1 -7 -7 V98 a6 6 0 0 1 12 0 V112 H95Z" />
          <path d="M105 112 H121 a7 7 0 0 0 7 -7 V86 a6 6 0 0 0 -12 0 V100 H105Z" />
          <path d="M0 166 Q60 152 120 164 T200 160 V200 H0Z" />
        </g>
      </>
    ),
  },
  comb: {
    label: 'Illustration of golden honeycomb',
    sky: ['#E7B047', '#D8962F'],
    art: (
      <g stroke="#FFF4DE" strokeWidth="2" strokeLinejoin="round">
        {[
          [48, 40, 0], [100, 40, 1], [152, 40, 0],
          [22, 85, 0], [74, 85, 2], [126, 85, 0], [178, 85, 1],
          [48, 130, 1], [100, 130, 0], [152, 130, 2],
          [22, 175, 0], [74, 175, 0], [126, 175, 1], [178, 175, 0],
        ].map(([cx, cy, tone], i) => (
          <polygon
            key={i}
            points={hexPoints(cx, cy, 27)}
            fill={['none', '#F6D27A', '#B87514'][tone]}
            fillOpacity={tone ? 0.9 : 0}
          />
        ))}
      </g>
    ),
  },
  mesa: {
    label: 'Illustration of red rock mesas in the desert',
    sky: ['#F8E6CB', '#F4CDA5'],
    art: (
      <>
        <circle cx="96" cy="62" r="14" fill="#FFF8E8" />
        <path d="M128 150 V84 H156 V98 H176 V150Z" fill="#C9683C" />
        <path d="M128 104 H156 M128 122 H176 M128 136 H176" stroke="#9E4826" strokeOpacity="0.5" />
        <path d="M22 150 V108 H42 V92 H72 V112 H88 V150Z" fill="#B5532D" />
        <path d="M22 122 H88 M22 136 H88" stroke="#8A3B1D" strokeOpacity="0.5" />
        <path d="M0 148 H200 V200 H0Z" fill="#DDA56B" />
        <path d="M0 168 Q60 158 120 168 T200 164 V200 H0Z" fill="#C98B52" />
      </>
    ),
  },
  night: {
    label: 'Illustration of a crescent moon over desert dunes at night',
    sky: ['#121029', '#2A2749', '#5A3E63'],
    art: (
      <>
        <mask id="tile-crescent">
          <rect width="200" height="200" fill="#000" />
          <circle cx="104" cy="74" r="28" fill="#fff" />
          <circle cx="116" cy="66" r="25" fill="#000" />
        </mask>
        <rect width="200" height="200" fill="#F7EBD3" mask="url(#tile-crescent)" />
        {[[52, 48, 1.4], [150, 40, 1.1], [70, 92, 0.9], [160, 100, 1.3], [38, 108, 1], [132, 118, 0.8], [96, 30, 0.9]].map(
          ([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#F7EBD3" />
          )
        )}
        <path d="M0 142 Q55 122 110 138 T200 130 V200 H0Z" fill="#2B2444" />
        <path d="M0 166 Q65 148 125 164 T200 158 V200 H0Z" fill="#17132B" />
      </>
    ),
  },
  bee: {
    label: 'Illustration of a honeybee in flight',
    sky: ['#F6EEDF', '#EFE2CA'],
    art: (
      <>
        <path d="M22 150 C50 110 70 160 92 118" fill="none" stroke="#15120E" strokeWidth="1.2" strokeDasharray="2 6" strokeLinecap="round" />
        <g transform="rotate(-18 116 98)">
          <ellipse cx="104" cy="76" rx="20" ry="11" fill="#FFFFFF" stroke="#15120E" strokeWidth="1.5" transform="rotate(-28 104 76)" />
          <ellipse cx="128" cy="74" rx="18" ry="10" fill="#FFFFFF" stroke="#15120E" strokeWidth="1.5" transform="rotate(22 128 74)" />
          <ellipse cx="116" cy="100" rx="30" ry="19" fill="#E0A63A" stroke="#15120E" strokeWidth="1.5" />
          <path d="M104 83 V117 M116 81 V119 M128 83 V117" stroke="#15120E" strokeWidth="5" strokeLinecap="round" />
          <circle cx="150" cy="98" r="9" fill="#15120E" />
          <path d="M155 91 q6 -8 12 -6 M152 90 q2 -10 9 -11" fill="none" stroke="#15120E" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      </>
    ),
  },
  heat: {
    label: 'Illustration of a blazing desert sun',
    sky: ['#B9512A', '#E08A3C'],
    art: (
      <>
        <circle cx="100" cy="92" r="26" fill="#FFF1D6" />
        {[38, 50, 62, 74, 86].map((r, i) => (
          <circle key={r} cx="100" cy="92" r={r} fill="none" stroke="#FFF1D6" strokeOpacity={0.55 - i * 0.1} strokeWidth="1.2" />
        ))}
        <path d="M0 152 Q52 134 104 150 T200 142 V200 H0Z" fill="#8E3A1C" />
        <path d="M0 172 Q66 158 126 170 T200 166 V200 H0Z" fill="#6E2B14" />
      </>
    ),
  },
};

export function DesertScene({ name, className = '' }) {
  const scene = SCENES[name];
  if (!scene) return null;
  return (
    <Frame id={name} sky={scene.sky} label={scene.label} className={className}>
      {scene.art}
    </Frame>
  );
}

/* Deterministic star field so the render never shifts between visits. */
const STARS = (() => {
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 110 }, () => ({
    x: next() * 1440,
    y: next() * 560,
    r: 0.6 + next() * 1.4,
    o: 0.35 + next() * 0.65,
  }));
})();

/* Full-bleed night desert used behind the Philosophy section. */
export function NightDesert({ className = '' }) {
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0C0B1C" />
          <stop offset="0.55" stopColor="#221E3D" />
          <stop offset="0.8" stopColor="#4A3152" />
          <stop offset="1" stopColor="#7A4A4E" />
        </linearGradient>
        <radialGradient id="night-glow" cx="0.82" cy="0.2" r="0.35">
          <stop offset="0" stopColor="#F7EBD3" stopOpacity="0.22" />
          <stop offset="1" stopColor="#F7EBD3" stopOpacity="0" />
        </radialGradient>
        <mask id="night-crescent">
          <rect width="1440" height="900" fill="#000" />
          <circle cx="1180" cy="180" r="74" fill="#fff" />
          <circle cx="1212" cy="158" r="68" fill="#000" />
        </mask>
      </defs>
      <rect width="1440" height="900" fill="url(#night-sky)" />
      <rect width="1440" height="900" fill="url(#night-glow)" />
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.r.toFixed(2)} fill="#F7EBD3" fillOpacity={s.o.toFixed(2)} />
      ))}
      <rect width="1440" height="900" fill="#F7EBD3" mask="url(#night-crescent)" />
      <path d="M0 690 Q240 610 520 668 T1000 640 T1440 620 V900 H0Z" fill="#2A2344" />
      <path d="M0 770 Q300 690 640 752 T1180 722 T1440 740 V900 H0Z" fill="#1A1630" />
      <path d="M0 842 Q360 790 760 834 T1440 812 V900 H0Z" fill="#0E0C1D" />
    </svg>
  );
}

/* Rolling dune edge used to hand one section over to the next. */
export function DuneEdge({ className = '', fill = 'currentColor' }) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={className} aria-hidden="true" focusable="false">
      <path d="M0 78 Q220 18 480 62 T960 48 T1440 30 V120 H0Z" fill={fill} fillOpacity="0.45" />
      <path d="M0 100 Q300 48 640 88 T1200 70 T1440 82 V120 H0Z" fill={fill} />
    </svg>
  );
}
