/**
 * Bespoke, 100% text-free editorial cover illustrations for Clorzilla Guides.
 * Each guide topic renders a clean, distinct 1200×630 vector scene with zero
 * baked-in or clipped text—allowing HTML card headings & excerpts to stay crisp
 * and legible at every viewport size.
 */

export type GuideCategory =
  | 'Printing Guides'
  | 'Coloring Tips'
  | 'Parenting & Kids'
  | 'Seasonal Activities';

type GuideSceneId =
  | 'paper-sizes'
  | 'fine-motor-kids'
  | 'color-blending'
  | 'tracing-stations'
  | 'thanksgiving-craft'
  | 'christmas-craft'
  | 'mindful-mandala'
  | 'classroom-printer'
  | 'rainy-day-pack';

interface ScenePalette {
  bg: string;
  wash1: string;
  wash2: string;
  ink: string;
}

const SCENE_PALETTES: Record<GuideSceneId, ScenePalette> = {
  'paper-sizes': { bg: '#EFF8F7', wash1: '#CCFBF1', wash2: '#E0F2FE', ink: '#0F1E36' },
  'fine-motor-kids': { bg: '#FFF9EB', wash1: '#FEF0C7', wash2: '#FFE4E6', ink: '#0F1E36' },
  'color-blending': { bg: '#FFF5F5', wash1: '#FFE0E3', wash2: '#FEF3C7', ink: '#0F1E36' },
  'tracing-stations': { bg: '#F0F9FF', wash1: '#DBEAFE', wash2: '#D1FAE5', ink: '#0F1E36' },
  'thanksgiving-craft': { bg: '#FFF7ED', wash1: '#FFEDD5', wash2: '#FEF3C7', ink: '#0F1E36' },
  'christmas-craft': { bg: '#F3FAF7', wash1: '#DCFCE7', wash2: '#FFE4E6', ink: '#0F1E36' },
  'mindful-mandala': { bg: '#F6F4FF', wash1: '#EDE9FE', wash2: '#E0F2FE', ink: '#0F1E36' },
  'classroom-printer': { bg: '#F1F5F9', wash1: '#E2E8F0', wash2: '#CCFBF1', ink: '#0F1E36' },
  'rainy-day-pack': { bg: '#EFF6FF', wash1: '#DBEAFE', wash2: '#FEF3C7', ink: '#0F1E36' },
};

function resolveSceneId(
  title: string,
  category: GuideCategory,
  slug?: string
): GuideSceneId {
  const hay = `${slug || ''} ${title}`.toLowerCase();

  if (hay.includes('a4') || hay.includes('letter') || hay.includes('margin')) {
    return 'paper-sizes';
  }
  if (hay.includes('ink-saving') || hay.includes('checklist') || hay.includes('printer')) {
    return 'classroom-printer';
  }
  if (hay.includes('rainy') || hay.includes('travel') || hay.includes('pack')) {
    return 'rainy-day-pack';
  }
  if (hay.includes('tracing') || hay.includes('preschool') || hay.includes('station')) {
    return 'tracing-stations';
  }
  if (hay.includes('benefit') || hay.includes('fine-motor') || hay.includes('pencil grip')) {
    return 'fine-motor-kids';
  }
  if (hay.includes('thanksgiving') || hay.includes('placemat') || hay.includes('autumn')) {
    return 'thanksgiving-craft';
  }
  if (hay.includes('christmas') || hay.includes('ornament') || hay.includes('gift tag')) {
    return 'christmas-craft';
  }
  if (hay.includes('mandala') || hay.includes('mindful') || hay.includes('stress')) {
    return 'mindful-mandala';
  }
  if (hay.includes('blending') || hay.includes('shading') || hay.includes('crayon')) {
    return 'color-blending';
  }

  if (category === 'Printing Guides') return 'paper-sizes';
  if (category === 'Coloring Tips') return 'color-blending';
  if (category === 'Parenting & Kids') return 'fine-motor-kids';
  return 'christmas-craft';
}

function renderSceneArtwork(scene: GuideSceneId, ink: string): string {
  switch (scene) {
    case 'paper-sizes':
      return `
        <!-- Dual Proportional Print Sheets + Precision Ruler + Crop Marks (Zero Text) -->
        <g transform="translate(170, 74)">
          <!-- Left Sheet (US Letter Proportion) -->
          <rect x="40" y="70" width="290" height="374" rx="22" fill="#FFFFFF" stroke="${ink}" stroke-width="6"/>
          <rect x="76" y="108" width="218" height="260" rx="14" fill="#F0FDFA" stroke="#2A9D8F" stroke-width="5" stroke-dasharray="14 10"/>
          <!-- Mini Botanical Outline Inside Sheet -->
          <circle cx="185" cy="238" r="56" fill="#FFFFFF" stroke="${ink}" stroke-width="5"/>
          <circle cx="185" cy="170" r="24" fill="#FFE4E6" stroke="${ink}" stroke-width="4.5"/>
          <circle cx="246" cy="214" r="24" fill="#FEF3C7" stroke="${ink}" stroke-width="4.5"/>
          <circle cx="226" cy="284" r="24" fill="#CCFBF1" stroke="${ink}" stroke-width="4.5"/>
          <circle cx="144" cy="284" r="24" fill="#DBEAFE" stroke="${ink}" stroke-width="4.5"/>
          <circle cx="124" cy="214" r="24" fill="#EDE9FE" stroke="${ink}" stroke-width="4.5"/>
          <circle cx="185" cy="238" r="24" fill="#FFB703" stroke="${ink}" stroke-width="4.5"/>

          <!-- Right Sheet (A4 Proportion, Taller & Narrower) -->
          <rect x="378" y="34" width="286" height="410" rx="22" fill="#FFFFFF" stroke="${ink}" stroke-width="6"/>
          <rect x="414" y="72" width="214" height="304" rx="14" fill="#EFF6FF" stroke="#0F1E36" stroke-width="4.5" stroke-dasharray="14 10"/>
          <!-- Clean Geometric Grid Preview -->
          <rect x="454" y="116" width="134" height="96" rx="14" fill="#FFFFFF" stroke="${ink}" stroke-width="4.5"/>
          <polygon points="521,134 556,192 486,192" fill="#2A9D8F" stroke="${ink}" stroke-width="4"/>
          <circle cx="490" cy="286" r="38" fill="#FFB703" stroke="${ink}" stroke-width="4.5"/>
          <rect x="546" y="250" width="52" height="72" rx="12" fill="#E63946" stroke="${ink}" stroke-width="4.5"/>

          <!-- Measuring Ruler Bar Across Bottom -->
          <rect x="708" y="64" width="76" height="368" rx="16" fill="#FFB703" stroke="${ink}" stroke-width="5.5"/>
          <line x1="708" y1="112" x2="744" y2="112" stroke="${ink}" stroke-width="5"/>
          <line x1="708" y1="156" x2="732" y2="156" stroke="${ink}" stroke-width="4.5"/>
          <line x1="708" y1="200" x2="748" y2="200" stroke="${ink}" stroke-width="5"/>
          <line x1="708" y1="244" x2="732" y2="244" stroke="${ink}" stroke-width="4.5"/>
          <line x1="708" y1="288" x2="748" y2="288" stroke="${ink}" stroke-width="5"/>
          <line x1="708" y1="332" x2="732" y2="332" stroke="${ink}" stroke-width="4.5"/>
          <line x1="708" y1="376" x2="744" y2="376" stroke="${ink}" stroke-width="5"/>
        </g>
      `;

    case 'fine-motor-kids':
      return `
        <!-- Joyful Sketchpad, Rainbow Crayons & Star Stamps (Fine Motor Skills) -->
        <g transform="translate(160, 74)">
          <rect x="120" y="34" width="560" height="410" rx="28" fill="#FFFFFF" stroke="${ink}" stroke-width="6"/>
          <!-- Spiral Notebook Rings -->
          <circle cx="210" cy="34" r="16" fill="#FAF8F5" stroke="${ink}" stroke-width="5"/>
          <circle cx="310" cy="34" r="16" fill="#FAF8F5" stroke="${ink}" stroke-width="5"/>
          <circle cx="410" cy="34" r="16" fill="#FAF8F5" stroke="${ink}" stroke-width="5"/>
          <circle cx="510" cy="34" r="16" fill="#FAF8F5" stroke="${ink}" stroke-width="5"/>
          <circle cx="590" cy="34" r="16" fill="#FAF8F5" stroke="${ink}" stroke-width="5"/>
          <!-- Rainbow Arc Drawing Inside Pad -->
          <path d="M220 336 A180 180 0 0 1 580 336" fill="none" stroke="#E63946" stroke-width="26" stroke-linecap="round"/>
          <path d="M258 336 A142 142 0 0 1 542 336" fill="none" stroke="#FFB703" stroke-width="26" stroke-linecap="round"/>
          <path d="M296 336 A104 104 0 0 1 504 336" fill="none" stroke="#2A9D8F" stroke-width="26" stroke-linecap="round"/>
          <path d="M334 336 A66 66 0 0 1 466 336" fill="none" stroke="#2563EB" stroke-width="26" stroke-linecap="round"/>
          <!-- Friendly Clouds -->
          <circle cx="220" cy="344" r="34" fill="#FFFFFF" stroke="${ink}" stroke-width="5"/>
          <circle cx="256" cy="350" r="28" fill="#FFFFFF" stroke="${ink}" stroke-width="5"/>
          <circle cx="580" cy="344" r="34" fill="#FFFFFF" stroke="${ink}" stroke-width="5"/>
          <circle cx="544" cy="350" r="28" fill="#FFFFFF" stroke="${ink}" stroke-width="5"/>
          <!-- Left & Right Jumbo Wax Crayons -->
          <g transform="translate(22, 130) rotate(-14)">
            <rect x="0" y="54" width="64" height="230" rx="12" fill="#E63946" stroke="${ink}" stroke-width="5.5"/>
            <polygon points="8,54 32,0 56,54" fill="#E63946" stroke="${ink}" stroke-width="5.5"/>
            <rect x="0" y="102" width="64" height="22" fill="${ink}"/>
            <rect x="0" y="218" width="64" height="22" fill="${ink}"/>
          </g>
          <g transform="translate(760, 118) rotate(14)">
            <rect x="0" y="54" width="64" height="230" rx="12" fill="#2A9D8F" stroke="${ink}" stroke-width="5.5"/>
            <polygon points="8,54 32,0 56,54" fill="#2A9D8F" stroke="${ink}" stroke-width="5.5"/>
            <rect x="0" y="102" width="64" height="22" fill="${ink}"/>
            <rect x="0" y="218" width="64" height="22" fill="${ink}"/>
          </g>
        </g>
      `;

    case 'color-blending':
      return `
        <!-- Artist Palette Wheel + Blending Ribbons + Colored Pencils -->
        <g transform="translate(170, 62)">
          <!-- Blended Gradient Swatch Ribbon -->
          <rect x="46" y="346" width="760" height="72" rx="36" fill="#FFFFFF" stroke="${ink}" stroke-width="5.5"/>
          <circle cx="110" cy="382" r="26" fill="#E63946"/>
          <circle cx="215" cy="382" r="26" fill="#F97316"/>
          <circle cx="320" cy="382" r="26" fill="#FFB703"/>
          <circle cx="425" cy="382" r="26" fill="#2A9D8F"/>
          <circle cx="530" cy="382" r="26" fill="#2563EB"/>
          <circle cx="635" cy="382" r="26" fill="#7C3AED"/>
          <circle cx="740" cy="382" r="26" fill="#EC4899"/>
          <!-- Palette Circle -->
          <circle cx="270" cy="186" r="146" fill="#FFFFFF" stroke="${ink}" stroke-width="6"/>
          <circle cx="204" cy="134" r="32" fill="#E63946"/>
          <circle cx="294" cy="112" r="30" fill="#FFB703"/>
          <circle cx="352" cy="180" r="28" fill="#2A9D8F"/>
          <circle cx="300" cy="256" r="30" fill="#2563EB"/>
          <circle cx="206" cy="242" r="28" fill="#7C3AED"/>
          <circle cx="270" cy="186" r="28" fill="#FFF5F5" stroke="${ink}" stroke-width="4.5"/>
          <!-- Three Diagonal Colored Pencils -->
          <g transform="translate(476, 224) rotate(-32)">
            <rect x="0" y="0" width="260" height="36" rx="8" fill="#FFB703" stroke="${ink}" stroke-width="5"/>
            <polygon points="260,0 306,18 260,36" fill="#FEF3C7" stroke="${ink}" stroke-width="5"/>
            <polygon points="288,11 306,18 288,25" fill="#E63946"/>
            <rect x="-28" y="0" width="32" height="36" rx="8" fill="#FDA4AF" stroke="${ink}" stroke-width="5"/>
          </g>
          <g transform="translate(524, 286) rotate(-32)">
            <rect x="0" y="0" width="230" height="34" rx="8" fill="#2A9D8F" stroke="${ink}" stroke-width="5"/>
            <polygon points="230,0 274,17 230,34" fill="#FEF3C7" stroke="${ink}" stroke-width="5"/>
            <polygon points="256,10 274,17 256,24" fill="#2563EB"/>
          </g>
        </g>
      `;

    case 'tracing-stations':
      return `
        <!-- Preschool Dashed Path Tracing Board + Stars + Pencil -->
        <g transform="translate(155, 70)">
          <rect x="55" y="30" width="780" height="426" rx="28" fill="#FFFFFF" stroke="${ink}" stroke-width="6"/>
          <!-- Row 1: Curved Wave Trace -->
          <circle cx="136" cy="132" r="24" fill="#E63946" stroke="${ink}" stroke-width="5"/>
          <path d="M180 132 C250 62, 320 202, 390 132 C460 62, 530 202, 600 132 C645 86, 685 110, 710 132" fill="none" stroke="#2A9D8F" stroke-width="11" stroke-linecap="round" stroke-dasharray="18 16"/>
          <polygon points="758,104 767,124 788,127 772,141 776,162 758,151 740,162 744,141 728,127 749,124" fill="#FFB703" stroke="${ink}" stroke-width="4.5"/>
          <!-- Row 2: Zigzag Mountain Trace -->
          <rect x="114" y="220" width="44" height="44" rx="10" fill="#2563EB" stroke="${ink}" stroke-width="5"/>
          <path d="M184 242 L252 198 L320 286 L388 198 L456 286 L524 198 L592 286 L660 220 L708 242" fill="none" stroke="#0F1E36" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="16 14"/>
          <circle cx="758" cy="242" r="24" fill="#2A9D8F" stroke="${ink}" stroke-width="5"/>
          <!-- Row 3: Guided Shapes & Looping Path -->
          <polygon points="136,334 162,380 110,380" fill="#FFB703" stroke="${ink}" stroke-width="5"/>
          <path d="M188 358 Q258 310 328 358 T468 358 T608 358 T710 358" fill="none" stroke="#E63946" stroke-width="10" stroke-linecap="round" stroke-dasharray="16 14"/>
          <polygon points="758,332 784,358 758,384 732,358" fill="#7C3AED" stroke="${ink}" stroke-width="5"/>
        </g>
      `;

    case 'thanksgiving-craft':
      return `
        <!-- Autumn Harvest Placemat: Pumpkin, Maple Leaves & Acorns -->
        <g transform="translate(150, 68)">
          <rect x="64" y="34" width="772" height="424" rx="28" fill="#FFFFFF" stroke="${ink}" stroke-width="6"/>
          <rect x="92" y="62" width="716" height="368" rx="18" fill="#FFFBEB" stroke="#D97706" stroke-width="4" stroke-dasharray="14 10"/>
          <!-- Center Stylized Pumpkin -->
          <g transform="translate(334, 128)">
            <path d="M116 32 C116 4, 146 0, 152 24" fill="none" stroke="#2A9D8F" stroke-width="12" stroke-linecap="round"/>
            <ellipse cx="64" cy="148" rx="56" ry="96" fill="#FB923C" stroke="${ink}" stroke-width="5.5"/>
            <ellipse cx="168" cy="148" rx="56" ry="96" fill="#FB923C" stroke="${ink}" stroke-width="5.5"/>
            <ellipse cx="116" cy="148" rx="64" ry="104" fill="#F97316" stroke="${ink}" stroke-width="5.5"/>
          </g>
          <!-- Left Autumn Leaf -->
          <g transform="translate(160, 168) rotate(-18)">
            <path d="M46 130 C10 92, 8 42, 46 8 C84 42, 82 92, 46 130 Z" fill="#E63946" stroke="${ink}" stroke-width="5"/>
            <line x1="46" y1="22" x2="46" y2="152" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
          </g>
          <!-- Right Golden Leaf -->
          <g transform="translate(652, 162) rotate(18)">
            <path d="M46 130 C10 92, 8 42, 46 8 C84 42, 82 92, 46 130 Z" fill="#FFB703" stroke="${ink}" stroke-width="5"/>
            <line x1="46" y1="22" x2="46" y2="152" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
          </g>
          <!-- Corner Acorn Dots -->
          <circle cx="152" cy="116" r="16" fill="#FFB703" stroke="${ink}" stroke-width="4"/>
          <circle cx="748" cy="116" r="16" fill="#2A9D8F" stroke="${ink}" stroke-width="4"/>
          <circle cx="152" cy="378" r="16" fill="#2A9D8F" stroke="${ink}" stroke-width="4"/>
          <circle cx="748" cy="378" r="16" fill="#E63946" stroke="${ink}" stroke-width="4"/>
        </g>
      `;

    case 'christmas-craft':
      return `
        <!-- Festive Holiday Ornaments, Pine Tree & Gift Tag Craft -->
        <g transform="translate(155, 62)">
          <!-- Pine Tree Left -->
          <g transform="translate(88, 72)">
            <polygon points="130,30 220,162 40,162" fill="#2A9D8F" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
            <polygon points="130,118 242,262 18,262" fill="#2A9D8F" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
            <polygon points="130,210 260,362 0,362" fill="#1F7A6F" stroke="${ink}" stroke-width="5.5" stroke-linejoin="round"/>
            <rect x="104" y="362" width="52" height="60" rx="8" fill="#B45309" stroke="${ink}" stroke-width="5.5"/>
            <!-- Tree Star -->
            <polygon points="130,0 140,22 164,25 146,41 151,64 130,52 109,64 114,41 96,25 120,22" fill="#FFB703" stroke="${ink}" stroke-width="4.5"/>
            <circle cx="102" cy="212" r="14" fill="#E63946" stroke="${ink}" stroke-width="4"/>
            <circle cx="164" cy="276" r="14" fill="#FFB703" stroke="${ink}" stroke-width="4"/>
            <circle cx="88" cy="316" r="14" fill="#FFFFFF" stroke="${ink}" stroke-width="4"/>
          </g>
          <!-- Hanging Ornament Center -->
          <line x1="514" y1="0" x2="514" y2="120" stroke="${ink}" stroke-width="5"/>
          <rect x="488" y="106" width="52" height="30" rx="8" fill="#FFB703" stroke="${ink}" stroke-width="5"/>
          <circle cx="514" cy="242" r="110" fill="#E63946" stroke="${ink}" stroke-width="6"/>
          <path d="M406 242 Q514 196 622 242" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
          <path d="M412 276 Q514 236 616 276" fill="none" stroke="#FFB703" stroke-width="10" stroke-linecap="round"/>
          <!-- Gift Box Right -->
          <g transform="translate(658, 224)">
            <rect x="0" y="50" width="180" height="164" rx="18" fill="#FFFFFF" stroke="${ink}" stroke-width="6"/>
            <rect x="74" y="50" width="32" height="164" fill="#2A9D8F" stroke="${ink}" stroke-width="4.5"/>
            <rect x="0" y="116" width="180" height="32" fill="#2A9D8F" stroke="${ink}" stroke-width="4.5"/>
            <circle cx="64" cy="34" r="24" fill="#E63946" stroke="${ink}" stroke-width="5"/>
            <circle cx="116" cy="34" r="24" fill="#E63946" stroke="${ink}" stroke-width="5"/>
          </g>
        </g>
      `;

    case 'mindful-mandala':
      return `
        <!-- Symmetrical Botanical Mandala Medallion -->
        <g transform="translate(600, 315)">
          <circle cx="0" cy="0" r="236" fill="#FFFFFF" stroke="${ink}" stroke-width="6"/>
          <circle cx="0" cy="0" r="204" fill="none" stroke="#7C3AED" stroke-width="4" stroke-dasharray="12 10"/>
          <!-- 12 Outer Petals -->
          ${Array.from({ length: 12 }, (_, i) => {
            const deg = i * 30;
            const fill = i % 3 === 0 ? '#EDE9FE' : i % 3 === 1 ? '#CCFBF1' : '#FEF3C7';
            return `<g transform="rotate(${deg})"><ellipse cx="0" cy="-142" rx="34" ry="62" fill="${fill}" stroke="${ink}" stroke-width="4.5"/></g>`;
          }).join('')}
          <!-- 8 Inner Petals -->
          ${Array.from({ length: 8 }, (_, i) => {
            const deg = i * 45;
            const fill = i % 2 === 0 ? '#2A9D8F' : '#7C3AED';
            return `<g transform="rotate(${deg})"><ellipse cx="0" cy="-76" rx="22" ry="42" fill="${fill}" stroke="${ink}" stroke-width="4"/></g>`;
          }).join('')}
          <circle cx="0" cy="0" r="46" fill="#FFB703" stroke="${ink}" stroke-width="5"/>
          <circle cx="0" cy="0" r="20" fill="#FFFFFF" stroke="${ink}" stroke-width="4.5"/>
        </g>
      `;

    case 'classroom-printer':
      return `
        <!-- Clean Classroom Printer + Fresh Crisp Printed Sheets + Checkmarks -->
        <g transform="translate(175, 76)">
          <!-- Top Paper Stack -->
          <rect x="190" y="18" width="276" height="118" rx="16" fill="#FFFFFF" stroke="${ink}" stroke-width="5.5"/>
          <!-- Printer Body -->
          <rect x="82" y="114" width="492" height="194" rx="28" fill="#0F1E36" stroke="${ink}" stroke-width="6"/>
          <circle cx="496" cy="170" r="14" fill="#2A9D8F"/>
          <circle cx="452" cy="170" r="14" fill="#FFB703"/>
          <rect x="136" y="160" width="212" height="22" rx="11" fill="#334155"/>
          <!-- Printed Output Sheet -->
          <rect x="170" y="256" width="316" height="206" rx="18" fill="#FFFFFF" stroke="${ink}" stroke-width="5.5"/>
          <circle cx="244" cy="330" r="26" fill="#CCFBF1" stroke="${ink}" stroke-width="4.5"/>
          <rect x="294" y="314" width="144" height="16" rx="8" fill="#CBD5E1"/>
          <rect x="294" y="344" width="106" height="16" rx="8" fill="#E2E8F0"/>
          <rect x="218" y="388" width="220" height="42" rx="12" fill="#F8FAFC" stroke="#2A9D8F" stroke-width="4" stroke-dasharray="10 8"/>
          <!-- Clipboard Checklist Right -->
          <rect x="618" y="88" width="224" height="316" rx="22" fill="#FFFFFF" stroke="${ink}" stroke-width="5.5"/>
          <rect x="682" y="66" width="96" height="36" rx="12" fill="#2A9D8F" stroke="${ink}" stroke-width="5"/>
          <circle cx="662" cy="168" r="18" fill="#2A9D8F"/>
          <path d="M654 168 L660 174 L672 162" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="698" y="160" width="112" height="16" rx="8" fill="#CBD5E1"/>
          <circle cx="662" cy="240" r="18" fill="#2A9D8F"/>
          <path d="M654 240 L660 246 L672 234" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="698" y="232" width="96" height="16" rx="8" fill="#CBD5E1"/>
          <circle cx="662" cy="312" r="18" fill="#FFB703"/>
          <path d="M654 312 L660 318 L672 306" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="698" y="304" width="104" height="16" rx="8" fill="#CBD5E1"/>
        </g>
      `;

    case 'rainy-day-pack':
      return `
        <!-- Travel Activity Folder + Rain Cloud + Umbrella + Crayon Pack -->
        <g transform="translate(150, 72)">
          <!-- Friendly Rain Cloud Top Left -->
          <g transform="translate(52, 26)">
            <circle cx="80" cy="96" r="46" fill="#FFFFFF" stroke="${ink}" stroke-width="5.5"/>
            <circle cx="144" cy="76" r="56" fill="#FFFFFF" stroke="${ink}" stroke-width="5.5"/>
            <circle cx="212" cy="98" r="44" fill="#FFFFFF" stroke="${ink}" stroke-width="5.5"/>
            <rect x="74" y="98" width="142" height="44" fill="#FFFFFF"/>
            <line x1="72" y1="142" x2="220" y2="142" stroke="${ink}" stroke-width="5.5"/>
            <!-- Raindrops -->
            <circle cx="102" cy="186" r="10" fill="#2563EB"/>
            <circle cx="148" cy="206" r="10" fill="#2A9D8F"/>
            <circle cx="194" cy="184" r="10" fill="#2563EB"/>
          </g>
          <!-- Bright Travel Activity Binder Center -->
          <g transform="translate(332, 46)">
            <rect x="0" y="22" width="320" height="390" rx="26" fill="#FFB703" stroke="${ink}" stroke-width="6"/>
            <rect x="28" y="54" width="264" height="326" rx="18" fill="#FFFFFF" stroke="${ink}" stroke-width="5"/>
            <!-- Folded Corner + Star Sticker -->
            <polygon points="160,118 179,160 225,165 190,196 199,242 160,218 121,242 130,196 95,165 141,160" fill="#E63946" stroke="${ink}" stroke-width="5"/>
            <rect x="86" y="286" width="148" height="20" rx="10" fill="#2A9D8F"/>
            <rect x="112" y="324" width="96" height="16" rx="8" fill="#CBD5E1"/>
          </g>
          <!-- Travel Backpack / Pouch Right -->
          <g transform="translate(700, 146)">
            <path d="M56 36 C56 0, 124 0, 124 36" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
            <rect x="16" y="36" width="148" height="224" rx="34" fill="#2A9D8F" stroke="${ink}" stroke-width="6"/>
            <rect x="42" y="136" width="96" height="92" rx="18" fill="#FFFFFF" stroke="${ink}" stroke-width="5"/>
            <line x1="60" y1="168" x2="120" y2="168" stroke="#E63946" stroke-width="8" stroke-linecap="round"/>
          </g>
        </g>
      `;
  }
}

export function buildGuideCoverDataUri(
  title: string,
  category: GuideCategory,
  _subtitle?: string,
  slug?: string
): string {
  const scene = resolveSceneId(title, category, slug);
  const palette = SCENE_PALETTES[scene];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${palette.bg}"/>
    <circle cx="1080" cy="110" r="190" fill="${palette.wash1}" opacity="0.72"/>
    <circle cx="130" cy="540" r="175" fill="${palette.wash2}" opacity="0.7"/>
    <rect x="36" y="36" width="1128" height="558" rx="30" fill="none" stroke="${palette.ink}" stroke-opacity="0.08" stroke-width="3"/>
    ${renderSceneArtwork(scene, palette.ink)}
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function resolveGuideFeaturedImage(
  featuredImage: string | undefined,
  title: string,
  category: GuideCategory,
  subtitle?: string,
  slug?: string
): string {
  if (
    featuredImage &&
    (featuredImage.startsWith('data:image/') ||
      featuredImage.startsWith('https://') ||
      featuredImage.startsWith('http://') ||
      featuredImage.startsWith('/'))
  ) {
    return featuredImage;
  }
  return buildGuideCoverDataUri(title, category, subtitle, slug);
}

/**
 * Client-side WebP conversion & compression for featured image uploads in /admin/guides.
 * Validates MIME type and file size (max 10 MB), scales to fit within 1200x630,
 * and exports a lightweight WebP data URL suitable for static JSON / Cloudflare Pages storage.
 */
export async function compressImageFileToWebP(
  file: File,
  maxWidth = 1200,
  maxHeight = 630,
  quality = 0.82
): Promise<{ dataUrl: string; width: number; height: number; byteSize: number }> {
  const MAX_BYTES = 10 * 1024 * 1024;
  const ALLOWED = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml']);
  if (file.size <= 0 || file.size > MAX_BYTES) {
    throw new Error('Image must be smaller than 10 MB.');
  }
  if (file.type && !ALLOWED.has(file.type)) {
    throw new Error('Please upload a PNG, JPG, WebP, GIF, or SVG image.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode the selected image file.'));
      el.src = objectUrl;
    });

    const natW = img.naturalWidth || maxWidth;
    const natH = img.naturalHeight || maxHeight;
    const ratio = Math.min(1, maxWidth / natW, maxHeight / natH);
    const targetW = Math.max(1, Math.round(natW * ratio));
    const targetH = Math.max(1, Math.round(natH * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for WebP conversion.');
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let dataUrl = canvas.toDataURL('image/webp', quality);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    const base64Part = dataUrl.split(',')[1] || '';
    const byteSize = Math.round((base64Part.length * 3) / 4);
    return { dataUrl, width: targetW, height: targetH, byteSize };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
