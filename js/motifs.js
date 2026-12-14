/**
 * Illustrations vectorielles, une par univers.
 * Chaque SVG hérite des variables de palette de la scène (--p-accent, etc.),
 * ce qui permet de réutiliser les motifs dans la mosaïque finale.
 */

const wrap = (content, extra = "") =>
  `<svg class="motif-svg ${extra}" viewBox="0 0 400 400" fill="none" aria-hidden="true" focusable="false">${content}</svg>`;

const dots = (points, r = 3) =>
  points
    .map(([x, y]) => `<circle class="m-dot" cx="${x}" cy="${y}" r="${r}"/>`)
    .join("");

const starPath = (x, y, size) => {
  const s = size;
  return `<path class="m-fill" d="M${x} ${y - s}c${s * 0.18} ${s * 0.6} ${s * 0.4} ${s * 0.82} ${s} ${s}c-${s * 0.6} ${s * 0.18}-${s * 0.82} ${s * 0.4}-${s} ${s}c-${s * 0.18}-${s * 0.6}-${s * 0.4}-${s * 0.82}-${s}-${s}c${s * 0.6}-${s * 0.18} ${s * 0.82}-${s * 0.4} ${s}-${s}Z"/>`;
};

export const MOTIFS = {
  constellation: () =>
    wrap(`
      <circle class="m-line-soft" cx="200" cy="200" r="152" opacity=".26"/>
      <circle class="m-line-soft" cx="200" cy="200" r="118" opacity=".18"/>
      <path class="m-line" d="M68 268 L124 184 L180 236 L234 138 L302 190 L336 104" opacity=".55"/>
      <path class="m-line-soft" d="M124 184 L150 96 L234 138 M180 236 L118 320 L68 268 M302 190 L330 286 L268 330" opacity=".34"/>
      ${dots([[68, 268], [124, 184], [180, 236], [234, 138], [302, 190], [336, 104], [150, 96], [118, 320], [330, 286], [268, 330]], 3.4)}
      ${starPath(234, 138, 13)}
      ${starPath(68, 268, 8)}
      ${starPath(336, 104, 7)}
      <path class="m-line-soft" d="M148 352h104" opacity=".3"/>
    `),

  bloom: () =>
    wrap(`
      <g transform="translate(200 196)">
        <path class="m-line" d="M0 8C-36 58-58 118-28 164c22 34 66 38 90 12 20-22 18-58-6-74-24-16-54-4-58 22" opacity=".75"/>
        <path class="m-line-soft" d="M-12 84c-34-6-62 6-74 36 30 14 62 8 82-16M-20 128c-28 10-42 32-40 62 30-2 54-24 60-52" opacity=".5"/>
        ${[0, 60, 120, 180, 240, 300]
          .map(
            (angle) => `
            <g transform="rotate(${angle})">
              <path class="m-line" d="M0-10C-30-52-24-106 4-132c30 28 36 80 8 122Z" opacity=".8"/>
              <path class="m-line-soft" d="M4-30c-12-22-8-56 4-78" opacity=".55"/>
            </g>`
          )
          .join("")}
        <circle class="m-fill" cx="0" cy="-8" r="18" opacity=".9"/>
        <circle class="m-fill-soft" cx="0" cy="-8" r="7"/>
      </g>
      ${dots([[92, 78], [330, 92], [70, 300], [338, 286]], 2.5)}
      <path class="m-line-soft" d="M98 348c46-22 82-20 124 0 30 14 56 16 82 4" opacity=".3"/>
    `),

  envelope: () =>
    wrap(`
      <g transform="rotate(-4 200 200)">
        <rect class="m-line" x="92" y="126" width="216" height="148" rx="6" opacity=".8"/>
        <path class="m-line-soft" d="M92 132l108 78 108-78" opacity=".7"/>
        <path class="m-line-soft" d="M92 268l82-66M308 268l-82-66" opacity=".4"/>
        <circle class="m-fill" cx="200" cy="218" r="25" opacity=".85"/>
        <path class="m-line" d="M200 204l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" stroke="none" opacity=".9" style="fill:var(--p-bg)"/>
        <path class="m-line-soft" d="M120 106h160M138 94h124" opacity=".3"/>
      </g>
      ${dots([[62, 72], [342, 88], [56, 330], [346, 316]], 2.4)}
    `),

  orbit: () =>
    wrap(`
      <circle class="m-line-soft" cx="200" cy="200" r="150" opacity=".2"/>
      <g transform="rotate(-22 200 200)">
        <ellipse class="m-line" cx="200" cy="200" rx="158" ry="58" opacity=".7"/>
        <ellipse class="m-line-soft" cx="200" cy="200" rx="112" ry="38" opacity=".45"/>
      </g>
      <circle class="m-fill" cx="200" cy="200" r="44" opacity=".85"/>
      <circle class="m-line" cx="200" cy="200" r="54" opacity=".6"/>
      <circle class="m-fill-soft" cx="200" cy="200" r="34" opacity=".45"/>
      <circle class="m-fill" cx="330" cy="140" r="7"/>
      <circle class="m-fill-soft" cx="84" cy="268" r="5"/>
      <circle class="m-dot" cx="256" cy="76" r="2.5"/>
      ${starPath(96, 104, 7)}
      ${starPath(318, 300, 9)}
      <path class="m-line-soft" d="M62 200h20M318 200h20" opacity=".3"/>
    `),

  watercolor: () =>
    wrap(`
      <g class="m-soft-blur">
        <ellipse class="m-fill-soft" cx="160" cy="150" rx="104" ry="80" opacity=".38"/>
        <ellipse class="m-fill" cx="250" cy="170" rx="86" ry="66" opacity=".2"/>
        <ellipse class="m-fill-soft" cx="196" cy="254" rx="120" ry="62" opacity=".28"/>
        <ellipse class="m-fill" cx="292" cy="258" rx="52" ry="72" opacity=".14"/>
      </g>
      <path class="m-line" d="M96 310c44-26 74-26 112-2 40 24 66 22 96-2" opacity=".5"/>
      ${dots([[96, 100], [306, 94], [70, 252], [330, 206]], 2.2)}
    `, "motif-blur"),

  forest: () =>
    wrap(`
      <path class="m-fill-soft" d="M0 330h400v70H0Z" opacity=".5"/>
      ${[
        [60, 320, 54, 130],
        [140, 330, 42, 96],
        [248, 330, 60, 160],
        [334, 330, 38, 108],
      ]
        .map(
          ([x, base, half, height]) => `
          <path class="m-fill" d="M${x} ${base - height}l${half} ${height}h-${half * 2}Z" opacity=".3"/>
          <path class="m-line-soft" d="M${x} ${base - height}l${half} ${height}M${x} ${base - height}l-${half} ${height}" opacity=".4"/>`
        )
        .join("")}
      <path class="m-line-soft" d="M74 360c40-14 82-14 122 0M214 372c46-12 86-12 118 0" opacity=".3"/>
      <path class="m-line" d="M200 342c0-64 4-118 20-168" opacity=".5"/>
      <path class="m-line-soft" d="M220 174c-24 0-34-16-34-30 22-2 34 10 34 30Zm0 26c22-4 32-20 30-34-22 0-32 12-30 34Z" opacity=".45"/>
      <circle class="m-dot" cx="94" cy="96" r="2.5"/>
      <circle class="m-dot" cx="318" cy="74" r="2"/>
    `),

  pearl: () =>
    wrap(`
      <circle class="m-line" cx="200" cy="204" r="132" opacity=".55"/>
      <circle class="m-line-soft" cx="200" cy="204" r="112" opacity=".35"/>
      <circle class="m-fill" cx="200" cy="204" r="56" opacity=".45"/>
      <circle class="m-fill-soft" cx="184" cy="186" r="22" opacity=".55"/>
      ${Array.from({ length: 16 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 16 - Math.PI / 2;
        const x = 200 + Math.cos(angle) * 158;
        const y = 204 + Math.sin(angle) * 158;
        return `<circle class="m-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 4 === 0 ? 5 : 3}" opacity="${i % 4 === 0 ? 0.8 : 0.45}"/>`;
      }).join("")}
      <path class="m-line-soft" d="M160 348c26-12 54-12 80 0" opacity=".35"/>
    `),

  arch: () =>
    wrap(`
      <path class="m-line" d="M104 350V178a96 96 0 0 1 192 0v172" opacity=".65"/>
      <path class="m-line-soft" d="M122 350V180a78 78 0 0 1 156 0v170" opacity=".35"/>
      ${Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        const angle = Math.PI - t * Math.PI;
        const x = 200 + Math.cos(angle) * 96;
        const y = 178 - Math.sin(angle) * 96;
        return `<ellipse class="m-fill" cx="${x.toFixed(1)}" cy="${(y - 6).toFixed(1)}" rx="10" ry="4" opacity=".45" transform="rotate(${(angle * 180) / Math.PI + 90} ${x.toFixed(1)} ${(y - 6).toFixed(1)})"/>`;
      }).join("")}
      <path class="m-line-soft" d="M104 350h192M150 350v-70M250 350v-70" opacity=".3"/>
      ${dots([[78, 78], [322, 80], [60, 300], [340, 308]], 2.2)}
    `),

  polaroids: () =>
    wrap(`
      <g transform="translate(126 96) rotate(-8)">
        <rect class="m-line-soft" x="0" y="0" width="118" height="140" rx="3" opacity=".55"/>
        <rect class="m-fill-soft" x="10" y="10" width="98" height="96" opacity=".18"/>
        <path class="m-line-soft" d="M20 90c16-22 30-30 44-12 12 16 22 14 34-4" opacity=".4"/>
      </g>
      <g transform="translate(190 132) rotate(5)">
        <rect class="m-line" x="0" y="0" width="130" height="154" rx="3" opacity=".7"/>
        <rect class="m-fill-soft" x="11" y="11" width="108" height="108" opacity=".22"/>
        <circle class="m-fill" cx="65" cy="60" r="24" opacity=".35"/>
        <path class="m-line-soft" d="M22 100c20-18 40-18 58 0 12 12 24 12 36 4" opacity=".45"/>
      </g>
      <g transform="translate(76 186) rotate(-3)">
        <rect class="m-line-soft" x="0" y="0" width="104" height="124" rx="3" opacity=".4"/>
        <rect class="m-fill-soft" x="9" y="9" width="86" height="84" opacity=".13"/>
      </g>
      <path class="m-line-soft" d="M302 116l18 10M310 104l14 16" opacity=".35"/>
      <path class="m-line-soft" d="M92 342c60-18 142-18 212 0" opacity=".3"/>
    `),

  wave: () =>
    wrap(`
      <circle class="m-line" cx="286" cy="96" r="36" opacity=".65"/>
      <circle class="m-fill-soft" cx="286" cy="96" r="24" opacity=".25"/>
      <path class="m-line" d="M0 246c54-38 108-38 162 0s108 38 162 0 62-30 76-16" opacity=".65"/>
      <path class="m-line-soft" d="M0 278c54-38 108-38 162 0s108 38 162 0 62-30 76-16" opacity=".4"/>
      <path class="m-line-soft" d="M0 312c54-38 108-38 162 0s108 38 162 0 62-30 76-16" opacity=".22"/>
      <path class="m-fill-soft" d="M0 344c54-38 108-38 162 0s108 38 162 0 62-30 76-16v72H0Z" opacity=".14"/>
      ${dots([[70, 118], [116, 88], [188, 136], [334, 184], [58, 196]], 2.2)}
    `),

  clock: () =>
    wrap(`
      <circle class="m-line" cx="200" cy="200" r="124" opacity=".6"/>
      <circle class="m-line-soft" cx="200" cy="200" r="106" opacity=".3"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 12;
        const inner = i % 3 === 0 ? 88 : 96;
        return `<line class="m-line" x1="${(200 + Math.cos(angle) * inner).toFixed(1)}" y1="${(200 + Math.sin(angle) * inner).toFixed(1)}" x2="${(200 + Math.cos(angle) * 104).toFixed(1)}" y2="${(200 + Math.sin(angle) * 104).toFixed(1)}" opacity="${i % 3 === 0 ? 0.7 : 0.35}"/>`;
      }).join("")}
      <line class="m-line" x1="200" y1="200" x2="200" y2="128" opacity=".85"/>
      <line class="m-line" x1="200" y1="200" x2="254" y2="222" opacity=".65"/>
      <circle class="m-fill" cx="200" cy="200" r="6"/>
      <path class="m-line-soft" d="M124 340h152M148 356h104" opacity=".3"/>
      <path class="m-line-soft" d="M60 200h-24M364 200h24M200 60V36M200 364v-24" opacity=".28"/>
    `),

  snowflake: () =>
    wrap(`
      <g transform="translate(200 200)">
        ${[0, 60, 120, 180, 240, 300]
          .map(
            (angle) => `
            <g transform="rotate(${angle})">
              <line class="m-line" x1="0" y1="0" x2="0" y2="-148" opacity=".7"/>
              <path class="m-line-soft" d="M0-78l-20-18M0-78l20-18M0-116l-14-13M0-116l14-13" opacity=".55"/>
            </g>`
          )
          .join("")}
        <circle class="m-fill-soft" cx="0" cy="0" r="16" opacity=".7"/>
        <circle class="m-fill" cx="0" cy="0" r="5"/>
      </g>
      ${dots([[70, 70], [330, 70], [70, 330], [330, 330], [200, 42], [200, 358]], 2)}
      <path class="m-line-soft" d="M96 348h208" opacity=".18"/>
    `),

  cathedral: () =>
    wrap(`
      <path class="m-line" d="M112 360V164c0-52 40-92 88-92s88 40 88 92v196" opacity=".6"/>
      <path class="m-line-soft" d="M130 360V172c0-42 32-76 70-76s70 34 70 76v188" opacity=".35"/>
      <circle class="m-line" cx="200" cy="164" r="44" opacity=".6"/>
      <circle class="m-line-soft" cx="200" cy="164" r="26" opacity=".4"/>
      <path class="m-line-soft" d="M200 120v88M156 164h88M168 132l64 64M232 132l-64 64" opacity=".3"/>
      <path class="m-line" d="M200 208v152M160 360V236c0-22 18-36 40-36s40 14 40 36v124" opacity=".5"/>
      <path class="m-line-soft" d="M112 360h176M152 300h96" opacity=".3"/>
      ${dots([[78, 96], [322, 96], [64, 250], [336, 250]], 2.2)}
      <path class="m-fill-soft" d="M200 44l10 24-10 16-10-16Z" opacity=".5"/>
    `),

  flame: () =>
    wrap(`
      <path class="m-line" d="M200 344c-64 0-104-46-104-104 0-58 38-92 58-140 26 34 24 66 10 94 26-14 42-38 48-72 44 38 92 80 92 152 0 42-40 70-104 70Z" opacity=".7"/>
      <path class="m-line-soft" d="M200 316c-30 0-56-24-56-58 0-32 22-52 34-80 18 18 18 40 10 58 16-10 26-24 30-44 24 22 50 44 50 84 0 24-22 40-68 40Z" opacity=".55"/>
      <circle class="m-fill-soft" cx="202" cy="268" r="22" opacity=".6"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const x = 80 + (i * 37) % 240;
        const y = 80 + (i * 53) % 210;
        return `<circle class="m-dot" cx="${x}" cy="${y}" r="${1.4 + (i % 3)}" opacity="${0.25 + (i % 4) * 0.12}"/>`;
      }).join("")}
      <path class="m-line-soft" d="M118 360h164" opacity=".25"/>
    `),

  greenhouse: () =>
    wrap(`
      <path class="m-line" d="M86 350V190L200 76l114 114v160" opacity=".6"/>
      <path class="m-line-soft" d="M104 350V198L200 100l96 98v152" opacity=".35"/>
      <path class="m-line-soft" d="M200 76v274M86 190h228M120 156h160M145 240h110M145 300h110M200 190v160" opacity=".25"/>
      <path class="m-line" d="M146 350v-46c0-42 24-70 54-84 30 14 54 42 54 84v46" opacity=".45"/>
      <path class="m-line-soft" d="M200 220v130M176 260c-22 12-32 30-32 52M224 260c22 12 32 30 32 52M188 310c-14 8-20 20-20 40M212 310c14 8 20 20 20 40" opacity=".4"/>
      <circle class="m-line" cx="314" cy="88" r="24" opacity=".55"/>
      <circle class="m-fill-soft" cx="314" cy="88" r="14" opacity=".2"/>
      ${dots([[66, 122], [58, 294], [344, 294]], 2)}
    `),

  statue: () =>
    wrap(`
      <path class="m-line" d="M168 122c0-38 26-66 62-66 38 0 62 30 62 68 0 26-10 46-28 60 16 12 26 30 30 54H138c6-30 22-54 48-68-12-14-18-30-18-48Z" opacity=".65"/>
      <path class="m-line-soft" d="M230 60c34 4 52 30 50 62-2 30-16 50-38 62" opacity=".35"/>
      <path class="m-line" d="M206 184v76M176 360v-74c0-34 14-56 42-58 28 2 42 24 42 58v74" opacity=".5"/>
      <path class="m-line-soft" d="M142 360h128M130 376h152" opacity=".3"/>
      <path class="m-line-soft" d="M252 96c14 2 22 12 22 24M256 120c12 2 18 10 18 20" opacity=".4"/>
      ${dots([[84, 96], [330, 80], [60, 300], [346, 286]], 2)}
      <path class="m-line-soft" d="M96 348h40M286 348h40" opacity=".25"/>
    `),

  horizon: () =>
    wrap(`
      <path class="m-line" d="M0 148h400" opacity=".55"/>
      <path class="m-line-soft" d="M0 166c60-34 110-34 160 0s110 34 160 0 60-22 80-12" opacity=".3"/>
      <circle class="m-line" cx="200" cy="270" r="52" opacity=".65"/>
      <circle class="m-fill-soft" cx="200" cy="270" r="38" opacity=".22"/>
      <path class="m-line-soft" d="M120 270h-28M308 270h-28M200 338v24M200 178v24" opacity=".35"/>
      <path class="m-line-soft" d="M70 250c26-18 52-18 78 0s52 18 78 0M174 250c26-18 52-18 78 0s52 18 78 0" opacity=".22"/>
      <path class="m-line-soft" d="M0 226c38-24 76-24 114 0s76 24 114 0 76-24 114 0 44 18 58 10" opacity=".18"/>
      ${dots([[70, 60], [120, 40], [300, 52], [340, 96], [94, 350], [306, 352]], 2.2)}
    `),

  letters: () =>
    wrap(`
      <g transform="translate(74 116) rotate(-7)">
        <rect class="m-line" x="0" y="0" width="170" height="212" rx="3" opacity=".55"/>
        <path class="m-line-soft" d="M24 52h108M24 78h126M24 104h96M24 142h122M24 168h84" opacity=".35"/>
        <circle class="m-fill-soft" cx="140" cy="24" r="10" opacity=".3"/>
      </g>
      <g transform="translate(186 92) rotate(6)">
        <rect class="m-line" x="0" y="0" width="170" height="212" rx="3" opacity=".7"/>
        <path class="m-line-soft" d="M24 52h108M24 78h126M24 104h96M24 142h122M24 168h84" opacity=".42"/>
        <path class="m-line" d="M0 0l85 62L170 0" opacity=".4"/>
        <circle class="m-fill" cx="130" cy="34" r="12" opacity=".45"/>
      </g>
      <path class="m-line-soft" d="M92 340c74-18 142-18 216 0" opacity=".28"/>
      ${dots([[54, 76], [344, 70], [60, 320], [340, 322]], 2)}
    `),

  dawn: () =>
    wrap(`
      <circle class="m-line" cx="200" cy="306" r="72" opacity=".7"/>
      <circle class="m-fill-soft" cx="200" cy="306" r="54" opacity=".25"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const angle = Math.PI + (i / 11) * Math.PI;
        return `<line class="m-line-soft" x1="${(200 + Math.cos(angle) * 92).toFixed(1)}" y1="${(306 + Math.sin(angle) * 92).toFixed(1)}" x2="${(200 + Math.cos(angle) * 128).toFixed(1)}" y2="${(306 + Math.sin(angle) * 128).toFixed(1)}" opacity=".32"/>`;
      }).join("")}
      <path class="m-line-soft" d="M0 334c62-36 112-36 156 0 42 34 86 34 132 0 40-30 74-32 112-10" opacity=".4"/>
      <path class="m-line-soft" d="M0 366c78-28 142-28 200 0s122 28 200 0" opacity=".22"/>
      <path class="m-line" d="M132 106c12-14 24-14 36 0M170 92c10-12 20-12 30 0" opacity=".35"/>
      ${dots([[82, 74], [320, 68], [62, 220], [344, 210]], 2)}
    `),

  fireworks: () =>
    wrap(`
      <circle class="m-fill-soft" cx="200" cy="206" r="34" opacity=".28"/>
      ${[
        [200, 170, 1.2],
        [124, 112, 0.9],
        [300, 116, 0.8],
        [92, 244, 0.7],
        [318, 250, 0.75],
      ]
        .map(
          ([cx, cy, scale]) => `
          <g transform="translate(${cx} ${cy}) scale(${scale})" opacity=".7">
            ${Array.from({ length: 12 }, (_, i) => {
              const angle = (Math.PI * 2 * i) / 12;
              return `<line class="m-line" x1="${(Math.cos(angle) * 16).toFixed(1)}" y1="${(Math.sin(angle) * 16).toFixed(1)}" x2="${(Math.cos(angle) * 62).toFixed(1)}" y2="${(Math.sin(angle) * 62).toFixed(1)}"/>`;
            }).join("")}
            <circle class="m-fill" cx="0" cy="0" r="6"/>
          </g>`
        )
        .join("")}
      ${Array.from({ length: 14 }, (_, i) => {
        const x = 50 + ((i * 73) % 310);
        const y = 50 + ((i * 97) % 300);
        return `<circle class="m-dot" cx="${x}" cy="${y}" r="${1 + (i % 3)}" opacity="${0.2 + (i % 4) * 0.12}"/>`;
      }).join("")}
      <path class="m-line-soft" d="M136 352h128M160 368h80" opacity=".3"/>
    `),
};

export function motifFor(name, extraClass = "") {
  const builder = MOTIFS[name] || MOTIFS.constellation;
  return builder(extraClass);
}
