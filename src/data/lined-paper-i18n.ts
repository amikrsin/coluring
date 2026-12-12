import { Locale, PaperSize } from '../types';
import type { LinedPaperTemplateId } from '../utils/lined-paper-generator';

export interface LinedPaperFaqItem {
  question: string;
  answer: string;
}

export interface LinedPaperTemplateTranslation {
  label: string;
  spacingLabel: string;
  bestFor: string;
  spacingControlLabel: string;
}

export interface LinedPaperLocalePack {
  locale: Locale;
  nativeName: string;
  defaultPaperSize: PaperSize;
  printed: {
    cornellTopicLabel: string;
    cornellClassDateLabel: string;
    cornellCuesLabel: string;
    cornellNotesLabel: string;
    cornellSummaryLabel: string;
    engDateLabel: string;
    engProjectLabel: string;
    engSheetLabel: string;
    pageOf: (page: number, total: number) => string;
    pdfSubject: string;
    pdfCreator: string;
  };
  templates: Record<LinedPaperTemplateId, LinedPaperTemplateTranslation>;
  ui: {
    breadcrumbHome: string;
    breadcrumbTools: string;
    breadcrumbCurrent: string;
    h1: string;
    subtitle: string;
    resetDefaults: string;
    livePreviewLabel: string;
    vectorPdfTag: string;
    pageSingular: string;
    pagePlural: string;
    previewAriaSuffix: string;
    settingsHeading: string;
    scaleBadge: string;
    worksheetLanguageLabel: string;
    templateLabel: string;
    paperSizeLabel: string;
    paperSizeLegal: string;
    orientationLabel: string;
    orientationPortrait: string;
    orientationLandscape: string;
    marginOffsetLabel: string;
    marginHidden: string;
    marginHint: string;
    lineColorLabel: string;
    marginColorLabel: string;
    headerFooterPagesHeading: string;
    leftHeaderLabel: string;
    leftHeaderPlaceholder: string;
    rightHeaderLabel: string;
    rightHeaderPlaceholder: string;
    footerTextLabel: string;
    footerTextPlaceholder: string;
    includePageNumbersLabel: string;
    pageCountLabel: string;
    downloadPdfLabel: string;
    buildingPdfLabel: string;
    downloadPngLabel: string;
    savingPngLabel: string;
    printLabel: string;
    preparingPrintLabel: string;
    mobileDownloadPdf: string;
    mobileBuildingPdf: string;
    mobileDownloadPng: string;
    mobileSavingPng: string;
    mobileRegionAria: string;
    studioAria: string;
    comparisonHeading: string;
    comparisonSubtitle: string;
    tableColTemplate: string;
    tableColSpacing: string;
    tableColBestFor: string;
    printGuideHeading: string;
    printGuideIntro: string;
    printGuideSteps: [string, string, string];
    faqHeading: string;
  };
  seo: {
    title: string;
    description: string;
    appName: string;
    imageAlt: string;
    faqs: LinedPaperFaqItem[];
  };
}

export const LINED_PAPER_LANGUAGE_ORDER: Locale[] = [
  'en',
  'es',
  'fr',
  'de',
  'pt',
  'it',
  'nl',
  'pl',
];

export const LINED_PAPER_LOCALES: Record<Locale, LinedPaperLocalePack> = {
  en: {
    locale: 'en',
    nativeName: 'English',
    defaultPaperSize: 'letter',
    printed: {
      cornellTopicLabel: 'TOPIC / OBJECTIVE',
      cornellClassDateLabel: 'CLASS / DATE',
      cornellCuesLabel: 'CUES & QUESTIONS',
      cornellNotesLabel: 'NOTES',
      cornellSummaryLabel: 'SUMMARY',
      engDateLabel: 'DATE',
      engProjectLabel: 'PROJECT / SUBJECT',
      engSheetLabel: 'SHEET',
      pageOf: (p, total) => `Page ${p} of ${total}`,
      pdfSubject: 'Free Printable Ruler-Accurate Lined Paper PDF',
      pdfCreator: 'Clorzilla Lined Paper Generator',
    },
    templates: {
      'wide-ruled': {
        label: 'Wide Ruled (8.7mm)',
        spacingLabel: '8.7 mm (11/32 in)',
        bestFor: 'Elementary students, larger handwriting & everyday notes',
        spacingControlLabel: 'Line Spacing',
      },
      'college-ruled': {
        label: 'College Ruled (7.1mm)',
        spacingLabel: '7.1 mm (9/32 in)',
        bestFor: 'Middle school, high school, university & compact note-taking',
        spacingControlLabel: 'Line Spacing',
      },
      'primary-writing': {
        label: 'Primary Writing Paper (12.6mm 3-line)',
        spacingLabel: '12.6 mm (1/2 in, 3-line)',
        bestFor: 'Grades 1–2 handwriting practice with dashed midline guides',
        spacingControlLabel: 'Row Height (Top to Baseline)',
      },
      'kindergarten-writing': {
        label: 'Kindergarten Writing (16.8mm 3-line)',
        spacingLabel: '16.8 mm (5/8 in, 3-line)',
        bestFor: 'Preschool & Kindergarten big-letter tracing and beginner writing',
        spacingControlLabel: 'Row Height (Top to Baseline)',
      },
      'graph-paper': {
        label: 'Graph Paper (5mm grid)',
        spacingLabel: '5.0 mm square grid',
        bestFor: 'Math graphing, coordinate geometry, pixel art & floor plans',
        spacingControlLabel: 'Grid Square Size',
      },
      'dot-grid': {
        label: 'Dot Grid Paper (5mm dots)',
        spacingLabel: '5.0 mm dot matrix',
        bestFor: 'Bullet journaling, UI wireframing, calligraphy & clean sketching',
        spacingControlLabel: 'Dot Spacing',
      },
      'cornell-notes': {
        label: 'Cornell Notes Layout',
        spacingLabel: '7.1 mm notes + Cue & Summary',
        bestFor: 'Structured lectures, exam revision & active study summaries',
        spacingControlLabel: 'Notes Line Spacing',
      },
      'music-manuscript': {
        label: 'Music Manuscript (5-line staves)',
        spacingLabel: '8.0 mm 5-line staves',
        bestFor: 'Composing sheet music, notation practice & music theory class',
        spacingControlLabel: 'Staff Height',
      },
      'engineering-grid': {
        label: 'Engineering Grid Pad (5mm green)',
        spacingLabel: '5.0 mm major/minor grid',
        bestFor: 'Technical calculations, CAD sketches & engineering lab reports',
        spacingControlLabel: 'Minor Grid Size',
      },
    },
    ui: {
      breadcrumbHome: 'Home',
      breadcrumbTools: 'Tools',
      breadcrumbCurrent: 'Lined Paper Generator',
      h1: 'Free Printable Lined Paper Generator',
      subtitle:
        'Create ruler-accurate Wide Ruled, College Ruled, Primary 3-Line, Graph, Dot Grid, Cornell Notes, Music, and Engineering sheets in vector PDF or 300 DPI PNG.',
      resetDefaults: 'Reset Defaults',
      livePreviewLabel: 'LIVE PREVIEW',
      vectorPdfTag: 'Vector PDF',
      pageSingular: 'Page',
      pagePlural: 'Pages',
      previewAriaSuffix: 'live printable paper preview',
      settingsHeading: 'Paper & Layout Settings',
      scaleBadge: '100% Scale',
      worksheetLanguageLabel: 'Sheet Language',
      templateLabel: 'Paper Template',
      paperSizeLabel: 'Paper Size',
      paperSizeLegal: 'US Legal',
      orientationLabel: 'Orientation',
      orientationPortrait: 'Portrait',
      orientationLandscape: 'Landscape',
      marginOffsetLabel: 'Margin Offset',
      marginHidden: 'Hidden (0 px)',
      marginHint: 'Set to 0 px to hide the vertical margin line.',
      lineColorLabel: 'Line Color',
      marginColorLabel: 'Margin / Accent Color',
      headerFooterPagesHeading: 'Header, Footer & Pages',
      leftHeaderLabel: 'Left Header',
      leftHeaderPlaceholder: 'Name: __________',
      rightHeaderLabel: 'Right Header',
      rightHeaderPlaceholder: 'Date: ________',
      footerTextLabel: 'Footer Text (optional)',
      footerTextPlaceholder: 'e.g., Biology Class Notes · Fall Semester',
      includePageNumbersLabel: 'Include Page Numbers',
      pageCountLabel: 'Download Pages Count',
      downloadPdfLabel: 'Download Printable PDF',
      buildingPdfLabel: 'Building Vector PDF...',
      downloadPngLabel: 'Download Page Image (PNG)',
      savingPngLabel: 'Saving 300 DPI PNG...',
      printLabel: 'Print',
      preparingPrintLabel: 'Preparing Print...',
      mobileDownloadPdf: 'Download PDF',
      mobileBuildingPdf: 'Building PDF...',
      mobileDownloadPng: 'Download PNG',
      mobileSavingPng: 'Saving PNG...',
      mobileRegionAria: 'Lined paper export actions',
      studioAria: 'Lined paper generator studio',
      comparisonHeading: 'Printable Paper Templates Compared',
      comparisonSubtitle:
        'Click any template below to load its ruler-accurate defaults into the live preview.',
      tableColTemplate: 'Template',
      tableColSpacing: 'Spacing',
      tableColBestFor: 'Best For',
      printGuideHeading: 'How to Print at Actual Size (100%)',
      printGuideIntro:
        'Every Clorzilla PDF is built with true vector geometry at exact physical millimeters—so 8.7 mm Wide Ruled, 7.1 mm College Ruled, and 5 mm Graph Paper match a real physical ruler right off your printer.',
      printGuideSteps: [
        'Match your generator paper size (A4, US Letter, or US Legal) and orientation to the paper loaded in your tray.',
        'In your browser or PDF viewer print dialog, set Scale to Actual Size / 100% (turn off Fit to Printable Area).',
        'Set Margins to None or Default, and use standard 20–24 lb (80–90 gsm) paper with light ink-friendly line colors for crisp double-sided binders.',
      ],
      faqHeading: 'Frequently Asked Questions',
    },
    seo: {
      title: 'Free Printable Lined Paper Generator (Vector PDF: Wide, College, Graph & More) | Clorzilla',
      description:
        'Generate ruler-accurate free printable Wide Ruled, College Ruled, Primary 3-Line, Kindergarten, Graph, Dot Grid, Cornell Notes, Music, and Engineering paper in vector PDF or 300 DPI PNG.',
      appName: 'Clorzilla Free Printable Lined Paper Generator',
      imageAlt: 'Clorzilla Free Printable Lined Paper Generator Vector PDF',
      faqs: [
        {
          question: 'What is the exact difference between Wide Ruled and College Ruled paper?',
          answer:
            'Wide Ruled paper uses 8.7 mm (11/32 inch) line spacing, giving elementary students and people with larger handwriting more vertical room. College Ruled paper uses tighter 7.1 mm (9/32 inch) spacing so middle school, high school, and university students can fit more notes per page.',
        },
        {
          question: 'Will the printed lines and 5mm grid match a real physical ruler?',
          answer:
            'Yes. Our PDF generator writes true vector lines at exact physical millimeter coordinates for A4, US Letter, and US Legal paper. Simply choose "Actual Size" or "100% Scale" in your print dialog (and turn off "Fit to Page") for ruler-accurate spacing.',
        },
        {
          question: 'How do I hide the vertical margin line on lined or graph paper?',
          answer:
            'Drag the "Margin Offset" slider all the way down to 0px. Setting Margin Offset to 0 completely hides the vertical margin line, giving you edge-to-edge ruled lines or a full uninterrupted grid.',
        },
        {
          question: 'Can I download a multi-page PDF with automatic page numbers?',
          answer:
            'Yes. Select 1, 2, 3, 5, or 10 Pages under "Download Pages Count" and check "Include Page Numbers". Your printable vector PDF will automatically include numbered pages (e.g., Page 1 of 5) ready for binders and notebooks.',
        },
        {
          question: 'Are these printable lined, graph, Cornell, and music sheets free to use?',
          answer:
            'Yes. Every template on Clorzilla—including Wide Ruled, College Ruled, Primary & Kindergarten 3-line paper, Graph, Dot Grid, Cornell Notes, Music Manuscript, and Engineering Grid—is 100% free for personal, classroom, and homeschool printing with no sign-up.',
        },
      ],
    },
  },

  es: {
    locale: 'es',
    nativeName: 'Español',
    defaultPaperSize: 'a4',
    printed: {
      cornellTopicLabel: 'TEMA / OBJETIVO',
      cornellClassDateLabel: 'CLASE / FECHA',
      cornellCuesLabel: 'IDEAS Y PREGUNTAS',
      cornellNotesLabel: 'APUNTES',
      cornellSummaryLabel: 'RESUMEN',
      engDateLabel: 'FECHA',
      engProjectLabel: 'PROYECTO / ASIGNATURA',
      engSheetLabel: 'HOJA',
      pageOf: (p, total) => `Página ${p} de ${total}`,
      pdfSubject: 'Hojas rayadas y cuadriculadas imprimibles gratis en PDF vectorial',
      pdfCreator: 'Generador de Hojas Rayadas Clorzilla',
    },
    templates: {
      'wide-ruled': {
        label: 'Rayado ancho (8,7 mm)',
        spacingLabel: '8,7 mm (11/32 pulg.)',
        bestFor: 'Primaria, letra grande y apuntes cotidianos',
        spacingControlLabel: 'Interlineado',
      },
      'college-ruled': {
        label: 'Rayado universitario (7,1 mm)',
        spacingLabel: '7,1 mm (9/32 pulg.)',
        bestFor: 'Secundaria, bachillerato, universidad y apuntes compactos',
        spacingControlLabel: 'Interlineado',
      },
      'primary-writing': {
        label: 'Pauta escolar 3 líneas (12,6 mm)',
        spacingLabel: '12,6 mm (3 líneas)',
        bestFor: 'Práctica de caligrafía en 1.º y 2.º con línea central discontinua',
        spacingControlLabel: 'Altura de renglón',
      },
      'kindergarten-writing': {
        label: 'Pauta infantil 3 líneas (16,8 mm)',
        spacingLabel: '16,8 mm (3 líneas)',
        bestFor: 'Preescolar e infantil: trazado de letras grandes y primeros trazos',
        spacingControlLabel: 'Altura de renglón',
      },
      'graph-paper': {
        label: 'Papel cuadriculado (5 mm)',
        spacingLabel: 'Cuadrícula de 5,0 mm',
        bestFor: 'Gráficas matemáticas, geometría, pixel art y planos',
        spacingControlLabel: 'Tamaño de cuadrícula',
      },
      'dot-grid': {
        label: 'Papel de puntos (5 mm)',
        spacingLabel: 'Matriz de puntos de 5,0 mm',
        bestFor: 'Bullet journal, bocetos, caligrafía y esquemas limpios',
        spacingControlLabel: 'Espaciado de puntos',
      },
      'cornell-notes': {
        label: 'Método Cornell',
        spacingLabel: '7,1 mm + columna clave y resumen',
        bestFor: 'Clases estructuradas, repaso de exámenes y estudio activo',
        spacingControlLabel: 'Interlineado de apuntes',
      },
      'music-manuscript': {
        label: 'Papel pautado musical (pentagramas)',
        spacingLabel: 'Pentagramas de 8,0 mm',
        bestFor: 'Composición musical, solfeo y ejercicios de teoría',
        spacingControlLabel: 'Altura del pentagrama',
      },
      'engineering-grid': {
        label: 'Cuadrícula de ingeniería (5 mm verde)',
        spacingLabel: 'Cuadrícula mayor/menor de 5,0 mm',
        bestFor: 'Cálculos técnicos, croquis CAD e informes de laboratorio',
        spacingControlLabel: 'Tamaño de cuadrícula menor',
      },
    },
    ui: {
      breadcrumbHome: 'Inicio',
      breadcrumbTools: 'Herramientas',
      breadcrumbCurrent: 'Generador de Hojas Rayadas',
      h1: 'Generador de Hojas Rayadas Gratis',
      subtitle:
        'Crea hojas con medidas exactas de rayado ancho, universitario, pauta escolar de 3 líneas, cuadriculado, puntos, Cornell, música e ingeniería en PDF vectorial o PNG 300 DPI.',
      resetDefaults: 'Restablecer',
      livePreviewLabel: 'VISTA PREVIA',
      vectorPdfTag: 'PDF vectorial',
      pageSingular: 'página',
      pagePlural: 'páginas',
      previewAriaSuffix: 'vista previa de hoja imprimible',
      settingsHeading: 'Ajustes de papel y diseño',
      scaleBadge: 'Escala 100%',
      worksheetLanguageLabel: 'Idioma de la hoja',
      templateLabel: 'Plantilla de papel',
      paperSizeLabel: 'Tamaño de papel',
      paperSizeLegal: 'Oficio (Legal)',
      orientationLabel: 'Orientación',
      orientationPortrait: 'Vertical',
      orientationLandscape: 'Horizontal',
      marginOffsetLabel: 'Margen vertical',
      marginHidden: 'Oculto (0 px)',
      marginHint: 'Pon 0 px para ocultar la línea de margen vertical.',
      lineColorLabel: 'Color de líneas',
      marginColorLabel: 'Color de margen / acento',
      headerFooterPagesHeading: 'Encabezado, pie y páginas',
      leftHeaderLabel: 'Encabezado izquierdo',
      leftHeaderPlaceholder: 'Nombre: __________',
      rightHeaderLabel: 'Encabezado derecho',
      rightHeaderPlaceholder: 'Fecha: ________',
      footerTextLabel: 'Pie de página (opcional)',
      footerTextPlaceholder: 'p. ej., Apuntes de Biología · Trimestre 1',
      includePageNumbersLabel: 'Incluir números de página',
      pageCountLabel: 'Número de páginas en PDF',
      downloadPdfLabel: 'Descargar PDF imprimible',
      buildingPdfLabel: 'Creando PDF vectorial...',
      downloadPngLabel: 'Descargar imagen (PNG)',
      savingPngLabel: 'Guardando PNG 300 DPI...',
      printLabel: 'Imprimir',
      preparingPrintLabel: 'Preparando impresión...',
      mobileDownloadPdf: 'Descargar PDF',
      mobileBuildingPdf: 'Creando PDF...',
      mobileDownloadPng: 'Descargar PNG',
      mobileSavingPng: 'Guardando PNG...',
      mobileRegionAria: 'Acciones de exportación de hojas rayadas',
      studioAria: 'Estudio generador de hojas rayadas',
      comparisonHeading: 'Comparativa de plantillas de papel',
      comparisonSubtitle:
        'Haz clic en cualquier plantilla para cargar sus medidas exactas en la vista previa.',
      tableColTemplate: 'Plantilla',
      tableColSpacing: 'Espaciado',
      tableColBestFor: 'Ideal para',
      printGuideHeading: 'Cómo imprimir a tamaño real (100 %)',
      printGuideIntro:
        'Cada PDF de Clorzilla se genera con geometría vectorial en milímetros reales, de modo que el rayado ancho de 8,7 mm, el universitario de 7,1 mm y la cuadrícula de 5 mm coinciden con una regla física.',
      printGuideSteps: [
        'Selecciona el mismo tamaño de papel (A4, Carta u Oficio) y orientación que tienes en la impresora.',
        'En el cuadro de impresión del navegador o visor PDF, ajusta Escala a Tamaño real / 100 % (desactiva Ajustar a la página).',
        'Configura Márgenes en Ninguno o Predeterminado y usa papel de 80–90 g/m² con líneas claras para imprimir a doble cara.',
      ],
      faqHeading: 'Preguntas frecuentes',
    },
    seo: {
      title: 'Generador de Hojas Rayadas, Cuadriculadas y Puntos Gratis (PDF) | Clorzilla',
      description:
        'Crea hojas imprimibles gratis con medidas exactas: rayado ancho, universitario, pauta 3 líneas, cuadriculado 5 mm, puntos, Cornell, pentagramas e ingeniería en PDF vectorial.',
      appName: 'Generador de Hojas Rayadas Clorzilla',
      imageAlt: 'Generador de Hojas Rayadas y Cuadriculadas en PDF Vectorial Clorzilla',
      faqs: [
        {
          question: '¿Qué diferencia hay entre el rayado ancho y el rayado universitario?',
          answer:
            'El rayado ancho usa 8,7 mm entre líneas, ideal para primaria o letra grande. El rayado universitario usa 7,1 mm, permitiendo escribir más apuntes por página en secundaria y universidad.',
        },
        {
          question: '¿Las líneas y la cuadrícula de 5 mm coinciden con una regla real al imprimir?',
          answer:
            'Sí. El PDF se escribe con vectores a coordenadas exactas en milímetros para A4, Carta y Oficio. Solo elige «Tamaño real» o «Escala 100 %» al imprimir.',
        },
        {
          question: '¿Cómo oculto la línea vertical del margen?',
          answer:
            'Desliza «Margen vertical» hasta 0 px. Al fijarlo en 0 se oculta por completo la línea de margen para aprovechar toda la hoja.',
        },
        {
          question: '¿Puedo descargar un PDF de varias páginas con numeración automática?',
          answer:
            'Sí. Elige 1, 2, 3, 5 o 10 páginas y activa «Incluir números de página» para generar un PDF listo para archivar (p. ej., Página 1 de 5).',
        },
        {
          question: '¿Son gratis todas las plantillas de papel rayado, puntos, Cornell y música?',
          answer:
            'Sí. Todas las plantillas de Clorzilla son 100 % gratuitas para uso personal, escolar y universitario, sin registro.',
        },
      ],
    },
  },

  fr: {
    locale: 'fr',
    nativeName: 'Français',
    defaultPaperSize: 'a4',
    printed: {
      cornellTopicLabel: 'SUJET / OBJECTIF',
      cornellClassDateLabel: 'COURS / DATE',
      cornellCuesLabel: 'INDICES & QUESTIONS',
      cornellNotesLabel: 'NOTES',
      cornellSummaryLabel: 'RÉSUMÉ',
      engDateLabel: 'DATE',
      engProjectLabel: 'PROJET / MATIÈRE',
      engSheetLabel: 'FEUILLE',
      pageOf: (p, total) => `Page ${p} sur ${total}`,
      pdfSubject: 'Feuilles lignées et quadrillées gratuites en PDF vectoriel',
      pdfCreator: 'Générateur de Feuilles Lignées Clorzilla',
    },
    templates: {
      'wide-ruled': {
        label: 'Lignes larges (8,7 mm)',
        spacingLabel: '8,7 mm (11/32 po)',
        bestFor: 'École primaire, grande écriture et prise de notes quotidienne',
        spacingControlLabel: 'Interligne',
      },
      'college-ruled': {
        label: 'Lignes standard (7,1 mm)',
        spacingLabel: '7,1 mm (9/32 po)',
        bestFor: 'Collège, lycée, université et prise de notes dense',
        spacingControlLabel: 'Interligne',
      },
      'primary-writing': {
        label: 'Écriture primaire 3 lignes (12,6 mm)',
        spacingLabel: '12,6 mm (3 lignes)',
        bestFor: 'Apprentissage de l’écriture CP–CE1 avec ligne médiane pointillée',
        spacingControlLabel: 'Hauteur de ligne',
      },
      'kindergarten-writing': {
        label: 'Écriture maternelle 3 lignes (16,8 mm)',
        spacingLabel: '16,8 mm (3 lignes)',
        bestFor: 'Maternelle : tracé de grandes lettres et débuts d’écriture',
        spacingControlLabel: 'Hauteur de ligne',
      },
      'graph-paper': {
        label: 'Papier quadrillé (5 mm)',
        spacingLabel: 'Quadrillage 5,0 mm',
        bestFor: 'Graphiques mathématiques, géométrie, plans et pixel art',
        spacingControlLabel: 'Taille des carreaux',
      },
      'dot-grid': {
        label: 'Papier pointillé (5 mm)',
        spacingLabel: 'Grille de points 5,0 mm',
        bestFor: 'Bullet journal, schémas, calligraphie et croquis propres',
        spacingControlLabel: 'Espacement des points',
      },
      'cornell-notes': {
        label: 'Méthode Cornell',
        spacingLabel: '7,1 mm + colonne clés et résumé',
        bestFor: 'Cours structurés, révisions d’examens et fiches de synthèse',
        spacingControlLabel: 'Interligne des notes',
      },
      'music-manuscript': {
        label: 'Papier musique (portées 5 lignes)',
        spacingLabel: 'Portées 5 lignes de 8,0 mm',
        bestFor: 'Composition musicale, solfège et exercices de notation',
        spacingControlLabel: 'Hauteur de portée',
      },
      'engineering-grid': {
        label: 'Grille d’ingénierie (5 mm vert)',
        spacingLabel: 'Quadrillage 5,0 mm majeur/mineur',
        bestFor: 'Calculs techniques, croquis CAO et rapports de laboratoire',
        spacingControlLabel: 'Pas de la grille fine',
      },
    },
    ui: {
      breadcrumbHome: 'Accueil',
      breadcrumbTools: 'Outils',
      breadcrumbCurrent: 'Générateur de Feuilles Lignées',
      h1: 'Générateur de Feuilles Lignées Gratuit',
      subtitle:
        'Créez des feuilles millimétrées exactes : lignes larges, standard, écriture 3 lignes, quadrillé 5 mm, pointillé, Cornell, musique et ingénierie en PDF vectoriel ou PNG 300 DPI.',
      resetDefaults: 'Réinitialiser',
      livePreviewLabel: 'APERÇU EN DIRECT',
      vectorPdfTag: 'PDF vectoriel',
      pageSingular: 'page',
      pagePlural: 'pages',
      previewAriaSuffix: 'aperçu de feuille à imprimer',
      settingsHeading: 'Paramètres de papier et mise en page',
      scaleBadge: 'Échelle 100%',
      worksheetLanguageLabel: 'Langue de la feuille',
      templateLabel: 'Modèle de papier',
      paperSizeLabel: 'Format de papier',
      paperSizeLegal: 'US Legal',
      orientationLabel: 'Orientation',
      orientationPortrait: 'Portrait',
      orientationLandscape: 'Paysage',
      marginOffsetLabel: 'Décalage de marge',
      marginHidden: 'Masquée (0 px)',
      marginHint: 'Réglez sur 0 px pour masquer la ligne de marge verticale.',
      lineColorLabel: 'Couleur des lignes',
      marginColorLabel: 'Couleur de marge / accent',
      headerFooterPagesHeading: 'En-tête, pied de page et pages',
      leftHeaderLabel: 'En-tête gauche',
      leftHeaderPlaceholder: 'Nom : __________',
      rightHeaderLabel: 'En-tête droit',
      rightHeaderPlaceholder: 'Date : ________',
      footerTextLabel: 'Pied de page (facultatif)',
      footerTextPlaceholder: 'ex. Notes de biologie · Semestre 1',
      includePageNumbersLabel: 'Inclure les numéros de page',
      pageCountLabel: 'Nombre de pages du PDF',
      downloadPdfLabel: 'Télécharger le PDF',
      buildingPdfLabel: 'Création du PDF vectoriel...',
      downloadPngLabel: 'Télécharger l’image (PNG)',
      savingPngLabel: 'Enregistrement PNG 300 DPI...',
      printLabel: 'Imprimer',
      preparingPrintLabel: 'Préparation...',
      mobileDownloadPdf: 'Obtenir PDF',
      mobileBuildingPdf: 'PDF...',
      mobileDownloadPng: 'Obtenir PNG',
      mobileSavingPng: 'PNG...',
      mobileRegionAria: 'Actions d’exportation de feuilles lignées',
      studioAria: 'Studio générateur de feuilles lignées',
      comparisonHeading: 'Comparatif des modèles de papier',
      comparisonSubtitle:
        'Cliquez sur un modèle ci-dessous pour charger ses réglages exacts dans l’aperçu.',
      tableColTemplate: 'Modèle',
      tableColSpacing: 'Espacement',
      tableColBestFor: 'Idéal pour',
      printGuideHeading: 'Comment imprimer à taille réelle (100 %)',
      printGuideIntro:
        'Chaque PDF Clorzilla est tracé en géométrie vectorielle aux millimètres exacts : vos lignes de 8,7 mm, 7,1 mm ou votre quadrillage de 5 mm correspondent exactement à une règle physique.',
      printGuideSteps: [
        'Faites correspondre le format (A4, US Letter ou US Legal) et l’orientation au papier chargé dans votre imprimante.',
        'Dans la fenêtre d’impression, sélectionnez Échelle : Taille réelle / 100 % (désactivez Ajuster à la page).',
        'Réglez les marges sur Aucune ou Par défaut et utilisez du papier 80–90 g/m² avec des lignes douces pour le recto-verso.',
      ],
      faqHeading: 'Questions fréquentes',
    },
    seo: {
      title: 'Générateur de Feuilles Lignées et Quadrillées Gratuit (PDF Vectoriel) | Clorzilla',
      description:
        'Créez gratuitement des feuilles lignées, quadrillées 5 mm, pointillées, écriture 3 lignes, méthode Cornell, portées musicales et grille d’ingénierie en PDF vectoriel A4.',
      appName: 'Générateur de Feuilles Lignées Clorzilla',
      imageAlt: 'Générateur de Feuilles Lignées et Quadrillées PDF Vectoriel Clorzilla',
      faqs: [
        {
          question: 'Quelle est la différence entre lignes larges et lignes standard ?',
          answer:
            'Les lignes larges offrent un interligne de 8,7 mm adapté au primaire et aux grandes écritures, tandis que les lignes standard (7,1 mm) permettent de prendre davantage de notes au collège, au lycée et à l’université.',
        },
        {
          question: 'Le quadrillage 5 mm imprimé correspond-il exactement à une règle ?',
          answer:
            'Oui. Nos PDF utilisent des vecteurs aux coordonnées exactes en millimètres. Choisissez simplement « Taille réelle / 100 % » dans les options d’impression.',
        },
        {
          question: 'Comment masquer la ligne verticale de marge ?',
          answer:
            'Faites glisser le curseur « Décalage de marge » jusqu’à 0 px pour supprimer totalement la ligne verticale.',
        },
        {
          question: 'Puis-je créer un PDF multi-pages avec numérotation automatique ?',
          answer:
            'Oui. Choisissez 1, 2, 3, 5 ou 10 pages et cochez « Inclure les numéros de page » pour obtenir automatiquement « Page 1 sur 5 ».',
        },
        {
          question: 'Tous les modèles (ligné, quadrillé, Cornell, musique) sont-ils gratuits ?',
          answer:
            'Oui. Les 9 modèles Clorzilla sont 100 % gratuits pour un usage personnel, scolaire et universitaire, sans inscription.',
        },
      ],
    },
  },

  de: {
    locale: 'de',
    nativeName: 'Deutsch',
    defaultPaperSize: 'a4',
    printed: {
      cornellTopicLabel: 'THEMA / LERNZIEL',
      cornellClassDateLabel: 'FACH / DATUM',
      cornellCuesLabel: 'STICHWORTE & FRAGEN',
      cornellNotesLabel: 'NOTIZEN',
      cornellSummaryLabel: 'ZUSAMMENFASSUNG',
      engDateLabel: 'DATUM',
      engProjectLabel: 'PROJEKT / FACH',
      engSheetLabel: 'BLATT',
      pageOf: (p, total) => `Seite ${p} von ${total}`,
      pdfSubject: 'Kostenloses druckbares liniertes & kariertes Papier als Vektor-PDF',
      pdfCreator: 'Clorzilla Linienpapier-Generator',
    },
    templates: {
      'wide-ruled': {
        label: 'Breit liniert (8,7 mm)',
        spacingLabel: '8,7 mm (11/32 Zoll)',
        bestFor: 'Grundschule, größere Handschrift & alltägliche Notizen',
        spacingControlLabel: 'Zeilenabstand',
      },
      'college-ruled': {
        label: 'Schmal liniert (7,1 mm)',
        spacingLabel: '7,1 mm (9/32 Zoll)',
        bestFor: 'Weiterführende Schule, Studium & kompakte Mitschriften',
        spacingControlLabel: 'Zeilenabstand',
      },
      'primary-writing': {
        label: 'Grundschul-Lineatur (12,6 mm, 3-zeilig)',
        spacingLabel: '12,6 mm (3-zeilig)',
        bestFor: 'Schreibübungen Klasse 1–2 mit gestrichelter Mittellinie',
        spacingControlLabel: 'Zeilenhöhe',
      },
      'kindergarten-writing': {
        label: 'Vorschul-Lineatur (16,8 mm, 3-zeilig)',
        spacingLabel: '16,8 mm (3-zeilig)',
        bestFor: 'Vorschule & Schreibanfänger zum Nachspuren großer Buchstaben',
        spacingControlLabel: 'Zeilenhöhe',
      },
      'graph-paper': {
        label: 'Kariertes Papier (5 mm Raster)',
        spacingLabel: '5,0 mm Karopapier',
        bestFor: 'Mathematik, Koordinatensysteme, Pixel-Art & Grundrisse',
        spacingControlLabel: 'Karogröße',
      },
      'dot-grid': {
        label: 'Punktraster-Papier (5 mm)',
        spacingLabel: '5,0 mm Punktraster',
        bestFor: 'Bullet Journal, Skizzen, Kalligrafie & Wireframes',
        spacingControlLabel: 'Punktabstand',
      },
      'cornell-notes': {
        label: 'Cornell-Notizen',
        spacingLabel: '7,1 mm + Randspalte & Fazit',
        bestFor: 'Strukturierte Vorlesungen, Prüfungsvorbereitung & Zusammenfassungen',
        spacingControlLabel: 'Zeilenabstand Notizen',
      },
      'music-manuscript': {
        label: 'Notenpapier (5-Linien-Systeme)',
        spacingLabel: '8,0 mm Notensysteme',
        bestFor: 'Komposition, Musikunterricht & Notenschrift-Übungen',
        spacingControlLabel: 'Systemhöhe',
      },
      'engineering-grid': {
        label: 'Ingenieur-Millimeterpapier (5 mm grün)',
        spacingLabel: '5,0 mm Haupt-/Nebenraster',
        bestFor: 'Technische Berechnungen, CAD-Skizzen & Laborberichte',
        spacingControlLabel: 'Feinraster-Größe',
      },
    },
    ui: {
      breadcrumbHome: 'Startseite',
      breadcrumbTools: 'Werkzeuge',
      breadcrumbCurrent: 'Linienpapier-Generator',
      h1: 'Kostenloser Linienpapier-Generator',
      subtitle:
        'Erstelle millimetergenaue Vorlagen für liniertes, kariertes, Punktraster-, Schreiblern-, Cornell-, Noten- und Ingenieurpapier als Vektor-PDF oder 300-DPI-PNG.',
      resetDefaults: 'Zurücksetzen',
      livePreviewLabel: 'LIVE-VORSCHAU',
      vectorPdfTag: 'Vektor-PDF',
      pageSingular: 'Seite',
      pagePlural: 'Seiten',
      previewAriaSuffix: 'Live-Druckvorschau',
      settingsHeading: 'Papier- & Layout-Einstellungen',
      scaleBadge: '100% Maßstab',
      worksheetLanguageLabel: 'Blattsprache',
      templateLabel: 'Papiervorlage',
      paperSizeLabel: 'Papierformat',
      paperSizeLegal: 'US Legal',
      orientationLabel: 'Ausrichtung',
      orientationPortrait: 'Hochformat',
      orientationLandscape: 'Querformat',
      marginOffsetLabel: 'Randlinie (Abstand)',
      marginHidden: 'Ausgeblendet (0 px)',
      marginHint: 'Auf 0 px stellen, um die vertikale Randlinie auszublenden.',
      lineColorLabel: 'Linienfarbe',
      marginColorLabel: 'Rand- / Akzentfarbe',
      headerFooterPagesHeading: 'Kopfzeile, Fußzeile & Seiten',
      leftHeaderLabel: 'Kopfzeile links',
      leftHeaderPlaceholder: 'Name: __________',
      rightHeaderLabel: 'Kopfzeile rechts',
      rightHeaderPlaceholder: 'Datum: ________',
      footerTextLabel: 'Fußzeile (optional)',
      footerTextPlaceholder: 'z. B. Biologie-Mitschriften · Halbjahr 1',
      includePageNumbersLabel: 'Seitenzahlen einfügen',
      pageCountLabel: 'Seitenanzahl im PDF',
      downloadPdfLabel: 'Druckbares PDF laden',
      buildingPdfLabel: 'Erstelle Vektor-PDF...',
      downloadPngLabel: 'Seitenbild laden (PNG)',
      savingPngLabel: 'Speichere 300-DPI-PNG...',
      printLabel: 'Drucken',
      preparingPrintLabel: 'Druck wird vorbereitet...',
      mobileDownloadPdf: 'PDF laden',
      mobileBuildingPdf: 'PDF...',
      mobileDownloadPng: 'PNG laden',
      mobileSavingPng: 'PNG...',
      mobileRegionAria: 'Exportaktionen für Linienpapier',
      studioAria: 'Linienpapier-Generator Studio',
      comparisonHeading: 'Alle Papiervorlagen im Vergleich',
      comparisonSubtitle:
        'Klicke auf eine Vorlage, um ihre exakten Standardmaße sofort in die Vorschau zu laden.',
      tableColTemplate: 'Vorlage',
      tableColSpacing: 'Abstand',
      tableColBestFor: 'Ideal für',
      printGuideHeading: 'So druckst du maßstabsgetreu (100 %)',
      printGuideIntro:
        'Jedes Clorzilla-PDF besteht aus exakten Vektorlinien in echten Millimetern — so stimmen 8,7 mm breit liniert, 7,1 mm schmal liniert und 5 mm Karopapier direkt mit deinem Lineal überein.',
      printGuideSteps: [
        'Stelle im Generator das gleiche Papierformat (A4, US Letter oder US Legal) und die passende Ausrichtung ein.',
        'Wähle im Druckdialog Maßstab: Tatsächliche Größe / 100 % (An Seite anpassen deaktivieren).',
        'Stelle Ränder auf Keine oder Standard und nutze 80–90 g/m² Papier mit dezenten Linienfarben für beidseitige Ordnerblätter.',
      ],
      faqHeading: 'Häufig gestellte Fragen',
    },
    seo: {
      title: 'Kostenloser Linienpapier- & Karopapier-Generator (Vektor-PDF) | Clorzilla',
      description:
        'Erstelle millimetergenaues liniertes, kariertes (5 mm), Punktraster-, Schreiblern-, Cornell-, Noten- und Ingenieurpapier kostenlos als Vektor-PDF in A4.',
      appName: 'Clorzilla Linienpapier-Generator',
      imageAlt: 'Clorzilla Kostenloser Linienpapier- und Karopapier-Generator Vektor-PDF',
      faqs: [
        {
          question: 'Was ist der Unterschied zwischen breit liniert und schmal liniert?',
          answer:
            'Breit liniert nutzt 8,7 mm Zeilenabstand für größere Handschrift und Grundschüler. Schmal liniert nutzt 7,1 mm Abstand, damit mehr Notizen auf eine Seite passen.',
        },
        {
          question: 'Stimmen die gedruckten 5-mm-Kästchen exakt mit einem Lineal überein?',
          answer:
            'Ja. Das Vektor-PDF verwendet echte Millimeter-Koordinaten für A4, US Letter und US Legal. Wähle beim Drucken einfach „Tatsächliche Größe / 100 %“.',
        },
        {
          question: 'Wie blende ich die vertikale Randlinie aus?',
          answer:
            'Ziehe den Regler „Randlinie (Abstand)“ ganz auf 0 px, um die senkrechte Randlinie vollständig auszublenden.',
        },
        {
          question: 'Kann ich ein mehrseitiges PDF mit Seitenzahlen herunterladen?',
          answer:
            'Ja. Wähle 1, 2, 3, 5 oder 10 Seiten und aktiviere „Seitenzahlen einfügen“ (z. B. Seite 1 von 5).',
        },
        {
          question: 'Sind alle Vorlagen für Linien-, Karo-, Cornell- und Notenpapier kostenlos?',
          answer:
            'Ja. Alle 9 Papiervorlagen auf Clorzilla sind komplett kostenlos für Schule, Studium und Zuhause ohne Anmeldung.',
        },
      ],
    },
  },

  pt: {
    locale: 'pt',
    nativeName: 'Português',
    defaultPaperSize: 'a4',
    printed: {
      cornellTopicLabel: 'TEMA / OBJETIVO',
      cornellClassDateLabel: 'AULA / DATA',
      cornellCuesLabel: 'TÓPICOS E PERGUNTAS',
      cornellNotesLabel: 'ANOTAÇÕES',
      cornellSummaryLabel: 'RESUMO',
      engDateLabel: 'DATA',
      engProjectLabel: 'PROJETO / DISCIPLINA',
      engSheetLabel: 'FOLHA',
      pageOf: (p, total) => `Página ${p} de ${total}`,
      pdfSubject: 'Folhas pautadas e quadriculadas grátis em PDF vetorial',
      pdfCreator: 'Gerador de Folhas Pautadas Clorzilla',
    },
    templates: {
      'wide-ruled': {
        label: 'Pauta larga (8,7 mm)',
        spacingLabel: '8,7 mm (11/32 pol.)',
        bestFor: 'Ensino fundamental, letra maior e anotações do dia a dia',
        spacingControlLabel: 'Espaçamento entre linhas',
      },
      'college-ruled': {
        label: 'Pauta universitária (7,1 mm)',
        spacingLabel: '7,1 mm (9/32 pol.)',
        bestFor: 'Ensino médio, faculdade e anotações mais compactas',
        spacingControlLabel: 'Espaçamento entre linhas',
      },
      'primary-writing': {
        label: 'Caligrafia 3 linhas (12,6 mm)',
        spacingLabel: '12,6 mm (3 linhas)',
        bestFor: 'Treino de escrita do 1º e 2º ano com linha central pontilhada',
        spacingControlLabel: 'Altura da linha',
      },
      'kindergarten-writing': {
        label: 'Caligrafia infantil 3 linhas (16,8 mm)',
        spacingLabel: '16,8 mm (3 linhas)',
        bestFor: 'Educação infantil: letras grandes e primeiros traços',
        spacingControlLabel: 'Altura da linha',
      },
      'graph-paper': {
        label: 'Papel quadriculado (5 mm)',
        spacingLabel: 'Grade quadrada de 5,0 mm',
        bestFor: 'Gráficos de matemática, geometria, pixel art e plantas',
        spacingControlLabel: 'Tamanho do quadrado',
      },
      'dot-grid': {
        label: 'Papel pontilhado (5 mm)',
        spacingLabel: 'Matriz de pontos de 5,0 mm',
        bestFor: 'Bullet journal, wireframes, caligrafia e desenhos limpos',
        spacingControlLabel: 'Espaçamento dos pontos',
      },
      'cornell-notes': {
        label: 'Método Cornell',
        spacingLabel: '7,1 mm + coluna de tópicos e resumo',
        bestFor: 'Aulas estruturadas, revisões para provas e resumos ativos',
        spacingControlLabel: 'Espaçamento das notas',
      },
      'music-manuscript': {
        label: 'Papel pautado musical (pentagramas)',
        spacingLabel: 'Pentagramas de 8,0 mm',
        bestFor: 'Composição musical, solfejo e aulas de teoria musical',
        spacingControlLabel: 'Altura do pentagrama',
      },
      'engineering-grid': {
        label: 'Grade de engenharia (5 mm verde)',
        spacingLabel: 'Grade 5,0 mm principal/secundária',
        bestFor: 'Cálculos técnicos, esboços CAD e relatórios de laboratório',
        spacingControlLabel: 'Tamanho da grade menor',
      },
    },
    ui: {
      breadcrumbHome: 'Início',
      breadcrumbTools: 'Ferramentas',
      breadcrumbCurrent: 'Gerador de Folhas Pautadas',
      h1: 'Gerador de Folhas Pautadas Grátis',
      subtitle:
        'Crie folhas com medidas reais de pauta larga, universitária, caligrafia 3 linhas, quadriculado, pontilhado, Cornell, música e engenharia em PDF vetorial ou PNG 300 DPI.',
      resetDefaults: 'Restaurar padrão',
      livePreviewLabel: 'PRÉ-VISUALIZAÇÃO',
      vectorPdfTag: 'PDF vetorial',
      pageSingular: 'página',
      pagePlural: 'páginas',
      previewAriaSuffix: 'pré-visualização da folha para imprimir',
      settingsHeading: 'Configurações de papel e layout',
      scaleBadge: 'Escala 100%',
      worksheetLanguageLabel: 'Idioma da folha',
      templateLabel: 'Modelo de papel',
      paperSizeLabel: 'Tamanho do papel',
      paperSizeLegal: 'Ofício (Legal)',
      orientationLabel: 'Orientação',
      orientationPortrait: 'Retrato',
      orientationLandscape: 'Paisagem',
      marginOffsetLabel: 'Margem vertical',
      marginHidden: 'Oculta (0 px)',
      marginHint: 'Defina 0 px para ocultar a linha vertical de margem.',
      lineColorLabel: 'Cor das linhas',
      marginColorLabel: 'Cor da margem / destaque',
      headerFooterPagesHeading: 'Cabeçalho, rodapé e páginas',
      leftHeaderLabel: 'Cabeçalho esquerdo',
      leftHeaderPlaceholder: 'Nome: __________',
      rightHeaderLabel: 'Cabeçalho direito',
      rightHeaderPlaceholder: 'Data: ________',
      footerTextLabel: 'Rodapé (opcional)',
      footerTextPlaceholder: 'ex.: Notas de Biologia · 1º Semestre',
      includePageNumbersLabel: 'Incluir números de página',
      pageCountLabel: 'Quantidade de páginas no PDF',
      downloadPdfLabel: 'Baixar PDF imprimível',
      buildingPdfLabel: 'Gerando PDF vetorial...',
      downloadPngLabel: 'Baixar imagem (PNG)',
      savingPngLabel: 'Salvando PNG 300 DPI...',
      printLabel: 'Imprimir',
      preparingPrintLabel: 'Preparando impressão...',
      mobileDownloadPdf: 'Baixar PDF',
      mobileBuildingPdf: 'Gerando PDF...',
      mobileDownloadPng: 'Baixar PNG',
      mobileSavingPng: 'Salvando PNG...',
      mobileRegionAria: 'Ações de exportação de folha pautada',
      studioAria: 'Estúdio gerador de folhas pautadas',
      comparisonHeading: 'Modelos de papel comparados',
      comparisonSubtitle:
        'Clique em qualquer modelo abaixo para carregar suas medidas exatas na pré-visualização.',
      tableColTemplate: 'Modelo',
      tableColSpacing: 'Espaçamento',
      tableColBestFor: 'Ideal para',
      printGuideHeading: 'Como imprimir em tamanho real (100%)',
      printGuideIntro:
        'Cada PDF da Clorzilla usa geometria vetorial em milímetros físicos exatos — assim pauta larga de 8,7 mm, universitária de 7,1 mm e quadriculado de 5 mm coincidem com uma régua real.',
      printGuideSteps: [
        'Combine o tamanho do papel (A4, Carta ou Ofício) e a orientação com o papel da impressora.',
        'Na janela de impressão, defina Escala como Tamanho real / 100% (desative Ajustar à página).',
        'Use margens Nenhum ou Padrão em papel 75–90 g/m² com cores suaves para impressão frente e verso.',
      ],
      faqHeading: 'Perguntas frequentes',
    },
    seo: {
      title: 'Gerador de Folhas Pautadas e Quadriculadas Grátis (PDF Vetorial) | Clorzilla',
      description:
        'Gere folhas grátis para imprimir com medidas exatas: pauta larga, universitária, caligrafia 3 linhas, quadriculado 5 mm, pontilhado, Cornell, música e engenharia em PDF A4.',
      appName: 'Gerador de Folhas Pautadas Clorzilla',
      imageAlt: 'Gerador de Folhas Pautadas e Quadriculadas em PDF Vetorial Clorzilla',
      faqs: [
        {
          question: 'Qual a diferença entre pauta larga e pauta universitária?',
          answer:
            'A pauta larga tem 8,7 mm de espaçamento para crianças e letras maiores; a universitária tem 7,1 mm para caber mais anotações por página.',
        },
        {
          question: 'As linhas e o quadriculado de 5 mm batem com uma régua real?',
          answer:
            'Sim. O PDF vetorial desenha em milímetros exatos para A4, Carta e Ofício. Basta imprimir em “Tamanho real / 100%”.',
        },
        {
          question: 'Como ocultar a linha vertical da margem?',
          answer:
            'Arraste o controle “Margem vertical” para 0 px para remover totalmente a linha vertical.',
        },
        {
          question: 'Posso baixar um PDF com várias páginas numeradas automaticamente?',
          answer:
            'Sim. Escolha 1, 2, 3, 5 ou 10 páginas e marque “Incluir números de página” (ex.: Página 1 de 5).',
        },
        {
          question: 'Todos os modelos de papel pautado, Cornell e música são gratuitos?',
          answer:
            'Sim. Todos os 9 modelos da Clorzilla são 100% gratuitos para uso pessoal, escolar e acadêmico, sem cadastro.',
        },
      ],
    },
  },

  it: {
    locale: 'it',
    nativeName: 'Italiano',
    defaultPaperSize: 'a4',
    printed: {
      cornellTopicLabel: 'ARGOMENTO / OBIETTIVO',
      cornellClassDateLabel: 'CORSO / DATA',
      cornellCuesLabel: 'SPUNTI E DOMANDE',
      cornellNotesLabel: 'APPUNTI',
      cornellSummaryLabel: 'RIEPILOGO',
      engDateLabel: 'DATA',
      engProjectLabel: 'PROGETTO / MATERIA',
      engSheetLabel: 'FOGLIO',
      pageOf: (p, total) => `Pagina ${p} di ${total}`,
      pdfSubject: 'Fogli a righe e quadretti stampabili gratis in PDF vettoriale',
      pdfCreator: 'Generatore di Fogli a Righe Clorzilla',
    },
    templates: {
      'wide-ruled': {
        label: 'Righe larghe (8,7 mm)',
        spacingLabel: '8,7 mm (11/32 poll.)',
        bestFor: 'Scuola primaria, grafia grande e appunti quotidiani',
        spacingControlLabel: 'Interlinea',
      },
      'college-ruled': {
        label: 'Righe strette (7,1 mm)',
        spacingLabel: '7,1 mm (9/32 poll.)',
        bestFor: 'Scuole medie, superiori, università e appunti compatti',
        spacingControlLabel: 'Interlinea',
      },
      'primary-writing': {
        label: 'Scrittura primaria 3 righe (12,6 mm)',
        spacingLabel: '12,6 mm (3 righe)',
        bestFor: 'Esercizi di calligrafia 1ª–2ª elementare con linea centrale tratteggiata',
        spacingControlLabel: 'Altezza riga',
      },
      'kindergarten-writing': {
        label: 'Scrittura infanzia 3 righe (16,8 mm)',
        spacingLabel: '16,8 mm (3 righe)',
        bestFor: 'Scuola dell’infanzia: lettere grandi e primi tracciati',
        spacingControlLabel: 'Altezza riga',
      },
      'graph-paper': {
        label: 'Foglio a quadretti (5 mm)',
        spacingLabel: 'Griglia quadrata 5,0 mm',
        bestFor: 'Grafici matematici, geometria, pixel art e planimetrie',
        spacingControlLabel: 'Dimensione quadretto',
      },
      'dot-grid': {
        label: 'Foglio puntinato (5 mm)',
        spacingLabel: 'Matrice di punti 5,0 mm',
        bestFor: 'Bullet journal, wireframe, calligrafia e schizzi puliti',
        spacingControlLabel: 'Distanza punti',
      },
      'cornell-notes': {
        label: 'Metodo Cornell',
        spacingLabel: '7,1 mm + colonna spunti e riepilogo',
        bestFor: 'Lezioni strutturate, ripasso esami e studio attivo',
        spacingControlLabel: 'Interlinea appunti',
      },
      'music-manuscript': {
        label: 'Carta pentagrammata (musica)',
        spacingLabel: 'Pentagrammi da 8,0 mm',
        bestFor: 'Composizione musicale, solfeggio e teoria musicale',
        spacingControlLabel: 'Altezza pentagramma',
      },
      'engineering-grid': {
        label: 'Griglia ingegneria (5 mm verde)',
        spacingLabel: 'Griglia 5,0 mm principale/secondaria',
        bestFor: 'Calcoli tecnici, schizzi CAD e relazioni di laboratorio',
        spacingControlLabel: 'Passo griglia fine',
      },
    },
    ui: {
      breadcrumbHome: 'Home',
      breadcrumbTools: 'Strumenti',
      breadcrumbCurrent: 'Generatore di Fogli a Righe',
      h1: 'Generatore di Fogli a Righe Gratis',
      subtitle:
        'Crea fogli millimetrati precisi: righe larghe, strette, primaria 3 righe, quadretti 5 mm, puntinato, Cornell, pentagramma e ingegneria in PDF vettoriale o PNG 300 DPI.',
      resetDefaults: 'Ripristina',
      livePreviewLabel: 'ANTEPRIMA LIVE',
      vectorPdfTag: 'PDF vettoriale',
      pageSingular: 'pagina',
      pagePlural: 'pagine',
      previewAriaSuffix: 'anteprima foglio stampabile',
      settingsHeading: 'Impostazioni foglio e layout',
      scaleBadge: 'Scala 100%',
      worksheetLanguageLabel: 'Lingua del foglio',
      templateLabel: 'Modello di foglio',
      paperSizeLabel: 'Formato carta',
      paperSizeLegal: 'US Legal',
      orientationLabel: 'Orientamento',
      orientationPortrait: 'Verticale',
      orientationLandscape: 'Orizzontale',
      marginOffsetLabel: 'Margine verticale',
      marginHidden: 'Nascosto (0 px)',
      marginHint: 'Imposta 0 px per nascondere la linea verticale del margine.',
      lineColorLabel: 'Colore righe',
      marginColorLabel: 'Colore margine / accento',
      headerFooterPagesHeading: 'Intestazione, piè di pagina e pagine',
      leftHeaderLabel: 'Intestazione sinistra',
      leftHeaderPlaceholder: 'Nome: __________',
      rightHeaderLabel: 'Intestazione destra',
      rightHeaderPlaceholder: 'Data: ________',
      footerTextLabel: 'Piè di pagina (opzionale)',
      footerTextPlaceholder: 'es. Appunti di Biologia · 1° Semestre',
      includePageNumbersLabel: 'Includi numeri di pagina',
      pageCountLabel: 'Numero di pagine nel PDF',
      downloadPdfLabel: 'Scarica PDF stampabile',
      buildingPdfLabel: 'Creazione PDF vettoriale...',
      downloadPngLabel: 'Scarica immagine (PNG)',
      savingPngLabel: 'Salvataggio PNG 300 DPI...',
      printLabel: 'Stampa',
      preparingPrintLabel: 'Preparazione stampa...',
      mobileDownloadPdf: 'Scarica PDF',
      mobileBuildingPdf: 'Creo PDF...',
      mobileDownloadPng: 'Scarica PNG',
      mobileSavingPng: 'Salvo PNG...',
      mobileRegionAria: 'Azioni di esportazione fogli a righe',
      studioAria: 'Studio generatore di fogli a righe',
      comparisonHeading: 'Modelli di carta a confronto',
      comparisonSubtitle:
        'Clicca su qualsiasi modello qui sotto per caricare le sue misure esatte nell’anteprima.',
      tableColTemplate: 'Modello',
      tableColSpacing: 'Spaziatura',
      tableColBestFor: 'Ideale per',
      printGuideHeading: 'Come stampare a dimensioni reali (100%)',
      printGuideIntro:
        'Ogni PDF Clorzilla utilizza geometria vettoriale in millimetri reali: così le righe da 8,7 mm, da 7,1 mm e i quadretti da 5 mm corrispondono esattamente a un righello fisico.',
      printGuideSteps: [
        'Abbina formato carta (A4, US Letter o US Legal) e orientamento al foglio nella stampante.',
        'Nella finestra di stampa imposta Scala su Dimensioni reali / 100% (disattiva Adatta alla pagina).',
        'Imposta Margini su Nessuno o Predefiniti e usa carta 80–90 g/m² con linee chiare per stampe fronte-retro.',
      ],
      faqHeading: 'Domande frequenti',
    },
    seo: {
      title: 'Generatore di Fogli a Righe e Quadretti Gratis (PDF Vettoriale) | Clorzilla',
      description:
        'Crea fogli stampabili gratis con misure reali: righe larghe, strette, primaria 3 righe, quadretti 5 mm, puntinato, Cornell, pentagramma e ingegneria in PDF vettoriale A4.',
      appName: 'Generatore di Fogli a Righe Clorzilla',
      imageAlt: 'Generatore di Fogli a Righe e Quadretti PDF Vettoriale Clorzilla',
      faqs: [
        {
          question: 'Qual è la differenza tra righe larghe e righe strette?',
          answer:
            'Le righe larghe hanno interlinea 8,7 mm per primaria e scrittura ampia; le righe strette usano 7,1 mm per scrivere più appunti per pagina.',
        },
        {
          question: 'I quadretti da 5 mm stampati corrispondono a un righello reale?',
          answer:
            'Sì. Il PDF vettoriale usa coordinate esatte in millimetri per A4, US Letter e US Legal. Scegli «Dimensioni reali / 100%» nella stampa.',
        },
        {
          question: 'Come nascondo la linea verticale del margine?',
          answer:
            'Trascina «Margine verticale» fino a 0 px per nascondere completamente la linea del margine.',
        },
        {
          question: 'Posso scaricare un PDF multipagina con numerazione automatica?',
          answer:
            'Sì. Scegli 1, 2, 3, 5 o 10 pagine e attiva «Includi numeri di pagina» (es. Pagina 1 di 5).',
        },
        {
          question: 'Tutti i modelli (righe, quadretti, Cornell, musica) sono gratuiti?',
          answer:
            'Sì. Tutti i 9 modelli su Clorzilla sono gratuiti al 100% per scuola, università e uso personale, senza registrazione.',
        },
      ],
    },
  },

  nl: {
    locale: 'nl',
    nativeName: 'Nederlands',
    defaultPaperSize: 'a4',
    printed: {
      cornellTopicLabel: 'ONDERWERP / DOEL',
      cornellClassDateLabel: 'VAK / DATUM',
      cornellCuesLabel: 'KERNWOORDEN & VRAGEN',
      cornellNotesLabel: 'AANTEKENINGEN',
      cornellSummaryLabel: 'SAMENVATTING',
      engDateLabel: 'DATUM',
      engProjectLabel: 'PROJECT / VAK',
      engSheetLabel: 'BLAD',
      pageOf: (p, total) => `Pagina ${p} van ${total}`,
      pdfSubject: 'Gratis printbaar gelinieerd & geruit papier als vector-PDF',
      pdfCreator: 'Clorzilla Lijntjespapier Generator',
    },
    templates: {
      'wide-ruled': {
        label: 'Breed gelinieerd (8,7 mm)',
        spacingLabel: '8,7 mm (11/32 inch)',
        bestFor: 'Basisschool, groter handschrift & dagelijkse notities',
        spacingControlLabel: 'Regelafstand',
      },
      'college-ruled': {
        label: 'Smal gelinieerd (7,1 mm)',
        spacingLabel: '7,1 mm (9/32 inch)',
        bestFor: 'Middelbare school, studie & compacte aantekeningen',
        spacingControlLabel: 'Regelafstand',
      },
      'primary-writing': {
        label: 'Schrijflijnen basisschool (12,6 mm, 3-lijns)',
        spacingLabel: '12,6 mm (3-lijns)',
        bestFor: 'Schrijfles groep 3–4 met stippellijn in het midden',
        spacingControlLabel: 'Regelhoogte',
      },
      'kindergarten-writing': {
        label: 'Kleuter schrijflijnen (16,8 mm, 3-lijns)',
        spacingLabel: '16,8 mm (3-lijns)',
        bestFor: 'Kleuters en beginnende schrijvers voor grote letters',
        spacingControlLabel: 'Regelhoogte',
      },
      'graph-paper': {
        label: 'Ruitjespapier (5 mm raster)',
        spacingLabel: '5,0 mm ruitjes',
        bestFor: 'Wiskundegrafieken, meetkunde, pixel art & plattegronden',
        spacingControlLabel: 'Ruitgrootte',
      },
      'dot-grid': {
        label: 'Stipjespapier (5 mm)',
        spacingLabel: '5,0 mm stippenraster',
        bestFor: 'Bullet journaling, wireframes, kalligrafie & schetsen',
        spacingControlLabel: 'Stipafstand',
      },
      'cornell-notes': {
        label: 'Cornell-notities',
        spacingLabel: '7,1 mm + kantlijn & samenvatting',
        bestFor: 'Gestructureerde colleges, tentamens & actief samenvatten',
        spacingControlLabel: 'Regelafstand notities',
      },
      'music-manuscript': {
        label: 'Muziekpapier (notenbalken)',
        spacingLabel: '8,0 mm 5-lijns notenbalken',
        bestFor: 'Componeren, muziektheorie & notenschrift oefenen',
        spacingControlLabel: 'Hoogte notenbalk',
      },
      'engineering-grid': {
        label: 'Technisch ruitjespapier (5 mm groen)',
        spacingLabel: '5,0 mm hoofd-/subraster',
        bestFor: 'Technische berekeningen, CAD-schetsen & labverslagen',
        spacingControlLabel: 'Subrastergrootte',
      },
    },
    ui: {
      breadcrumbHome: 'Home',
      breadcrumbTools: 'Tools',
      breadcrumbCurrent: 'Lijntjespapier Generator',
      h1: 'Gratis Lijntjespapier Generator',
      subtitle:
        'Maak op de millimeter nauwkeurig gelinieerd, ruitjes-, stipjes-, schrijflijnen-, Cornell-, muziek- en technisch papier als vector-PDF of 300 DPI PNG.',
      resetDefaults: 'Herstellen',
      livePreviewLabel: 'LIVE VOORBEELD',
      vectorPdfTag: 'Vector-PDF',
      pageSingular: 'pagina',
      pagePlural: 'pagina’s',
      previewAriaSuffix: 'live printvoorbeeld',
      settingsHeading: 'Papier- & indelingsinstellingen',
      scaleBadge: '100% Schaal',
      worksheetLanguageLabel: 'Taal van het blad',
      templateLabel: 'Papiersjabloon',
      paperSizeLabel: 'Papierformaat',
      paperSizeLegal: 'US Legal',
      orientationLabel: 'Afdrukstand',
      orientationPortrait: 'Staand',
      orientationLandscape: 'Liggend',
      marginOffsetLabel: 'Kantlijnpositie',
      marginHidden: 'Verborgen (0 px)',
      marginHint: 'Zet op 0 px om de verticale kantlijn te verbergen.',
      lineColorLabel: 'Lijnkleur',
      marginColorLabel: 'Kantlijn- / accentkleur',
      headerFooterPagesHeading: 'Koptekst, voettekst & pagina’s',
      leftHeaderLabel: 'Koptekst links',
      leftHeaderPlaceholder: 'Naam: __________',
      rightHeaderLabel: 'Koptekst rechts',
      rightHeaderPlaceholder: 'Datum: ________',
      footerTextLabel: 'Voettekst (optioneel)',
      footerTextPlaceholder: 'bijv. Biologie aantekeningen · Periode 1',
      includePageNumbersLabel: 'Paginanummers toevoegen',
      pageCountLabel: 'Aantal pagina’s in PDF',
      downloadPdfLabel: 'Download printbare PDF',
      buildingPdfLabel: 'Vector-PDF maken...',
      downloadPngLabel: 'Download afbeelding (PNG)',
      savingPngLabel: '300 DPI PNG opslaan...',
      printLabel: 'Printen',
      preparingPrintLabel: 'Print voorbereiden...',
      mobileDownloadPdf: 'Download PDF',
      mobileBuildingPdf: 'PDF maken...',
      mobileDownloadPng: 'Download PNG',
      mobileSavingPng: 'PNG opslaan...',
      mobileRegionAria: 'Lijntjespapier exportacties',
      studioAria: 'Lijntjespapier generator studio',
      comparisonHeading: 'Alle papiersjablonen vergeleken',
      comparisonSubtitle:
        'Klik op een sjabloon hieronder om de exacte standaardmaten in het voorbeeld te laden.',
      tableColTemplate: 'Sjabloon',
      tableColSpacing: 'Afstand',
      tableColBestFor: 'Ideaal voor',
      printGuideHeading: 'Zo print je op ware grootte (100%)',
      printGuideIntro:
        'Elke Clorzilla PDF bestaat uit echte vectorlijnen in exacte millimeters — zodat 8,7 mm breed gelinieerd, 7,1 mm smal gelinieerd en 5 mm ruitjespapier precies kloppen met een liniaal.',
      printGuideSteps: [
        'Kies hetzelfde papierformaat (A4, US Letter of US Legal) en dezelfde stand als in je printer.',
        'Stel in het printvenster Schaal in op Ware grootte / 100% (zet Passend op pagina uit).',
        'Kies Marges: Geen of Standaard en gebruik 80–90 g/m² papier met lichte lijnkleuren voor dubbelzijdig printen.',
      ],
      faqHeading: 'Veelgestelde vragen',
    },
    seo: {
      title: 'Gratis Lijntjespapier & Ruitjespapier Generator (Vector-PDF) | Clorzilla',
      description:
        'Maak gratis printbaar lijntjespapier, 5 mm ruitjespapier, stipjespapier, schrijflijnen, Cornell, muziek- en technisch papier als exacte vector-PDF op A4.',
      appName: 'Clorzilla Lijntjespapier Generator',
      imageAlt: 'Clorzilla Gratis Lijntjespapier en Ruitjespapier Vector-PDF Generator',
      faqs: [
        {
          question: 'Wat is het verschil tussen breed en smal gelinieerd papier?',
          answer:
            'Breed gelinieerd heeft 8,7 mm regelafstand voor basisschool en groter handschrift; smal gelinieerd gebruikt 7,1 mm voor meer aantekeningen per pagina.',
        },
        {
          question: 'Kloppen de geprinte 5 mm ruitjes precies met een echte liniaal?',
          answer:
            'Ja. De vector-PDF gebruikt exacte millimetercoördinaten. Kies in het printvenster eenvoudig “Ware grootte / 100%”.',
        },
        {
          question: 'Hoe verberg ik de verticale kantlijn?',
          answer:
            'Sleep de schuifregelaar “Kantlijnpositie” helemaal naar 0 px om de verticale lijn te verbergen.',
        },
        {
          question: 'Kan ik een PDF met meerdere genummerde pagina’s downloaden?',
          answer:
            'Ja. Kies 1, 2, 3, 5 of 10 pagina’s en vink “Paginanummers toevoegen” aan (bijv. Pagina 1 van 5).',
        },
        {
          question: 'Zijn alle sjablonen (lijntjes, ruitjes, Cornell, muziek) gratis?',
          answer:
            'Ja. Alle 9 sjablonen op Clorzilla zijn 100% gratis voor school, studie en thuis, zonder account.',
        },
      ],
    },
  },

  pl: {
    locale: 'pl',
    nativeName: 'Polski',
    defaultPaperSize: 'a4',
    printed: {
      cornellTopicLabel: 'TEMAT / CEL',
      cornellClassDateLabel: 'PRZEDMIOT / DATA',
      cornellCuesLabel: 'HASŁA I PYTANIA',
      cornellNotesLabel: 'NOTATKI',
      cornellSummaryLabel: 'PODSUMOWANIE',
      engDateLabel: 'DATA',
      engProjectLabel: 'PROJEKT / PRZEDMIOT',
      engSheetLabel: 'ARKUSZ',
      pageOf: (p, total) => `Strona ${p} z ${total}`,
      pdfSubject: 'Darmowe kartki w linie i kratkę do druku w wektorowym PDF',
      pdfCreator: 'Generator Kartek w Linie Clorzilla',
    },
    templates: {
      'wide-ruled': {
        label: 'Szerokie linie (8,7 mm)',
        spacingLabel: '8,7 mm (11/32 cala)',
        bestFor: 'Szkoła podstawowa, większe pismo i codzienne notatki',
        spacingControlLabel: 'Odstęp między liniami',
      },
      'college-ruled': {
        label: 'Wąskie linie (7,1 mm)',
        spacingLabel: '7,1 mm (9/32 cala)',
        bestFor: 'Liceum, studia i gęste notatki z wykładów',
        spacingControlLabel: 'Odstęp między liniami',
      },
      'primary-writing': {
        label: 'Trzylinia szkolna (12,6 mm)',
        spacingLabel: '12,6 mm (3 linie)',
        bestFor: 'Nauka pisania w klasach 1–2 z przerywaną linią środkową',
        spacingControlLabel: 'Wysokość wiersza',
      },
      'kindergarten-writing': {
        label: 'Trzylinia przedszkolna (16,8 mm)',
        spacingLabel: '16,8 mm (3 linie)',
        bestFor: 'Zerówka i przedszkole: duże litery i początki pisania',
        spacingControlLabel: 'Wysokość wiersza',
      },
      'graph-paper': {
        label: 'Papier w kratkę (5 mm)',
        spacingLabel: 'Kratka 5,0 mm',
        bestFor: 'Wykresy matematyczne, geometria, pixel art i plany',
        spacingControlLabel: 'Rozmiar kratki',
      },
      'dot-grid': {
        label: 'Papier w kropki (5 mm)',
        spacingLabel: 'Siatka kropek 5,0 mm',
        bestFor: 'Bullet journal, makiety UI, kaligrafia i szkice',
        spacingControlLabel: 'Rozstaw kropek',
      },
      'cornell-notes': {
        label: 'Notatki metodą Cornella',
        spacingLabel: '7,1 mm + kolumna haseł i podsumowanie',
        bestFor: 'Uporządkowane wykłady, powtórki do egzaminów i nauka',
        spacingControlLabel: 'Interlinia notatek',
      },
      'music-manuscript': {
        label: 'Papier nutowy (pięciolinie)',
        spacingLabel: 'Pięciolinie 8,0 mm',
        bestFor: 'Zapis nutowy, kształcenie słuchu i zajęcia muzyczne',
        spacingControlLabel: 'Wysokość pięciolinii',
      },
      'engineering-grid': {
        label: 'Siatka inżynierska (5 mm zielona)',
        spacingLabel: 'Siatka 5,0 mm główna/pomocnicza',
        bestFor: 'Obliczenia techniczne, szkice CAD i raporty laboratoryjne',
        spacingControlLabel: 'Rozmiar kratki pomocniczej',
      },
    },
    ui: {
      breadcrumbHome: 'Strona główna',
      breadcrumbTools: 'Narzędzia',
      breadcrumbCurrent: 'Generator Kartek w Linie',
      h1: 'Darmowy Generator Kartek w Linie',
      subtitle:
        'Twórz precyzyjne arkusze do druku: szerokie i wąskie linie, trzylinia, kratka 5 mm, kropki, Cornell, pięciolinie i siatka inżynierska w wektorowym PDF lub PNG 300 DPI.',
      resetDefaults: 'Resetuj',
      livePreviewLabel: 'PODGLĄD NA ŻYWO',
      vectorPdfTag: 'Wektorowy PDF',
      pageSingular: 'strona',
      pagePlural: 'stron',
      previewAriaSuffix: 'podgląd arkusza do druku',
      settingsHeading: 'Ustawienia papieru i układu',
      scaleBadge: 'Skala 100%',
      worksheetLanguageLabel: 'Język arkusza',
      templateLabel: 'Szablon papieru',
      paperSizeLabel: 'Format papieru',
      paperSizeLegal: 'US Legal',
      orientationLabel: 'Orientacja',
      orientationPortrait: 'Pionowa',
      orientationLandscape: 'Pozioma',
      marginOffsetLabel: 'Linia marginesu',
      marginHidden: 'Ukryty (0 px)',
      marginHint: 'Ustaw 0 px, aby całkowicie ukryć pionową linię marginesu.',
      lineColorLabel: 'Kolor linii',
      marginColorLabel: 'Kolor marginesu / akcentu',
      headerFooterPagesHeading: 'Nagłówek, stopka i strony',
      leftHeaderLabel: 'Lewy nagłówek',
      leftHeaderPlaceholder: 'Imię: __________',
      rightHeaderLabel: 'Prawy nagłówek',
      rightHeaderPlaceholder: 'Data: ________',
      footerTextLabel: 'Stopka (opcjonalnie)',
      footerTextPlaceholder: 'np. Notatki z biologii · Semestr 1',
      includePageNumbersLabel: 'Dodaj numerację stron',
      pageCountLabel: 'Liczba stron w PDF',
      downloadPdfLabel: 'Pobierz PDF do druku',
      buildingPdfLabel: 'Tworzenie PDF...',
      downloadPngLabel: 'Pobierz obraz strony (PNG)',
      savingPngLabel: 'Zapisywanie PNG 300 DPI...',
      printLabel: 'Drukuj',
      preparingPrintLabel: 'Przygotowanie druku...',
      mobileDownloadPdf: 'Pobierz PDF',
      mobileBuildingPdf: 'Tworzenie PDF...',
      mobileDownloadPng: 'Pobierz PNG',
      mobileSavingPng: 'Zapis PNG...',
      mobileRegionAria: 'Akcje eksportu kartek w linie',
      studioAria: 'Studio generatora kartek w linie',
      comparisonHeading: 'Porównanie szablonów papieru',
      comparisonSubtitle:
        'Kliknij dowolny szablon poniżej, aby załadować jego dokładne wymiary do podglądu.',
      tableColTemplate: 'Szablon',
      tableColSpacing: 'Odstęp',
      tableColBestFor: 'Najlepsze do',
      printGuideHeading: 'Jak drukować w skali 100 % (rzeczywisty rozmiar)',
      printGuideIntro:
        'Każdy plik PDF z Clorzilla powstaje z dokładnej geometrii wektorowej w milimetrach, dzięki czemu linie 8,7 mm, 7,1 mm oraz kratka 5 mm zgadzają się z prawdziwą linijką.',
      printGuideSteps: [
        'Dopasuj format (A4, US Letter lub US Legal) oraz orientację do papieru w drukarce.',
        'W oknie drukowania ustaw Skala na Rzeczywisty rozmiar / 100 % (wyłącz Dopasuj do strony).',
        'Ustaw Marginesy na Brak lub Domyślne i użyj papieru 80–90 g/m² z jasnymi liniami do druku dwustronnego.',
      ],
      faqHeading: 'Najczęściej zadawane pytania',
    },
    seo: {
      title: 'Darmowy Generator Kartek w Linie i Kratkę (Wektorowy PDF) | Clorzilla',
      description:
        'Twórz darmowe kartki do druku co do milimetra: linie szerokie, wąskie, trzylinia, kratka 5 mm, kropki, Cornell, pięciolinie i siatka inżynierska w PDF A4.',
      appName: 'Generator Kartek w Linie Clorzilla',
      imageAlt: 'Darmowy Generator Kartek w Linie i Kratkę PDF Clorzilla',
      faqs: [
        {
          question: 'Czym różnią się szerokie linie od wąskich linii?',
          answer:
            'Szerokie linie mają odstęp 8,7 mm i sprawdzają się u młodszych uczniów oraz osób o większym piśmie. Wąskie linie (7,1 mm) pozwalają zmieścić więcej notatek na jednej stronie.',
        },
        {
          question: 'Czy wydrukowana kratka 5 mm zgadza się z prawdziwą linijką?',
          answer:
            'Tak. Wektorowy PDF zapisuje dokładne współrzędne w milimetrach dla A4, US Letter i US Legal. Wystarczy wybrać podczas drukowania opcję „Rzeczywisty rozmiar / 100 %”.',
        },
        {
          question: 'Jak ukryć pionową linię marginesu?',
          answer:
            'Przesuń suwak „Linia marginesu” maksymalnie w lewo na 0 px, aby całkowicie wyłączyć pionowy margines.',
        },
        {
          question: 'Czy mogę pobrać wielostronicowy PDF z automatyczną numeracją?',
          answer:
            'Tak. Wybierz 1, 2, 3, 5 lub 10 stron i zaznacz „Dodaj numerację stron” (np. Strona 1 z 5).',
        },
        {
          question: 'Czy wszystkie szablony (linie, kratka, Cornell, nuty) są darmowe?',
          answer:
            'Tak. Wszystkie 9 szablonów na Clorzilla jest w 100% darmowych do użytku domowego, szkolnego i akademickiego, bez rejestracji.',
        },
      ],
    },
  },
};

export function getLinedPaperLocalePack(locale: Locale): LinedPaperLocalePack {
  return LINED_PAPER_LOCALES[locale] || LINED_PAPER_LOCALES.en;
}

export function getLinedPaperToolPath(locale: Locale): string {
  return locale === 'en'
    ? '/tools/lined-paper-generator'
    : `/${locale}/tools/lined-paper-generator`;
}
