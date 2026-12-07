/**
 * Lightweight, bespoke editorial cover illustrations for Clorzilla Guides.
 * Generates crisp 1200×630 data-URI SVG art cards tailored to each guide category
 * and theme so every article renders instantly with zero external image dependencies.
 */

export type GuideCategory =
  | 'Printing Guides'
  | 'Coloring Tips'
  | 'Parenting & Kids'
  | 'Seasonal Activities';

interface CoverPalette {
  bg: string;
  accent: string;
  accentSoft: string;
  ink: string;
  badge: string;
}

const CATEGORY_PALETTES: Record<GuideCategory, CoverPalette> = {
  'Printing Guides': {
    bg: '#F4F8FA',
    accent: '#2A9D8F',
    accentSoft: '#D7F2EE',
    ink: '#0F1E36',
    badge: 'PRINTING STUDIO',
  },
  'Coloring Tips': {
    bg: '#FFF6F0',
    accent: '#E63946',
    accentSoft: '#FFE0E3',
    ink: '#0F1E36',
    badge: 'COLORING CRAFT',
  },
  'Parenting & Kids': {
    bg: '#FFFBEB',
    accent: '#D97706',
    accentSoft: '#FEF0C7',
    ink: '#0F1E36',
    badge: 'KIDS & LEARNING',
  },
  'Seasonal Activities': {
    bg: '#F5F3FF',
    accent: '#7C3AED',
    accentSoft: '#EDE9FE',
    ink: '#0F1E36',
    badge: 'SEASONAL FUN',
  },
};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildCategoryMotif(category: GuideCategory, palette: CoverPalette): string {
  if (category === 'Printing Guides') {
    return `
      <!-- A4 vs US Letter Crisp Sheet Diagrams -->
      <g transform="translate(690, 96)">
        <rect x="0" y="34" width="190" height="252" rx="14" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="5"/>
        <rect x="24" y="64" width="142" height="14" rx="7" fill="${palette.accentSoft}"/>
        <rect x="24" y="96" width="142" height="118" rx="10" fill="none" stroke="${palette.accent}" stroke-width="4" stroke-dasharray="10 8"/>
        <text x="95" y="164" text-anchor="middle" font-family="system-ui, sans-serif" font-size="34" font-weight="800" fill="${palette.ink}">US</text>
        <text x="95" y="256" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#64748B">8.5 × 11 in</text>

        <rect x="216" y="10" width="184" height="276" rx="14" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="5"/>
        <rect x="240" y="40" width="136" height="14" rx="7" fill="${palette.accent}"/>
        <rect x="240" y="72" width="136" height="144" rx="10" fill="${palette.accentSoft}" stroke="${palette.ink}" stroke-width="3.5"/>
        <text x="308" y="156" text-anchor="middle" font-family="system-ui, sans-serif" font-size="38" font-weight="800" fill="${palette.ink}">A4</text>
        <text x="308" y="256" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#64748B">210 × 297 mm</text>
      </g>
    `;
  }

  if (category === 'Coloring Tips') {
    return `
      <!-- Colored Pencils & Swatch Palette Wheel -->
      <g transform="translate(700, 92)">
        <circle cx="215" cy="195" r="142" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="5"/>
        <circle cx="155" cy="145" r="32" fill="#E63946"/>
        <circle cx="235" cy="128" r="30" fill="#FFB703"/>
        <circle cx="288" cy="192" r="28" fill="#2A9D8F"/>
        <circle cx="242" cy="264" r="30" fill="#2563EB"/>
        <circle cx="160" cy="252" r="26" fill="#7C3AED"/>
        <circle cx="215" cy="195" r="28" fill="#FAF8F5" stroke="${palette.ink}" stroke-width="4"/>
        <!-- Pencil -->
        <g transform="translate(80, 295) rotate(-32)">
          <rect x="0" y="0" width="240" height="32" rx="6" fill="#FFB703" stroke="${palette.ink}" stroke-width="4.5"/>
          <polygon points="240,0 282,16 240,32" fill="#FDE68A" stroke="${palette.ink}" stroke-width="4.5"/>
          <polygon points="266,10 282,16 266,22" fill="#E63946"/>
          <rect x="-24" y="0" width="28" height="32" rx="6" fill="#FDA4AF" stroke="${palette.ink}" stroke-width="4.5"/>
        </g>
      </g>
    `;
  }

  if (category === 'Parenting & Kids') {
    return `
      <!-- Friendly Star, Tracing Wave & Crayon Notebook -->
      <g transform="translate(690, 96)">
        <rect x="24" y="20" width="356" height="270" rx="22" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="5"/>
        <path d="M68 115 C120 55, 175 175, 230 115 C270 72, 310 135, 342 105" fill="none" stroke="#2A9D8F" stroke-width="8" stroke-linecap="round" stroke-dasharray="14 14"/>
        <circle cx="68" cy="115" r="14" fill="#E63946" stroke="${palette.ink}" stroke-width="4"/>
        <circle cx="342" cy="105" r="14" fill="#FFB703" stroke="${palette.ink}" stroke-width="4"/>
        <!-- Star badge -->
        <polygon points="122,180 135,208 166,212 143,232 149,262 122,247 95,262 101,232 78,212 109,208" fill="#FFB703" stroke="${palette.ink}" stroke-width="4.5"/>
        <rect x="195" y="196" width="144" height="18" rx="9" fill="${palette.accentSoft}"/>
        <rect x="195" y="228" width="108" height="18" rx="9" fill="#E2E8F0"/>
      </g>
    `;
  }

  // Seasonal Activities
  return `
    <!-- Festive Banner, Sun, Snowflake & Autumn Leaf -->
    <g transform="translate(690, 92)">
      <rect x="18" y="22" width="366" height="272" rx="22" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="5"/>
      <path d="M18 68 Q201 124 384 68" fill="none" stroke="${palette.ink}" stroke-width="4"/>
      <polygon points="72,82 118,90 92,130" fill="#E63946" stroke="${palette.ink}" stroke-width="3.5"/>
      <polygon points="150,94 198,96 174,138" fill="#FFB703" stroke="${palette.ink}" stroke-width="3.5"/>
      <polygon points="228,94 276,90 254,134" fill="#2A9D8F" stroke="${palette.ink}" stroke-width="3.5"/>
      <polygon points="304,84 350,74 334,120" fill="#7C3AED" stroke="${palette.ink}" stroke-width="3.5"/>
      <!-- Calendar + Star -->
      <rect x="76" y="158" width="108" height="102" rx="14" fill="${palette.accentSoft}" stroke="${palette.ink}" stroke-width="4"/>
      <rect x="76" y="158" width="108" height="28" rx="10" fill="${palette.accent}"/>
      <text x="130" y="232" text-anchor="middle" font-family="system-ui, sans-serif" font-size="36" font-weight="800" fill="${palette.ink}">25</text>
      <circle cx="272" cy="210" r="48" fill="#FEF3C7" stroke="${palette.ink}" stroke-width="4"/>
      <polygon points="272,175 282,199 308,202 288,218 294,244 272,230 250,244 256,218 236,202 262,199" fill="#FFB703" stroke="${palette.ink}" stroke-width="3.5"/>
    </g>
  `;
}

export function buildGuideCoverDataUri(
  title: string,
  category: GuideCategory,
  subtitle?: string
): string {
  const palette = CATEGORY_PALETTES[category] || CATEGORY_PALETTES['Coloring Tips'];
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > 24 && current) {
      lines.push(current);
      current = w;
      if (lines.length >= 3) break;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current && lines.length < 3) {
    lines.push(current);
  }
  const titleSvg = lines
    .map(
      (line, i) =>
        `<text x="72" y="${238 + i * 58}" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="800" fill="${palette.ink}">${escapeXml(line)}</text>`
    )
    .join('');

  const subText = (subtitle || 'Clorzilla Editorial Guide · Free 300 DPI Printables').slice(0, 56);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${palette.bg}"/>
    <circle cx="1090" cy="90" r="170" fill="${palette.accentSoft}" opacity="0.65"/>
    <circle cx="120" cy="590" r="140" fill="${palette.accentSoft}" opacity="0.55"/>
    <rect x="44" y="44" width="1112" height="542" rx="28" fill="none" stroke="${palette.ink}" stroke-opacity="0.1" stroke-width="3"/>
    <!-- Brand pill -->
    <rect x="72" y="96" width="248" height="44" rx="22" fill="${palette.accent}"/>
    <text x="196" y="125" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="800" letter-spacing="1.5" fill="#FFFFFF">${escapeXml(palette.badge)}</text>
    ${titleSvg}
    <text x="72" y="458" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="#475569">${escapeXml(subText)}</text>
    <!-- Footer mark -->
    <rect x="72" y="510" width="32" height="32" rx="8" fill="#E63946"/>
    <text x="116" y="534" font-family="system-ui, sans-serif" font-size="22" font-weight="800" fill="${palette.ink}">Clorzilla.com</text>
    ${buildCategoryMotif(category, palette)}
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function resolveGuideFeaturedImage(
  featuredImage: string | undefined,
  title: string,
  category: GuideCategory,
  subtitle?: string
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
  return buildGuideCoverDataUri(title, category, subtitle);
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
      // Fallback for older browsers without WebP canvas encoder
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    const base64Part = dataUrl.split(',')[1] || '';
    const byteSize = Math.round((base64Part.length * 3) / 4);
    return { dataUrl, width: targetW, height: targetH, byteSize };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
