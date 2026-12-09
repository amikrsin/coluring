import { ColoringSheet } from '../types';

export interface EditorialGuideParams {
  id?: string;
  title: string;
  category: string;
  categoryLabel?: string;
  subcategory?: string;
  difficulty: 'easy' | 'medium' | 'detailed';
  ageRange: string;
  description?: string;
  tags?: string[];
}

export interface PaletteSwatch {
  name: string;
  hex: string;
  usage: string;
}

export interface SheetFaqItem {
  q: string;
  a: string;
}

export interface SheetGuideLink {
  slug: string;
  title: string;
  summary: string;
}

interface CategoryEditorialProfile {
  learningFocus: string;
  paletteSuggestion: string;
  classroomIdea: string;
  swatches: PaletteSwatch[];
  guideLink: SheetGuideLink;
}

const CATEGORY_PROFILES: Record<string, CategoryEditorialProfile> = {
  dinosaurs: {
    learningFocus:
      'counting plates or scales, naming prehistoric body parts, and practicing steady crayon control along sweeping curves and bold outlines',
    paletteSuggestion:
      'sage and moss greens for the body, warm amber or terracotta along dorsal plates and spines, plus bright sky blues and sunny meadow tones in the background',
    classroomIdea:
      'pair this printable with a short herbivore vs. carnivore sorting talk or a dinosaur fossil story circle',
    swatches: [
      { name: 'Moss Green', hex: '#588157', usage: 'Main body & tail shading' },
      { name: 'Terracotta', hex: '#E07A5F', usage: 'Plates, spikes & crests' },
      { name: 'Amber Gold', hex: '#F2CC8F', usage: 'Belly & sunlit highlights' },
      { name: 'Sky Blue', hex: '#72B5E8', usage: 'Open prehistoric sky' },
      { name: 'Fern Leaf', hex: '#3A5A40', usage: 'Volcano ferns & ground' },
    ],
    guideLink: {
      slug: 'coloring-benefits-for-kids-ages-3-to-8',
      title: 'Coloring Benefits for Kids: Fine-Motor Skills, Focus & Pencil Grip',
      summary: 'See how themed printables build hand strength and focus in 15 minutes a day.',
    },
  },
  fantasy: {
    learningFocus:
      'imaginative storytelling, layering gradients across wings or castles, and practicing controlled wrist movements around stars and floral borders',
    paletteSuggestion:
      'soft pastel lilacs, sky blues, and blush pinks contrasted with golden yellow accents and crisp teal highlights',
    classroomIdea:
      'invite children to write two sentences on the back describing where their character is traveling next',
    swatches: [
      { name: 'Soft Lilac', hex: '#B892FF', usage: 'Manes, robes & magical glow' },
      { name: 'Blush Rose', hex: '#FF99C8', usage: 'Wings, petals & cheeks' },
      { name: 'Starlight Gold', hex: '#FFB703', usage: 'Crowns, stars & trim' },
      { name: 'Lagoon Teal', hex: '#2A9D8F', usage: 'Gemstones & banners' },
      { name: 'Cloud Blue', hex: '#A9DEF9', usage: 'Castles & sky backdrop' },
    ],
    guideLink: {
      slug: 'crayon-marker-pencil-blending-techniques',
      title: 'Color Blending & Shading Techniques with Crayons, Pencils & Markers',
      summary: 'Learn simple two-tone gradient tricks for wings, clouds, and magical accents.',
    },
  },
  holidays: {
    learningFocus:
      'seasonal vocabulary, pattern recognition across festive motifs, and shared table-time focus during family or school celebrations',
    paletteSuggestion:
      'classic seasonal tones mixed with warm metallic-style yellows, deep forest greens, crimson reds, and cozy neutral shading',
    classroomIdea:
      'turn finished pages into classroom bulletin board displays, folded greeting cards, or take-home holiday placemats',
    swatches: [
      { name: 'Festive Crimson', hex: '#D62828', usage: 'Ribbons, hats & focal motifs' },
      { name: 'Evergreen', hex: '#2D6A4F', usage: 'Leaves, wreaths & trim' },
      { name: 'Warm Gold', hex: '#F4A261', usage: 'Bells, stars & candle glow' },
      { name: 'Winter Sky', hex: '#457B9D', usage: 'Snow shadows & background' },
      { name: 'Cocoa Brown', hex: '#7F5539', usage: 'Wood, baskets & antlers' },
    ],
    guideLink: {
      slug: 'christmas-coloring-pages-gift-tags-cards',
      title: 'Holiday Crafting with Coloring Pages: Cards, Gift Tags & Ornaments',
      summary: 'Turn printed holiday pages into handmade keepsakes and table decorations.',
    },
  },
  animals: {
    learningFocus:
      'habitat observation, comparing fur, fin, or feather textures, and building confident hand-eye coordination inside friendly open shapes',
    paletteSuggestion:
      'natural earth tones, ocean blues, and warm sandy yellows paired with playful pops of coral or leaf green for surroundings',
    classroomIdea:
      'ask young learners to name what this animal eats and draw one extra item from its natural habitat in the open background',
    swatches: [
      { name: 'Warm Ochre', hex: '#E9C46A', usage: 'Fur, sand & sunny accents' },
      { name: 'Chestnut', hex: '#9C6644', usage: 'Stripes, spots & branches' },
      { name: 'Ocean Blue', hex: '#219EBC', usage: 'Water, eyes & sky' },
      { name: 'Meadow Green', hex: '#52B788', usage: 'Grass, leaves & hills' },
      { name: 'Coral Blush', hex: '#F28482', usage: 'Ears, cheeks & flowers' },
    ],
    guideLink: {
      slug: 'coloring-benefits-for-kids-ages-3-to-8',
      title: 'Coloring Benefits for Kids: Fine-Motor Skills, Focus & Pencil Grip',
      summary: 'Practical ways parents and teachers turn animal printables into skill-building play.',
    },
  },
  space: {
    learningFocus:
      'early STEM curiosity about planets and spacecraft, tracing geometric circles and fins, and experimenting with light-versus-dark contrast',
    paletteSuggestion:
      'deep midnight indigo or navy for outer space, silver-gray and crimson stripes on spacecraft, and glowing yellows or oranges for stars and rings',
    classroomIdea:
      'use colored pencils to practice shading one bright sunlit side and one shadow side on nearby moons and planets',
    swatches: [
      { name: 'Midnight Navy', hex: '#1D3557', usage: 'Deep space sky' },
      { name: 'Rocket Red', hex: '#E63946', usage: 'Fins, cones & suit stripes' },
      { name: 'Solar Yellow', hex: '#FFB703', usage: 'Stars, flames & planet glow' },
      { name: 'Nebula Teal', hex: '#2A9D8F', usage: 'Planets & visor reflections' },
      { name: 'Lunar Gray', hex: '#8D99AE', usage: 'Craters & metallic panels' },
    ],
    guideLink: {
      slug: 'crayon-marker-pencil-blending-techniques',
      title: 'Color Blending & Shading Techniques with Crayons, Pencils & Markers',
      summary: 'Create glowing planets and deep night-sky gradients without muddying the paper.',
    },
  },
  vehicles: {
    learningFocus:
      'identifying wheels, ladders, and mechanical shapes, practicing directional strokes along stripes, and strengthening pencil grip',
    paletteSuggestion:
      'bold primary reds, cobalt blues, and bright hazard yellows balanced with charcoal tires and cool silver chrome details',
    classroomIdea:
      'great for community-helper lessons or counting wheels, windows, and racing stripes during quiet station time',
    swatches: [
      { name: 'Signal Red', hex: '#E63946', usage: 'Main body panels & sirens' },
      { name: 'Cobalt Blue', hex: '#277DA1', usage: 'Windows & racing stripes' },
      { name: 'Safety Yellow', hex: '#F9C74F', usage: 'Headlights & hazard bands' },
      { name: 'Tire Charcoal', hex: '#334155', usage: 'Wheels, road & tracks' },
      { name: 'Chrome Silver', hex: '#94A3B8', usage: 'Bumpers, ladders & rims' },
    ],
    guideLink: {
      slug: 'rainy-day-coloring-activity-pack-kids',
      title: 'Build a Screen-Free Rainy Day & Travel Coloring Pack in 5 Minutes',
      summary: 'Keep kids happily occupied on flights, road trips, and rainy afternoons.',
    },
  },
  mandalas: {
    learningFocus:
      'mindful breathing, bilateral symmetry awareness, sustained focus, and fine-tipped precision inside repeating botanical or geometric petals',
    paletteSuggestion:
      'a limited 3-to-5 color harmonious palette—such as teal, ochre, and dusty rose, or cool oceanic blues—to make the radial symmetry stand out',
    classroomIdea:
      'works wonderfully for calm-down corners, art-therapy warmups, or screen-free evening relaxation for older kids and adults',
    swatches: [
      { name: 'Deep Teal', hex: '#264653', usage: 'Outer ring anchors' },
      { name: 'Seafoam', hex: '#2A9D8F', usage: 'Repeating petal bands' },
      { name: 'Saffron Gold', hex: '#E9C46A', usage: 'Center medallion' },
      { name: 'Warm Sand', hex: '#F4A261', usage: 'Alternating inner loops' },
      { name: 'Burnt Sienna', hex: '#E76F51', usage: 'High-contrast accent dots' },
    ],
    guideLink: {
      slug: 'mindful-mandala-coloring-stress-relief',
      title: 'Mindful Mandala Coloring: How Symmetrical Patterns Calm Busy Minds',
      summary: 'Explore color-harmony rules and relaxing pacing for intricate symmetrical designs.',
    },
  },
  worksheets: {
    learningFocus:
      'pre-writing pencil control, left-to-right visual tracking, early phonics recognition, and structured independent task completion',
    paletteSuggestion:
      'high-contrast primary crayons or thick triangular colored pencils so traced paths and matched items stay easy for teachers to review',
    classroomIdea:
      'slip printed sheets into reusable dry-erase pockets for literacy centers, morning-work folders, or take-home practice',
    swatches: [
      { name: 'Primary Blue', hex: '#2563EB', usage: 'Tracing paths & letters' },
      { name: 'Apple Red', hex: '#E63946', usage: 'Start markers & highlights' },
      { name: 'Leaf Green', hex: '#16A34A', usage: 'Completed check shapes' },
      { name: 'Sunny Yellow', hex: '#F59E0B', usage: 'Reward stars & borders' },
      { name: 'Ink Slate', hex: '#334155', usage: 'Pencil practice lines' },
    ],
    guideLink: {
      slug: 'preschool-tracing-worksheets-classroom-guide',
      title: 'Preschool Tracing Worksheets: 15-Minute Classroom & Homeschool Stations',
      summary: 'Set up reusable dry-erase tracing folders that build early handwriting confidence.',
    },
  },
  calendars: {
    learningFocus:
      'days-of-the-week sequencing, habit tracking, goal setting, and personal responsibility through creative monthly planning',
    paletteSuggestion:
      'soft pastel highlighters or light colored pencils inside date boxes so handwritten reminders and chores remain completely legible',
    classroomIdea:
      'mount on a bedroom door, refrigerator, or homeroom wall and let kids add a colored star each day a goal is completed',
    swatches: [
      { name: 'Mint Tint', hex: '#A7F3D0', usage: 'Weekday header band' },
      { name: 'Buttercup', hex: '#FDE68A', usage: 'Weekend & birthday highlights' },
      { name: 'Sky Wash', hex: '#BAE6FD', usage: 'School event markers' },
      { name: 'Coral Accent', hex: '#FCA5A5', usage: 'Important deadlines' },
      { name: 'Navy Ink', hex: '#1E3A8A', usage: 'Month title lettering' },
    ],
    guideLink: {
      slug: 'ink-saving-classroom-printing-checklist',
      title: 'Ink-Saving Classroom Printing Checklist for Teachers & Homeschoolers',
      summary: 'Print clean monthly calendars and classroom packets while cutting ink usage.',
    },
  },
  teachers: {
    learningFocus:
      'positive classroom reinforcement, celebrating student milestones, and offering low-prep creative breaks for early finishers',
    paletteSuggestion:
      'bright celebratory golds, teal ribbons, and cheerful primary accents that look vibrant when displayed on hallway walls',
    classroomIdea:
      'keep a stack ready for Friday award ceremonies, substitute-teacher binders, or indoor-recess art stations',
    swatches: [
      { name: 'Award Gold', hex: '#FFB703', usage: 'Ribbons, stars & trophies' },
      { name: 'Chalkboard Teal', hex: '#2A9D8F', usage: 'Banners & frames' },
      { name: 'Apple Red', hex: '#E63946', usage: 'Hearts, apples & accents' },
      { name: 'Sky Blue', hex: '#38BDF8', usage: 'Background shapes' },
      { name: 'Warm Coral', hex: '#FB7185', usage: 'Floral & border flourishes' },
    ],
    guideLink: {
      slug: 'ink-saving-classroom-printing-checklist',
      title: 'Ink-Saving Classroom Printing Checklist for Teachers & Homeschoolers',
      summary: 'Fast grayscale, batch-printing, and paper-saving tips for busy classrooms.',
    },
  },
};

const DEFAULT_PROFILE: CategoryEditorialProfile = {
  learningFocus:
    'steady pencil grip, hand-eye coordination, color decision-making, and relaxed screen-free focus',
  paletteSuggestion:
    'a balanced mix of warm focal colors for the main subject and softer pastel tones for background details',
  classroomIdea:
    'use during quiet art time, rainy-day craft sessions, or as a calming warmup before writing activities',
  swatches: [
    { name: 'Crimson Red', hex: '#E63946', usage: 'Primary focal details' },
    { name: 'Sunny Amber', hex: '#FFB703', usage: 'Warm highlights & accents' },
    { name: 'Craft Teal', hex: '#2A9D8F', usage: 'Supporting shapes & trim' },
    { name: 'Soft Sky', hex: '#8ECAE6', usage: 'Light background wash' },
    { name: 'Deep Navy', hex: '#1D3557', usage: 'Shadow depth & contrast' },
  ],
  guideLink: {
    slug: 'a4-vs-us-letter-printing-guide',
    title: 'A4 vs US Letter Printing Guide: Perfect Margins & Crisp Outlines',
    summary: 'Get border-safe 300 DPI prints on home inkjets and classroom copiers every time.',
  },
};

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pickVariant<T>(items: T[], seed: number, offset = 0): T {
  return items[(seed + offset) % items.length];
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function parseEditorialParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

export function buildStarterEditorialDraft(params: EditorialGuideParams): string {
  const cleanTitle = params.title.trim() || 'this printable coloring page';
  const catKey = (params.category || '').toLowerCase();
  const profile = CATEGORY_PROFILES[catKey] || DEFAULT_PROFILE;
  const themeName = params.subcategory || params.categoryLabel || params.category || 'themed';
  const ageText = params.ageRange?.trim() || '4–10 yrs';
  const seed = hashString(`${params.id || ''}:${cleanTitle}:${catKey}`);

  const cleanTags = (params.tags || [])
    .map((t) => t.trim())
    .filter((t) => t.length > 2 && t.toLowerCase() !== cleanTitle.toLowerCase())
    .slice(0, 3);
  const tagPhrase =
    cleanTags.length >= 2
      ? `Key visual elements tied to ${cleanTags.join(', ')} give colorists natural sections to alternate warm and cool shades.`
      : cleanTags.length === 1
      ? `The ${cleanTags[0]} motif gives kids a clear centerpiece to color first before filling in surrounding shapes.`
      : `Clear negative space around the main ${themeName.toLowerCase()} subject leaves room for kids to sketch extra clouds, grass, or a name label at the top.`;

  const easyOpeners = [
    `Drawn with wide, friendly shapes and thick black lines, "${cleanTitle}" is an approachable easy-level ${themeName.toLowerCase()} printable built for ages ${ageText}.`,
    `If you are looking for a frustration-free page for ages ${ageText}, "${cleanTitle}" keeps every outline bold and generous so early colorists can practice staying inside the lines with jumbo crayons.`,
    `"${cleanTitle}" pairs clean, uncluttered linework with large open sections—making it an ideal easy-level ${themeName.toLowerCase()} sheet for toddlers, preschoolers, and ages ${ageText}.`,
  ];
  const mediumOpeners = [
    `Balancing a recognizable focal figure with fun surrounding accents, "${cleanTitle}" is a medium-difficulty ${themeName.toLowerCase()} sheet well suited for ages ${ageText}.`,
    `Designed for growing focus and playful color choices, "${cleanTitle}" brings together crisp outlines and lively ${themeName.toLowerCase()} details tailored to ages ${ageText}.`,
    `"${cleanTitle}" hits the sweet spot between open coloring spaces and smaller decorative accents, giving ages ${ageText} plenty of creative freedom at home or school.`,
  ];
  const detailedOpeners = [
    `Packed with crisp fine-line textures and layered patterns, "${cleanTitle}" is a detailed ${themeName.toLowerCase()} illustration crafted for ages ${ageText}, older students, and adults.`,
    `Built for unhurried shading and fine-tipped precision, "${cleanTitle}" rewards patient colorists (ages ${ageText}) who love blending colored pencils or gel pens across intricate sections.`,
    `"${cleanTitle}" invites slow, focused coloring with rich ornamental linework—an engaging detailed ${themeName.toLowerCase()} page for older kids, teens, and adult hobbyists.`,
  ];

  const opener =
    params.difficulty === 'easy'
      ? pickVariant(easyOpeners, seed, 0)
      : params.difficulty === 'detailed'
      ? pickVariant(detailedOpeners, seed, 0)
      : pickVariant(mediumOpeners, seed, 0);

  const introSentence = params.description?.trim()
    ? `${params.description.trim().replace(/\.+$/, '')}.`
    : `Every outline sits on a pure white background so home printers keep black ink crisp without wasting color toner.`;

  const p1 = `${opener} ${introSentence} ${tagPhrase}`;

  const learningLeadIns = [
    `Developmental & Classroom Value: Working through "${cleanTitle}" naturally encourages ${profile.learningFocus}. Teachers and parents can extend the activity and ${profile.classroomIdea}.`,
    `Skill Building & Creative Play: Beyond quiet screen-free fun, coloring "${cleanTitle}" supports ${profile.learningFocus}. For a quick group or kitchen-table extension, ${profile.classroomIdea}.`,
    `Why Kids & Educators Enjoy This Sheet: Spending 10 to 20 minutes on "${cleanTitle}" strengthens ${profile.learningFocus}. If you are planning a lesson or craft afternoon, ${profile.classroomIdea}.`,
  ];

  const digitalNote = pickVariant(
    [
      'Prefer to test shades before printing? Open the sheet in Color Online to try flood-fill combinations with background protection turned on, then save or print your favorite version.',
      'You can also color right on a tablet or laptop using Color Online—background locking keeps accidental outside taps from flooding the white page margin.',
      'Need a zero-mess travel activity? Launch Color Online to paint digitally with Soft Brush, Crayon, or Paint Bucket tools, or download the 300 DPI PDF for paper.',
    ],
    seed,
    2
  );

  const p2 = `${pickVariant(learningLeadIns, seed, 1)} ${digitalNote}`;

  const p3 = `Printing & Paper Recommendations: Try ${profile.paletteSuggestion}. Each Clorzilla PDF exports at full 300 DPI for both US Letter (8.5 × 11 in) and A4 (210 × 297 mm) trays. In your print settings, select Black & White / Grayscale to keep outlines deep black and choose "Fit to Printable Area" so margins stay balanced. Standard 20 lb (80 gsm) copy paper is plenty for crayons and dry pencils, while 28–32 lb (110–120 gsm) presentation paper or light matte cardstock prevents washable markers from bleeding through.`;

  return [p1, p2, p3].join('\n\n');
}

export interface SheetEditorialViewModel {
  isCustom: boolean;
  paragraphs: string[];
  wordCount: number;
  ageSummary: string;
  paletteTip: string;
  printTip: string;
  coloringSteps: Array<{ title: string; detail: string }>;
  swatches: PaletteSwatch[];
  suppliesNote: string;
  faqs: SheetFaqItem[];
  guideLink: SheetGuideLink;
}

export function getSheetEditorialData(
  sheet: ColoringSheet,
  categoryLabel: string,
  subcategory: string,
  description: string
): SheetEditorialViewModel {
  const catKey = (sheet.category || '').toLowerCase();
  const profile = CATEGORY_PROFILES[catKey] || DEFAULT_PROFILE;
  const customText = sheet.editorialContent?.trim() || '';
  const cleanTitle = sheet.title.en.trim() || 'this coloring page';
  const themeLabel = subcategory || categoryLabel || 'themed';

  const textToRender =
    customText.length > 0
      ? customText
      : buildStarterEditorialDraft({
          id: sheet.id,
          title: cleanTitle,
          category: sheet.category,
          categoryLabel,
          subcategory,
          difficulty: sheet.difficulty,
          ageRange: sheet.ageRange,
          description,
          tags: sheet.tags,
        });

  const paragraphs = parseEditorialParagraphs(textToRender);
  const difficultyName =
    sheet.difficulty === 'easy'
      ? 'Easy bold outlines'
      : sheet.difficulty === 'detailed'
      ? 'Detailed precision linework'
      : 'Balanced medium detail';

  const coloringSteps: Array<{ title: string; detail: string }> =
    sheet.difficulty === 'easy'
      ? [
          {
            title: 'Color the main subject first',
            detail: `Start with a bright focal color inside the largest shapes of ${cleanTitle} using thick wax crayons or washable markers so young artists see quick progress.`,
          },
          {
            title: 'Add contrast to smaller accents',
            detail: `Pick 2 contrasting shades from the palette below for faces, spots, stars, or stripes so key ${themeLabel.toLowerCase()} details pop against the main body.`,
          },
          {
            title: 'Finish with a light background',
            detail: 'Sweep a pale blue or warm yellow pencil lightly across the open white space—or leave the crisp white margin clean for cutting out and displaying on the fridge.',
          },
        ]
      : sheet.difficulty === 'detailed'
      ? [
          {
            title: 'Choose a 3-to-5 color harmony',
            detail: `Before filling small sections of ${cleanTitle}, map out 3 main tones and 1 bright accent so intricate details feel cohesive instead of cluttered.`,
          },
          {
            title: 'Layer light base tones, then deepen shadows',
            detail: 'Lay down soft colored-pencil strokes first, then press slightly firmer near line intersections and inner corners to create subtle three-dimensional depth.',
          },
          {
            title: 'Highlight fine details last',
            detail: 'Use a sharpened pencil tip or fine-liner pen on tiny dots, borders, and outer rings to make the finished 300 DPI artwork frame-worthy.',
          },
        ]
      : [
          {
            title: 'Block in the centerpiece colors',
            detail: `Fill the main figure in ${cleanTitle} with medium-pressure strokes, leaving tiny white glints on eyes, shiny panels, or curved edges for natural dimension.`,
          },
          {
            title: 'Shade edges with a darker tone',
            detail: `Trace softly along one side of each ${themeLabel.toLowerCase()} shape with a slightly deeper shade to give the scene warmth and depth.`,
          },
          {
            title: 'Tie the scene together in the background',
            detail: 'Use gentle horizontal strokes for sky, grass, or floor lines so the foreground character stands out clearly without overpowering the outlines.',
          },
        ];

  const suppliesNote =
    sheet.difficulty === 'easy'
      ? 'Best with jumbo wax crayons, twistable crayons, or broad washable markers on 80–120 gsm matte paper.'
      : sheet.difficulty === 'detailed'
      ? 'Best with sharpened colored pencils, fine-tip markers (0.4 mm), or gel pens on smooth 120–160 gsm presentation paper or light cardstock.'
      : 'Works well with standard colored pencils, crayons, or washable markers; step up to 120 gsm paper if layering markers.';

  const faqs: SheetFaqItem[] = [
    {
      q: `What paper size should I choose when printing "${cleanTitle}"?`,
      a: 'Use US Letter (8.5 × 11 in) in North America or A4 (210 × 297 mm) in Europe, India, Asia, and Australia. Switching the paper toggle above updates the PDF automatically so none of the black border gets clipped.',
    },
    {
      q: `Can kids color "${cleanTitle}" online without printing?`,
      a: 'Yes. Tap Color Online above to open this exact sheet in Clorzilla Studio with Paint Bucket, Background Lock (to stop accidental white-space fills), Crayon/Marker brushes, and Undo/Redo on phones, tablets, or desktops.',
    },
    {
      q: `Is "${cleanTitle}" free for classroom handouts and homeschool packs?`,
      a: 'Yes—all Clorzilla 300 DPI PDFs are free for personal home printing, school classrooms, daycare crafts, and homeschool binders. You can also add this page to your Print Set to batch-print multiple sheets together.',
    },
  ];

  return {
    isCustom: customText.length > 0,
    paragraphs,
    wordCount: countWords(textToRender),
    ageSummary: `${sheet.ageRange} · ${difficultyName} for home & classroom use.`,
    paletteTip: `Try ${profile.paletteSuggestion}.`,
    printTip:
      '300 DPI US Letter & A4 PDF. Print in Grayscale / Black Ink Only for crisp outlines; use 80 gsm copy paper for crayons or 120–160 gsm cardstock for markers.',
    coloringSteps,
    swatches: profile.swatches,
    suppliesNote,
    faqs,
    guideLink: profile.guideLink,
  };
}
