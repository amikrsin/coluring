import { ColoringSheet } from '../types';

export interface EditorialGuideParams {
  title: string;
  category: string;
  categoryLabel?: string;
  subcategory?: string;
  difficulty: 'easy' | 'medium' | 'detailed';
  ageRange: string;
  description?: string;
  tags?: string[];
}

interface CategoryEditorialProfile {
  learningFocus: string;
  paletteSuggestion: string;
  classroomIdea: string;
}

const CATEGORY_PROFILES: Record<string, CategoryEditorialProfile> = {
  dinosaurs: {
    learningFocus:
      'counting plates or scales, naming prehistoric body parts, and practicing steady crayon control along sweeping curves and bold outlines',
    paletteSuggestion:
      'sage and moss greens for the body, warm amber or terracotta along dorsal plates and spines, plus bright sky blues and sunny meadow tones in the background',
    classroomIdea:
      'pair this printable with a short herbivore vs. carnivore sorting talk or a dinosaur fossil story circle',
  },
  fantasy: {
    learningFocus:
      'imaginative storytelling, layering gradients across wings or castles, and practicing controlled wrist movements around stars and floral borders',
    paletteSuggestion:
      'soft pastel lilacs, sky blues, and blush pinks contrasted with golden yellow accents and crisp teal highlights',
    classroomIdea:
      'invite children to write two sentences on the back describing where their character is traveling next',
  },
  holidays: {
    learningFocus:
      'seasonal vocabulary, pattern recognition across festive motifs, and shared table-time focus during family or school celebrations',
    paletteSuggestion:
      'classic seasonal tones mixed with warm metallic-style yellows, deep forest greens, crimson reds, and cozy neutral shading',
    classroomIdea:
      'turn finished pages into classroom bulletin board displays, folded greeting cards, or take-home holiday placemats',
  },
  animals: {
    learningFocus:
      'habitat observation, comparing fur, fin, or feather textures, and building confident hand-eye coordination inside friendly open shapes',
    paletteSuggestion:
      'natural earth tones, ocean blues, and warm sandy yellows paired with playful pops of coral or leaf green for surroundings',
    classroomIdea:
      'ask young learners to name what this animal eats and draw one extra item from its natural habitat in the open background',
  },
  space: {
    learningFocus:
      'early STEM curiosity about planets and spacecraft, tracing geometric circles and fins, and experimenting with light-versus-dark contrast',
    paletteSuggestion:
      'deep midnight indigo or navy for outer space, silver-gray and crimson stripes on spacecraft, and glowing yellows or oranges for stars and rings',
    classroomIdea:
      'use colored pencils to practice shading one bright sunlit side and one shadow side on nearby moons and planets',
  },
  vehicles: {
    learningFocus:
      'identifying wheels, ladders, and mechanical shapes, practicing directional strokes along stripes, and strengthening pencil grip',
    paletteSuggestion:
      'bold primary reds, cobalt blues, and bright hazard yellows balanced with charcoal tires and cool silver chrome details',
    classroomIdea:
      'great for community-helper lessons or counting wheels, windows, and racing stripes during quiet station time',
  },
  mandalas: {
    learningFocus:
      'mindful breathing, bilateral symmetry awareness, sustained focus, and fine-tipped precision inside repeating botanical or geometric petals',
    paletteSuggestion:
      'a limited 3-to-5 color harmonious palette—such as teal, ochre, and dusty rose, or cool oceanic blues—to make the radial symmetry stand out',
    classroomIdea:
      'works wonderfully for calm-down corners, art-therapy warmups, or screen-free evening relaxation for older kids and adults',
  },
  worksheets: {
    learningFocus:
      'pre-writing pencil control, left-to-right visual tracking, early phonics recognition, and structured independent task completion',
    paletteSuggestion:
      'high-contrast primary crayons or thick triangular colored pencils so traced paths and matched items stay easy for teachers to review',
    classroomIdea:
      'slip printed sheets into reusable dry-erase pockets for literacy centers, morning-work folders, or take-home practice',
  },
  calendars: {
    learningFocus:
      'days-of-the-week sequencing, habit tracking, goal setting, and personal responsibility through creative monthly planning',
    paletteSuggestion:
      'soft pastel highlighters or light colored pencils inside date boxes so handwritten reminders and chores remain completely legible',
    classroomIdea:
      'mount on a bedroom door, refrigerator, or homeroom wall and let kids add a colored star each day a goal is completed',
  },
  teachers: {
    learningFocus:
      'positive classroom reinforcement, celebrating student milestones, and offering low-prep creative breaks for early finishers',
    paletteSuggestion:
      'bright celebratory golds, teal ribbons, and cheerful primary accents that look vibrant when displayed on hallway walls',
    classroomIdea:
      'keep a stack ready for Friday award ceremonies, substitute-teacher binders, or indoor-recess art stations',
  },
};

const DEFAULT_PROFILE: CategoryEditorialProfile = {
  learningFocus:
    'steady pencil grip, hand-eye coordination, color decision-making, and relaxed screen-free focus',
  paletteSuggestion:
    'a balanced mix of warm focal colors for the main subject and softer pastel tones for background details',
  classroomIdea:
    'use during quiet art time, rainy-day craft sessions, or as a calming warmup before writing activities',
};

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

  const difficultySentence =
    params.difficulty === 'easy'
      ? `Designed with generous, open shapes and thick black outlines, "${cleanTitle}" is an inviting easy-level printable tailored for ages ${ageText} who are still building confident hand control.`
      : params.difficulty === 'detailed'
      ? `Featuring intricate linework and layered visual textures, "${cleanTitle}" offers a rewarding detailed-level coloring session best suited for ages ${ageText}, older students, and adults who enjoy unhurried precision.`
      : `Balancing clear focal outlines with engaging background accents, "${cleanTitle}" is a medium-difficulty ${themeName.toLowerCase()} printable suited for ages ${ageText} at home or in the classroom.`;

  const introSentence = params.description?.trim()
    ? `${params.description.trim().replace(/\.+$/, '')}.`
    : `This original ${themeName.toLowerCase()} line-art page is drawn on a pure white background so every outline stays crisp without wasting printer ink.`;

  const p1 = `${difficultySentence} ${introSentence}`;

  const p2 = `Fine-Motor & Learning Goals: Coloring this sheet naturally supports ${profile.learningFocus}. Parents and teachers can also ${profile.classroomIdea}. For digital practice without paper, open the sheet directly in Color Online to experiment with flood-fill palettes on a tablet or desktop before printing a final copy.`;

  const p3 = `Color Palette & Printing Tips: Try ${profile.paletteSuggestion}. Every Clorzilla PDF is formatted at 300 DPI for both US Letter (8.5 × 11 in) and A4 (210 × 297 mm) trays. Select "Fit to Printable Area" at 100% scale in your print dialog, and use standard 20 lb copy paper for crayons or colored pencils, or upgrade to 65–80 lb matte cardstock if kids are painting with washable markers or watercolors.`;

  return [p1, p2, p3].join('\n\n');
}

export interface SheetEditorialViewModel {
  isCustom: boolean;
  paragraphs: string[];
  wordCount: number;
  ageSummary: string;
  paletteTip: string;
  printTip: string;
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

  const textToRender =
    customText.length > 0
      ? customText
      : buildStarterEditorialDraft({
          title: sheet.title.en,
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
      ? 'Easy outlines'
      : sheet.difficulty === 'detailed'
      ? 'Detailed linework'
      : 'Balanced detail';

  return {
    isCustom: customText.length > 0,
    paragraphs,
    wordCount: countWords(textToRender),
    ageSummary: `${sheet.ageRange} · ${difficultyName} for home & classroom use.`,
    paletteTip: `Try ${profile.paletteSuggestion}.`,
    printTip:
      '300 DPI US Letter & A4 PDF. Use 20 lb copy paper for crayons/pencils or 65–80 lb cardstock for markers.',
  };
}
