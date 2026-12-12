import { Locale, PaperSize } from '../types';

export interface TracingPresetItem {
  id: 'alphabet-upper' | 'alphabet-lower' | 'special-letters' | 'numbers' | 'my-name';
  label: string;
  title: string;
  lines: string;
  repeat: number;
}

export interface LetterTracingFaqItem {
  question: string;
  answer: string;
}

export interface LetterTracingLocalePack {
  locale: Locale;
  nativeName: string;
  shortCode: string;
  defaultPaperSize: PaperSize;
  // Worksheet canvas & PDF text defaults
  defaultTitle: string;
  defaultInstruction: string;
  numbersInstruction: string;
  nameLabel: string;
  dateLabel: string;
  starterLines: string;
  footerSubtitle: string;
  pageOf: (page: number, total: number) => string;
  // Language-specific presets & diacritic quick-insert bar
  presets: TracingPresetItem[];
  diacritics: string[];
  // Localized UI controls
  ui: {
    home: string;
    tools: string;
    pageTitle: string;
    pageSubtitle: string;
    resetDefaults: string;
    livePreview: string;
    pageCounter: (page: number, total: number) => string;
    customizeWorksheet: string;
    tabContent: string;
    tabStyle: string;
    tabPaper: string;
    sectionContent: string;
    sectionAppearance: string;
    sectionPaperExport: string;
    worksheetLanguage: string;
    worksheetTitle: string;
    addNameDate: string;
    addInstruction: string;
    linesPrompt: string;
    quickInsertAccents: string;
    rowSingular: string;
    rowPlural: string;
    pageSingular: string;
    pagePlural: string;
    repeatPerRow: string;
    repeatHint: string;
    fontStyle: string;
    fontPrintDashed: string;
    fontDotted: string;
    fontCursiveDashed: string;
    lineType: string;
    linePrimaryLabel: string;
    linePrimarySub: string;
    lineBaselineLabel: string;
    lineBaselineSub: string;
    lineNoneLabel: string;
    lineNoneSub: string;
    rowSize: string;
    rowPreschool: string;
    rowPreschoolSub: string;
    rowPrimary: string;
    rowPrimarySub: string;
    rowElementary: string;
    rowElementarySub: string;
    letterSpacing: string;
    spacingTight: string;
    spacingStandard: string;
    spacingWide: string;
    spacingExtraWide: string;
    paperFormat: string;
    orientation: string;
    portrait: string;
    landscape: string;
    downloadFreePdf: string;
    downloadPdfShort: string;
    buildingPdf300: string;
    buildingPdfShort: string;
    downloadPngDesktop: string;
    downloadPngShort: string;
    savingPng300: string;
    savingPngShort: string;
    printWorksheet: string;
    printShort: string;
    preparingPrint: string;
    emptyPreviewTitle: string;
    emptyPreviewMessage: string;
    emptyPreviewCta: string;
    resetDefaultsPaperNote: string;
  };
  // Localized SEO & Editorial content
  seo: {
    title: string;
    description: string;
    appName: string;
    imageAlt: string;
    guideHeading: string;
    guideParagraphs: string[];
    faqHeading: string;
    faqs: LetterTracingFaqItem[];
  };
}

export const LETTER_TRACING_LOCALES: Record<Locale, LetterTracingLocalePack> = {
  en: {
    locale: 'en',
    nativeName: 'English',
    shortCode: 'EN',
    defaultPaperSize: 'letter',
    defaultTitle: 'Letter Tracing Practice',
    defaultInstruction: 'Trace the letters carefully along the dotted lines.',
    numbersInstruction: 'Trace the numbers carefully along the dotted lines.',
    nameLabel: 'Name:',
    dateLabel: 'Date:',
    starterLines: 'A\nA\na\na\nB\nb',
    footerSubtitle: 'Free Printable Letter Tracing Worksheet',
    pageOf: (p, t) => `Page ${p} of ${t}`,
    presets: [
      {
        id: 'alphabet-upper',
        label: 'A–Z Uppercase',
        title: 'Uppercase Alphabet Tracing (A–Z)',
        lines: 'A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ',
        repeat: 8,
      },
      {
        id: 'alphabet-lower',
        label: 'a–z Lowercase',
        title: 'Lowercase Alphabet Tracing (a–z)',
        lines: 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nl\nm\nn\no\np\nq\nr\ns\nt\nu\nv\nw\nx\ny\nz',
        repeat: 8,
      },
      {
        id: 'numbers',
        label: 'Numbers 1–10',
        title: 'Numbers 1–10 Tracing Practice',
        lines: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
        repeat: 8,
      },
      {
        id: 'my-name',
        label: 'My Name',
        title: 'My Name Tracing Practice',
        lines: 'Emma\nEmma\nEmma\nE m m a\nEmma\nEmma',
        repeat: 3,
      },
    ],
    diacritics: [],
    ui: {
      home: 'Home',
      tools: 'Tools',
      pageTitle: 'Letter Tracing Worksheet Generator',
      pageSubtitle:
        'Create custom dotted, dashed, or cursive handwriting sheets for kids in seconds. Download crisp 300 DPI PDFs in US Letter or A4 — free, zero sign-up.',
      resetDefaults: 'Reset Defaults',
      livePreview: 'Live Preview',
      pageCounter: (p, t) => `Page ${p} / ${t}`,
      customizeWorksheet: 'Customize Worksheet',
      tabContent: 'Content',
      tabStyle: 'Style',
      tabPaper: 'Paper',
      sectionContent: 'Page Content',
      sectionAppearance: 'Appearance',
      sectionPaperExport: 'Paper & Export',
      worksheetLanguage: 'Worksheet Language',
      worksheetTitle: 'Worksheet Title',
      addNameDate: 'Add Name & Date lines',
      addInstruction: 'Add Instruction line',
      linesPrompt: 'Type one letter or word per line',
      quickInsertAccents: 'Insert special letters:',
      rowSingular: 'row',
      rowPlural: 'rows',
      pageSingular: 'page',
      pagePlural: 'pages',
      repeatPerRow: 'Repeat per row',
      repeatHint: '1 to 12 times (auto-fits width)',
      fontStyle: 'Font Style',
      fontPrintDashed: 'Print Dashed',
      fontDotted: 'Dotted Trace',
      fontCursiveDashed: 'Cursive Dashed',
      lineType: 'Line Type',
      linePrimaryLabel: 'Primary 3-Line Guide',
      linePrimarySub: 'Solid top & baseline + dashed midline',
      lineBaselineLabel: 'Baseline Only',
      lineBaselineSub: 'Single bottom guide line',
      lineNoneLabel: 'No Lines',
      lineNoneSub: 'Clean open tracing page',
      rowSize: 'Row Size',
      rowPreschool: 'Preschool',
      rowPreschoolSub: 'Large',
      rowPrimary: 'Primary',
      rowPrimarySub: 'Medium',
      rowElementary: 'Elementary',
      rowElementarySub: 'Small',
      letterSpacing: 'Letter Spacing',
      spacingTight: 'Tight',
      spacingStandard: 'Standard',
      spacingWide: 'Wide',
      spacingExtraWide: 'Extra Wide',
      paperFormat: 'Paper Format',
      orientation: 'Orientation',
      portrait: 'Portrait',
      landscape: 'Landscape',
      downloadFreePdf: 'Download Free PDF',
      downloadPdfShort: 'Download PDF',
      buildingPdf300: 'Building 300 DPI PDF...',
      buildingPdfShort: 'Building PDF...',
      downloadPngDesktop: 'Download Page Image (PNG)',
      downloadPngShort: 'Download PNG',
      savingPng300: 'Saving 300 DPI PNG...',
      savingPngShort: 'Saving PNG...',
      printWorksheet: 'Print Worksheet',
      printShort: 'Print',
      preparingPrint: 'Preparing Print...',
      emptyPreviewTitle: 'Your worksheet is empty',
      emptyPreviewMessage:
        'Enter at least one letter, number, or word in the text box to preview and export your worksheet.',
      emptyPreviewCta: 'Load Starter Letters',
      resetDefaultsPaperNote: 'Resets content & styling while keeping your header paper size.',
    },
    seo: {
      title: 'Free Letter Tracing Worksheet Generator (300 DPI PDF) | Clorzilla',
      description:
        'Generate custom printable letter tracing worksheets in Print Dashed, Dotted Trace, or Cursive Dashed across 8 languages. Free 300 DPI PDF & PNG downloads in US Letter and A4.',
      appName: 'Clorzilla Letter Tracing Worksheet Generator',
      imageAlt: 'Clorzilla Free Letter Tracing Worksheet Generator in US Letter and A4',
      guideHeading: 'How to Use This Letter Tracing Generator',
      guideParagraphs: [
        'Creating tailored handwriting worksheets takes less than a minute. Choose your worksheet language, then type any letters, sight words, numbers, or your child’s name into the text box—one item per line—or tap a quick preset such as A–Z Uppercase, a–z Lowercase, Numbers 1–10, or My Name. Pick how many times each row repeats and choose between Print Dashed, Dotted Trace, or slanted Cursive Dashed.',
        'Match the guide lines and row height to your learner’s stage. Beginners in preschool and pre-K benefit most from Preschool (Large) rows with the Primary 3-Line Guide (solid sky and baseline with a dashed midline), while older kids practicing neatness can switch to Primary or Elementary rows and adjust letter spacing as their pencil control grows.',
        'Printing Tips: Select US Letter or A4 to match your paper tray, then click Download Free PDF for a sharp 300 DPI file or Download Page Image (PNG) for sharing. Choose Actual Size (100%) in your printer settings on 90–120 gsm matte paper—or slip pages into clear dry-erase pockets for reusable daily practice.',
      ],
      faqHeading: 'Frequently Asked Questions',
      faqs: [
        {
          question: 'Are the generated letter tracing PDFs really free for teachers and parents?',
          answer:
            'Yes. Every worksheet you generate on Clorzilla is 100% free to download as a 300 DPI PDF or PNG and print for home practice, homeschooling, preschool, kindergarten, and classroom binders with no sign-up or paywall.',
        },
        {
          question: 'Which paper size and printer settings should I choose for crisp dotted lines?',
          answer:
            'Select US Letter (8.5 × 11 in) for North America or A4 (210 × 297 mm) for Europe and international printers. In your print dialog, choose "Actual Size" or "100% Scale" so the primary 3-line handwriting guides keep accurate spacing.',
        },
        {
          question: 'Can I create custom name tracing sheets or multilingual alphabet packs?',
          answer:
            'Yes. Switch the Worksheet Language selector anytime to generate Spanish (Ñ, accents), French (É, Ç, Œ), German (Ä, Ö, Ü, ß), Portuguese, Italian, Dutch (IJ), or Polish (Ą, Ć, Ę, Ł, Ń, Ó, Ś, Ź, Ż) tracing sheets, or tap "My Name" to personalize a sheet.',
        },
      ],
    },
  },

  es: {
    locale: 'es',
    nativeName: 'Español',
    shortCode: 'ES',
    defaultPaperSize: 'a4',
    defaultTitle: 'Práctica de Trazado de Letras',
    defaultInstruction: 'Traza las letras con cuidado siguiendo las líneas punteadas.',
    numbersInstruction: 'Traza los números con cuidado siguiendo las líneas punteadas.',
    nameLabel: 'Nombre:',
    dateLabel: 'Fecha:',
    starterLines: 'A\nÁ\na\ná\nÑ\nñ',
    footerSubtitle: 'Hoja de Trazado de Letras Gratis para Imprimir',
    pageOf: (p, t) => `Página ${p} de ${t}`,
    presets: [
      {
        id: 'alphabet-upper',
        label: 'Abecedario (Mayúsculas)',
        title: 'Abecedario en Mayúsculas (A–Z con Ñ)',
        lines: 'A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nÑ\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ',
        repeat: 8,
      },
      {
        id: 'alphabet-lower',
        label: 'Abecedario (Minúsculas)',
        title: 'Abecedario en Minúsculas (a–z con ñ)',
        lines: 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nl\nm\nn\nñ\no\np\nq\nr\ns\nt\nu\nv\nw\nx\ny\nz',
        repeat: 8,
      },
      {
        id: 'special-letters',
        label: 'Letras Especiales (Ñ, Tildes)',
        title: 'Práctica de Ñ, Vocales con Tilde y Diéresis',
        lines: 'Ñ\nñ\nÁ\ná\nÉ\né\nÍ\ní\nÓ\nó\nÚ\nú\nÜ\nü',
        repeat: 8,
      },
      {
        id: 'numbers',
        label: 'Números 1–10',
        title: 'Práctica de Números del 1 al 10',
        lines: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
        repeat: 8,
      },
      {
        id: 'my-name',
        label: 'Mi Nombre',
        title: 'Práctica de Mi Nombre',
        lines: 'Sofía\nSofía\nSofía\nS o f í a\nSofía\nSofía',
        repeat: 3,
      },
    ],
    diacritics: ['Á', 'É', 'Í', 'Ó', 'Ú', 'Ñ', 'Ü', 'á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'],
    ui: {
      home: 'Inicio',
      tools: 'Herramientas',
      pageTitle: 'Generador de Fichas de Trazado de Letras',
      pageSubtitle:
        'Crea hojas de caligrafía infantil con letras punteadas, discontinuas o cursivas en segundos. Descarga PDF y PNG a 300 DPI en A4 o Carta gratis y sin registro.',
      resetDefaults: 'Restablecer',
      livePreview: 'Vista Previa',
      pageCounter: (p, t) => `Página ${p} / ${t}`,
      customizeWorksheet: 'Personalizar Ficha',
      tabContent: 'Contenido',
      tabStyle: 'Estilo',
      tabPaper: 'Papel',
      sectionContent: 'Contenido de la Página',
      sectionAppearance: 'Apariencia',
      sectionPaperExport: 'Papel y Exportación',
      worksheetLanguage: 'Idioma de la Ficha',
      worksheetTitle: 'Título de la Ficha',
      addNameDate: 'Añadir líneas de Nombre y Fecha',
      addInstruction: 'Añadir línea de instrucciones',
      linesPrompt: 'Escribe una letra o palabra por línea',
      quickInsertAccents: 'Insertar letras con tilde / Ñ:',
      rowSingular: 'fila',
      rowPlural: 'filas',
      pageSingular: 'página',
      pagePlural: 'páginas',
      repeatPerRow: 'Repeticiones por fila',
      repeatHint: 'De 1 a 12 veces (ajuste automático)',
      fontStyle: 'Estilo de Letra',
      fontPrintDashed: 'Imprenta Discontinua',
      fontDotted: 'Puntos de Trazo',
      fontCursiveDashed: 'Cursiva Discontinua',
      lineType: 'Tipo de Pauta',
      linePrimaryLabel: 'Pauta Montessori / 3 Líneas',
      linePrimarySub: 'Línea superior y base continuas + línea media discontinua',
      lineBaselineLabel: 'Solo Línea Base',
      lineBaselineSub: 'Una sola guía inferior',
      lineNoneLabel: 'Sin Líneas',
      lineNoneSub: 'Página limpia para trazado libre',
      rowSize: 'Tamaño de Fila',
      rowPreschool: 'Infantil',
      rowPreschoolSub: 'Grande',
      rowPrimary: 'Primaria',
      rowPrimarySub: 'Mediano',
      rowElementary: 'Avanzado',
      rowElementarySub: 'Pequeño',
      letterSpacing: 'Espaciado de Letras',
      spacingTight: 'Ajustado',
      spacingStandard: 'Estándar',
      spacingWide: 'Amplio',
      spacingExtraWide: 'Muy amplio',
      paperFormat: 'Formato de Papel',
      orientation: 'Orientación',
      portrait: 'Vertical',
      landscape: 'Horizontal',
      downloadFreePdf: 'Descargar PDF Gratis',
      downloadPdfShort: 'Descargar PDF',
      buildingPdf300: 'Generando PDF 300 DPI...',
      buildingPdfShort: 'Creando PDF...',
      downloadPngDesktop: 'Descargar Imagen (PNG)',
      downloadPngShort: 'Descargar PNG',
      savingPng300: 'Guardando PNG 300 DPI...',
      savingPngShort: 'Guardando PNG...',
      printWorksheet: 'Imprimir Ficha',
      printShort: 'Imprimir',
      preparingPrint: 'Preparando impresión...',
      emptyPreviewTitle: 'Tu ficha está vacía',
      emptyPreviewMessage:
        'Escribe al menos una letra, número o palabra arriba para ver la vista previa y exportar tu ficha.',
      emptyPreviewCta: 'Cargar letras iniciales',
      resetDefaultsPaperNote: 'Restablece contenido y estilo manteniendo el tamaño de papel del encabezado.',
    },
    seo: {
      title: 'Generador de Fichas de Trazado de Letras Gratis (PDF 300 DPI) | Clorzilla',
      description:
        'Crea fichas imprimibles de caligrafía y trazado de letras en español con Ñ y tildes (Á, É, Í, Ó, Ú). Descarga gratis en PDF y PNG 300 DPI en formato A4 o Carta.',
      appName: 'Generador de Fichas de Trazado de Letras Clorzilla',
      imageAlt: 'Generador gratuito de fichas de trazado de letras en español en A4 y Carta',
      guideHeading: 'Cómo Usar Este Generador de Trazado de Letras',
      guideParagraphs: [
        'Crear hojas de caligrafía personalizadas lleva menos de un minuto. Escribe cualquier letra, sílaba, palabra o el nombre de tu hijo —uno por línea— o elige un botón rápido como Abecedario Mayúsculas (con Ñ), Minúsculas, Letras Especiales (Ñ, Á, É, Í, Ó, Ú, Ü), Números 1–10 o Mi Nombre. También puedes usar la barra rápida para insertar vocales con tilde con un solo clic.',
        'Adapta la pauta y el tamaño de fila a la edad del niño. En educación infantil (3–5 años) funcionan mejor las filas grandes con Pauta de 3 Líneas, mientras que en primaria se puede pasar al tamaño Mediano o Pequeño y probar Imprenta Discontinua, Puntos de Trazo o Cursiva Discontinua.',
        'Consejos de impresión: El formato A4 viene activado por defecto para español (también puedes elegir US Letter). Descarga el PDF a 300 DPI o una imagen PNG e imprime al 100% (Tamaño Real) en papel de 90–100 g, o introduce las hojas en fundas transparentes para practicar con rotulador borrable.',
      ],
      faqHeading: 'Preguntas Frecuentes',
      faqs: [
        {
          question: '¿Las fichas de trazado en español incluyen la letra Ñ y las vocales con tilde?',
          answer:
            'Sí. Los botones rápidos incluyen el abecedario español completo con Ñ/ñ y una plantilla dedicada para Á, É, Í, Ó, Ú y Ü, además de una barra de inserción rápida para escribir nombres y palabras con acentos con trazos limpios a 300 DPI.',
        },
        {
          question: '¿Es realmente gratis descargar e imprimir los PDFs para clase o casa?',
          answer:
            'Sí, todas las hojas generadas en Clorzilla son 100% gratuitas sin registro ni marcas intrusivas, ideales para maestros, familias y cuadernos de lectoescritura.',
        },
        {
          question: '¿Qué configuración de impresora conviene para que las líneas punteadas salgan nítidas?',
          answer:
            'Selecciona A4 (210 × 297 mm) o Carta según tu papel y elige "Tamaño real" o "Escala 100%" en el cuadro de impresión para mantener las proporciones exactas de la pauta de 3 líneas.',
        },
      ],
    },
  },

  fr: {
    locale: 'fr',
    nativeName: 'Français',
    shortCode: 'FR',
    defaultPaperSize: 'a4',
    defaultTitle: 'Exercices d’Écriture des Lettres',
    defaultInstruction: 'Trace les lettres soigneusement en suivant les pointillés.',
    numbersInstruction: 'Trace les chiffres soigneusement en suivant les pointillés.',
    nameLabel: 'Nom :',
    dateLabel: 'Date :',
    starterLines: 'A\nÀ\na\nà\nÉ\né',
    footerSubtitle: 'Fiche d’Écriture à Imprimer Gratuitement',
    pageOf: (p, t) => `Page ${p} sur ${t}`,
    presets: [
      {
        id: 'alphabet-upper',
        label: 'Alphabet (Majuscules)',
        title: 'Alphabet en Majuscules (A–Z)',
        lines: 'A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ',
        repeat: 8,
      },
      {
        id: 'alphabet-lower',
        label: 'Alphabet (Minuscules)',
        title: 'Alphabet en Minuscules (a–z)',
        lines: 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nl\nm\nn\no\np\nq\nr\ns\nt\nu\nv\nw\nx\ny\nz',
        repeat: 8,
      },
      {
        id: 'special-letters',
        label: 'Accents & Ligatures (É, Ç, Œ)',
        title: 'Lettres Accentées et Ligatures (É, È, Ê, Ç, À, Œ)',
        lines: 'É\né\nÈ\nè\nÊ\nê\nÇ\nç\nÀ\nà\nŒ\nœ\nÙ\nù\nÔ\nô',
        repeat: 8,
      },
      {
        id: 'numbers',
        label: 'Chiffres 1–10',
        title: 'Écriture des Chiffres de 1 à 10',
        lines: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
        repeat: 8,
      },
      {
        id: 'my-name',
        label: 'Mon Prénom',
        title: 'Écrire Mon Prénom',
        lines: 'Chloé\nChloé\nChloé\nC h l o é\nChloé\nChloé',
        repeat: 3,
      },
    ],
    diacritics: [
      'É', 'È', 'Ê', 'Ë', 'À', 'Â', 'Ç', 'Ô', 'Ù', 'Û', 'Î', 'Ï', 'Œ',
      'é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'ô', 'ù', 'û', 'î', 'ï', 'œ',
    ],
    ui: {
      home: 'Accueil',
      tools: 'Outils',
      pageTitle: 'Générateur de Fiches d’Écriture & Lettres à Tracer',
      pageSubtitle:
        'Créez des fiches de graphisme et d’écriture personnalisées en pointillés ou cursive avec accents français. Téléchargement gratuit en PDF et PNG 300 DPI au format A4.',
      resetDefaults: 'Réinitialiser',
      livePreview: 'Aperçu en direct',
      pageCounter: (p, t) => `Page ${p} / ${t}`,
      customizeWorksheet: 'Personnaliser la Fiche',
      tabContent: 'Contenu',
      tabStyle: 'Style',
      tabPaper: 'Papier',
      sectionContent: 'Contenu de la Page',
      sectionAppearance: 'Apparence',
      sectionPaperExport: 'Papier et Export',
      worksheetLanguage: 'Langue de la Fiche',
      worksheetTitle: 'Titre de la Fiche',
      addNameDate: 'Ajouter les lignes Nom et Date',
      addInstruction: 'Ajouter une ligne de consigne',
      linesPrompt: 'Saisissez une lettre ou un mot par ligne',
      quickInsertAccents: 'Insérer accents et lettres spéciales :',
      rowSingular: 'ligne',
      rowPlural: 'lignes',
      pageSingular: 'page',
      pagePlural: 'pages',
      repeatPerRow: 'Répétitions par ligne',
      repeatHint: 'De 1 à 12 fois (ajustement auto)',
      fontStyle: 'Style d’Écriture',
      fontPrintDashed: 'Script Pointillé',
      fontDotted: 'Points à Relier',
      fontCursiveDashed: 'Cursive Pointillée',
      lineType: 'Type de Lignage',
      linePrimaryLabel: 'Guide 3 Lignes (Maternelle/CP)',
      linePrimarySub: 'Ligne haute et base pleines + médiane pointillée',
      lineBaselineLabel: 'Ligne de Base Seule',
      lineBaselineSub: 'Une seule ligne repère en bas',
      lineNoneLabel: 'Sans Lignes',
      lineNoneSub: 'Page blanche libre',
      rowSize: 'Hauteur des Lignes',
      rowPreschool: 'Maternelle',
      rowPreschoolSub: 'Grand',
      rowPrimary: 'CP / CE1',
      rowPrimarySub: 'Moyen',
      rowElementary: 'Élémentaire',
      rowElementarySub: 'Petit',
      letterSpacing: 'Espacement des Lettres',
      spacingTight: 'Serré',
      spacingStandard: 'Standard',
      spacingWide: 'Large',
      spacingExtraWide: 'Très large',
      paperFormat: 'Format de Papier',
      orientation: 'Orientation',
      portrait: 'Portrait',
      landscape: 'Paysage',
      downloadFreePdf: 'Télécharger le PDF Gratuit',
      downloadPdfShort: 'Télécharger PDF',
      buildingPdf300: 'Création du PDF 300 DPI...',
      buildingPdfShort: 'Création PDF...',
      downloadPngDesktop: 'Télécharger l’Image (PNG)',
      downloadPngShort: 'Télécharger PNG',
      savingPng300: 'Export PNG 300 DPI...',
      savingPngShort: 'Export PNG...',
      printWorksheet: 'Imprimer la Fiche',
      printShort: 'Imprimer',
      preparingPrint: 'Préparation...',
      emptyPreviewTitle: 'Votre fiche est vide',
      emptyPreviewMessage:
        'Saisissez au moins une lettre, un chiffre ou un mot pour afficher l’aperçu et exporter la fiche.',
      emptyPreviewCta: 'Charger un exemple',
      resetDefaultsPaperNote: 'Réinitialise le contenu et le style tout en conservant votre format de papier.',
    },
    seo: {
      title: 'Générateur de Fiches d’Écriture et Lettres à Tracer (PDF A4) | Clorzilla',
      description:
        'Créez gratuitement des fiches d’écriture maternelle et CP en pointillés ou cursive avec accents français (É, È, Ê, Ç, À, Œ). Export PDF et PNG 300 DPI en format A4.',
      appName: 'Générateur de Fiches d’Écriture Clorzilla',
      imageAlt: 'Générateur gratuit de fiches de lettres à tracer en français format A4',
      guideHeading: 'Comment Utiliser Ce Générateur de Fiches d’Écriture',
      guideParagraphs: [
        'Préparez une fiche d’écriture sur mesure en moins d’une minute. Saisissez les lettres, syllabes, mots ou le prénom de l’enfant — un élément par ligne — ou cliquez sur un modèle rapide : Alphabet Majuscules, Minuscules, Accents & Ligatures (É, È, Ê, Ç, À, Œ), Chiffres 1–10 ou Mon Prénom. La barre de caractères spéciaux insère instantanément chaque accent dans vos mots personnalisés.',
        'Ajustez la hauteur des lignes et le style d’écriture au niveau de l’élève : le format Maternelle (Grand) avec Guide 3 Lignes aide les plus jeunes à bien positionner les lettres, tandis que les tailles Moyen et Petit avec l’option Cursive Pointillée accompagnent l’apprentissage au CP et au CE1.',
        'Conseils d’impression : Le format A4 est sélectionné automatiquement pour le français. Téléchargez un PDF 300 DPI net ou une image PNG, puis imprimez à 100 % (Taille réelle) sur du papier 90–100 g ou glissez la feuille dans une pochette plastique effaçable.',
      ],
      faqHeading: 'Questions Fréquentes',
      faqs: [
        {
          question: 'Les accents français et ligatures (É, È, Ê, Ç, À, Œ) s’affichent-ils correctement dans le PDF ?',
          answer:
            'Oui. Les trois styles (Script Pointillé, Points à Relier et Cursive Pointillée) prennent en charge l’ensemble des lettres accentuées françaises, la cédille et la ligature Œ aussi bien dans l’aperçu que dans le PDF et le PNG 300 DPI.',
        },
        {
          question: 'Les fiches générées sont-elles gratuites pour les enseignants et les parents ?',
          answer:
            'Oui, toutes les fiches créées sur Clorzilla sont 100 % gratuites sans inscription pour la classe, la maternelle, le CP et l’instruction en famille.',
        },
        {
          question: 'Quel format de papier choisir pour une impression parfaite ?',
          answer:
            'Le générateur sélectionne automatiquement le format A4 (210 × 297 mm) en français, avec la possibilité de passer en US Letter à tout moment. Imprimez à « Taille réelle / 100 % » pour conserver des interlignes réguliers.',
        },
      ],
    },
  },

  de: {
    locale: 'de',
    nativeName: 'Deutsch',
    shortCode: 'DE',
    defaultPaperSize: 'a4',
    defaultTitle: 'Buchstaben Nachspuren Übungsblatt',
    defaultInstruction: 'Spure die Buchstaben sorgfältig entlang der gestrichelten Linien nach.',
    numbersInstruction: 'Spure die Zahlen sorgfältig entlang der gestrichelten Linien nach.',
    nameLabel: 'Name:',
    dateLabel: 'Datum:',
    starterLines: 'A\nÄ\na\nä\nB\nb',
    footerSubtitle: 'Kostenloses Schreibübungsblatt zum Ausdrucken',
    pageOf: (p, t) => `Seite ${p} von ${t}`,
    presets: [
      {
        id: 'alphabet-upper',
        label: 'Alphabet (Großbuchstaben)',
        title: 'Großbuchstaben Nachspuren (A–Z mit Ä, Ö, Ü)',
        lines: 'A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ\nÄ\nÖ\nÜ',
        repeat: 8,
      },
      {
        id: 'alphabet-lower',
        label: 'Alphabet (Kleinbuchstaben)',
        title: 'Kleinbuchstaben Nachspuren (a–z mit ä, ö, ü, ß)',
        lines: 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nl\nm\nn\no\np\nq\nr\ns\nt\nu\nv\nw\nx\ny\nz\nä\nö\nü\nß',
        repeat: 8,
      },
      {
        id: 'special-letters',
        label: 'Umlaute & ß (Ä Ö Ü ß)',
        title: 'Umlaute & Eszett Übungsblatt (Ä, Ö, Ü, ß)',
        lines: 'Ä\nä\nÖ\nö\nÜ\nü\nß',
        repeat: 8,
      },
      {
        id: 'numbers',
        label: 'Zahlen 1–10',
        title: 'Zahlen 1–10 Nachspuren',
        lines: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
        repeat: 8,
      },
      {
        id: 'my-name',
        label: 'Mein Name',
        title: 'Meinen Namen Schreiben',
        lines: 'Jürgen\nJürgen\nJürgen\nJ ü r g e n\nJürgen\nJürgen',
        repeat: 3,
      },
    ],
    diacritics: ['Ä', 'Ö', 'Ü', 'ä', 'ö', 'ü', 'ß'],
    ui: {
      home: 'Startseite',
      tools: 'Werkzeuge',
      pageTitle: 'Buchstaben-Nachspur-Generator (Arbeitsblätter)',
      pageSubtitle:
        'Erstelle in Sekunden individuelle Schreibübungsblätter mit Druckschrift, Punkten oder Schreibschrift inkl. Ä, Ö, Ü & ß. Kostenloser 300-DPI-PDF- & PNG-Download in DIN A4.',
      resetDefaults: 'Zurücksetzen',
      livePreview: 'Live-Vorschau',
      pageCounter: (p, t) => `Seite ${p} / ${t}`,
      customizeWorksheet: 'Arbeitsblatt anpassen',
      tabContent: 'Inhalt',
      tabStyle: 'Stil',
      tabPaper: 'Papier',
      sectionContent: 'Seiteninhalt',
      sectionAppearance: 'Schrift & Linien',
      sectionPaperExport: 'Papier & Export',
      worksheetLanguage: 'Sprache des Arbeitsblatts',
      worksheetTitle: 'Titel des Arbeitsblatts',
      addNameDate: 'Zeilen für Name & Datum hinzufügen',
      addInstruction: 'Aufgabenzeile anzeigen',
      linesPrompt: 'Einen Buchstaben oder ein Wort pro Zeile eingeben',
      quickInsertAccents: 'Umlaute & ß schnell einfügen:',
      rowSingular: 'Zeile',
      rowPlural: 'Zeilen',
      pageSingular: 'Seite',
      pagePlural: 'Seiten',
      repeatPerRow: 'Wiederholungen pro Zeile',
      repeatHint: '1 bis 12 Mal (automatische Breite)',
      fontStyle: 'Schriftstil',
      fontPrintDashed: 'Druckschrift',
      fontDotted: 'Punktschrift',
      fontCursiveDashed: 'Schreibschrift',
      lineType: 'Lineatur',
      linePrimaryLabel: '3-Linien-Schreiblernhilfe',
      linePrimarySub: 'Feste Ober- & Grundlinie + gestrichelte Mittellinie',
      lineBaselineLabel: 'Nur Grundlinie',
      lineBaselineSub: 'Einfache untere Hilfslinie',
      lineNoneLabel: 'Ohne Linien',
      lineNoneSub: 'Freie Seite ohne Lineatur',
      rowSize: 'Zeilenhöhe',
      rowPreschool: 'Vorschule',
      rowPreschoolSub: 'Groß',
      rowPrimary: '1. Klasse',
      rowPrimarySub: 'Mittel',
      rowElementary: 'Grundschule',
      rowElementarySub: 'Klein',
      letterSpacing: 'Buchstabenabstand',
      spacingTight: 'Eng',
      spacingStandard: 'Standard',
      spacingWide: 'Weit',
      spacingExtraWide: 'Sehr weit',
      paperFormat: 'Papierformat',
      orientation: 'Ausrichtung',
      portrait: 'Hochformat',
      landscape: 'Querformat',
      downloadFreePdf: 'Kostenloses PDF laden',
      downloadPdfShort: 'PDF laden',
      buildingPdf300: 'Erstelle 300-DPI-PDF...',
      buildingPdfShort: 'Erstelle PDF...',
      downloadPngDesktop: 'Seitenbild laden (PNG)',
      downloadPngShort: 'PNG laden',
      savingPng300: 'Speichere 300-DPI-PNG...',
      savingPngShort: 'Speichere PNG...',
      printWorksheet: 'Arbeitsblatt drucken',
      printShort: 'Drucken',
      preparingPrint: 'Druck vorbereiten...',
      emptyPreviewTitle: 'Dein Arbeitsblatt ist leer',
      emptyPreviewMessage:
        'Gib mindestens einen Buchstaben, eine Zahl oder ein Wort ein, um dein Arbeitsblatt anzuzeigen und zu exportieren.',
      emptyPreviewCta: 'Beispielbuchstaben laden',
      resetDefaultsPaperNote: 'Setzt Inhalt & Stil zurück und behält dein globales Papierformat bei.',
    },
    seo: {
      title: 'Kostenloser Buchstaben-Nachspur-Generator (DIN A4 PDF) | Clorzilla',
      description:
        'Erstelle kostenlose Schreiblern-Arbeitsblätter auf Deutsch mit Ä, Ö, Ü und ß in Druckschrift, Punktschrift oder Schreibschrift. 300 DPI PDF & PNG für Vorschule und 1. Klasse.',
      appName: 'Clorzilla Buchstaben-Nachspur-Generator',
      imageAlt: 'Kostenloser Buchstaben-Nachspur-Generator auf Deutsch in DIN A4',
      guideHeading: 'So nutzt du den Buchstaben-Nachspur-Generator',
      guideParagraphs: [
        'In wenigen Sekunden entsteht ein passendes Schwung- und Schreiblernblatt für Vorschule oder Grundschule. Gib beliebige Buchstaben, Silben, Wörter oder den Namen deines Kindes zeilenweise ein – oder nutze die Schnellvorlagen für Groß- und Kleinbuchstaben (inkl. Ä, Ö, Ü, ß), Umlaute, Zahlen 1–10 oder Mein Name. Über die Sonderzeichen-Leiste fügst du Umlaute und ß mit einem Klick ein.',
        'Wähle Schriftstil und Lineatur passend zum Lernstand: Für Kita und Vorschule eignet sich die große Zeilenhöhe mit der 3-Linien-Schreiblernhilfe, während Kinder ab der 1. Klasse auf Mittel oder Klein sowie Schreibschrift wechseln und den Buchstabenabstand flexibel anpassen können.',
        'Drucktipps: Für Deutsch ist automatisch DIN A4 voreingestellt (US Letter bleibt jederzeit wählbar). Lade das gestochen scharfe 300-DPI-PDF oder PNG herunter und drucke bei „Tatsächliche Größe / 100 %“ auf 90–120 g Papier oder nutze abwischbare Klarsichthüllen.',
      ],
      faqHeading: 'Häufig gestellte Fragen',
      faqs: [
        {
          question: 'Unterstützt der Generator deutsche Umlaute (Ä, Ö, Ü) und ß in allen Schriftstilen?',
          answer:
            'Ja. Alle drei Schriftstile (Druckschrift, Punktschrift und Schreibschrift) rendern Ä, Ö, Ü, ä, ö, ü und ß sauber als präzise Nachspurlinien in der Live-Vorschau sowie im 300-DPI-PDF und PNG.',
        },
        {
          question: 'Sind die erstellten Schreibübungsblätter für Schule und Kita kostenlos?',
          answer:
            'Ja, alle Arbeitsblätter auf Clorzilla sind ohne Anmeldung zu 100 % kostenlos für Eltern, Vorschulen, Grundschulen und Förderunterricht nutzbar.',
        },
        {
          question: 'Welches Papierformat und welche Druckeinstellung sind ideal?',
          answer:
            'Wähle DIN A4 (210 × 297 mm) und drucke mit „100 % / Tatsächliche Größe“, damit die Zeilenhöhen der 3-Linien-Lineatur exakt erhalten bleiben.',
        },
      ],
    },
  },

  pt: {
    locale: 'pt',
    nativeName: 'Português',
    shortCode: 'PT',
    defaultPaperSize: 'a4',
    defaultTitle: 'Prática de Traçado de Letras',
    defaultInstruction: 'Cubra as letras com cuidado seguindo as linhas pontilhadas.',
    numbersInstruction: 'Cubra os números com cuidado seguindo as linhas pontilhadas.',
    nameLabel: 'Nome:',
    dateLabel: 'Data:',
    starterLines: 'A\nÃ\na\nã\nÇ\nç',
    footerSubtitle: 'Atividade de Caligrafia Grátis para Imprimir',
    pageOf: (p, t) => `Página ${p} de ${t}`,
    presets: [
      {
        id: 'alphabet-upper',
        label: 'Alfabeto (Maiúsculas)',
        title: 'Alfabeto em Letras Maiúsculas (A–Z)',
        lines: 'A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ',
        repeat: 8,
      },
      {
        id: 'alphabet-lower',
        label: 'Alfabeto (Minúsculas)',
        title: 'Alfabeto em Letras Minúsculas (a–z)',
        lines: 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nl\nm\nn\no\np\nq\nr\ns\nt\nu\nv\nw\nx\ny\nz',
        repeat: 8,
      },
      {
        id: 'special-letters',
        label: 'Acentos e Ç (Ã Õ Ç Á Ê)',
        title: 'Prática de Acentos e Cedilha (Ã, Õ, Ç, Á, Ê)',
        lines: 'Ã\nã\nÕ\nõ\nÇ\nç\nÁ\ná\nÊ\nê\nÉ\né\nÍ\ní\nÓ\nó\nÚ\nú\nÂ\nâ\nÔ\nô',
        repeat: 8,
      },
      {
        id: 'numbers',
        label: 'Números 1–10',
        title: 'Traçado dos Números de 1 a 10',
        lines: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
        repeat: 8,
      },
      {
        id: 'my-name',
        label: 'Meu Nome',
        title: 'Traçado do Meu Nome',
        lines: 'João\nJoão\nJoão\nJ o ã o\nJoão\nJoão',
        repeat: 3,
      },
    ],
    diacritics: [
      'Á', 'À', 'Â', 'Ã', 'É', 'Ê', 'Í', 'Ó', 'Ô', 'Õ', 'Ú', 'Ç',
      'á', 'à', 'â', 'ã', 'é', 'ê', 'í', 'ó', 'ô', 'õ', 'ú', 'ç',
    ],
    ui: {
      home: 'Início',
      tools: 'Ferramentas',
      pageTitle: 'Gerador de Atividades de Traçado de Letras',
      pageSubtitle:
        'Crie folhas de caligrafia pontilhadas ou cursivas em segundos com acentos em português e Ç. Baixe PDF e PNG em 300 DPI no formato A4 ou Carta grátis.',
      resetDefaults: 'Redefinir',
      livePreview: 'Prévia ao Vivo',
      pageCounter: (p, t) => `Página ${p} / ${t}`,
      customizeWorksheet: 'Personalizar Folha',
      tabContent: 'Conteúdo',
      tabStyle: 'Estilo',
      tabPaper: 'Papel',
      sectionContent: 'Conteúdo da Página',
      sectionAppearance: 'Aparência',
      sectionPaperExport: 'Papel e Exportação',
      worksheetLanguage: 'Idioma da Atividade',
      worksheetTitle: 'Título da Atividade',
      addNameDate: 'Adicionar linhas de Nome e Data',
      addInstruction: 'Adicionar linha de instrução',
      linesPrompt: 'Digite uma letra ou palavra por linha',
      quickInsertAccents: 'Inserir acentos e Ç:',
      rowSingular: 'linha',
      rowPlural: 'linhas',
      pageSingular: 'página',
      pagePlural: 'páginas',
      repeatPerRow: 'Repetições por linha',
      repeatHint: 'De 1 a 12 vezes (ajuste automático)',
      fontStyle: 'Estilo da Fonte',
      fontPrintDashed: 'Bastão Tracejada',
      fontDotted: 'Pontilhada',
      fontCursiveDashed: 'Cursiva Tracejada',
      lineType: 'Tipo de Pauta',
      linePrimaryLabel: 'Pauta Caligráfica (3 Linhas)',
      linePrimarySub: 'Topo e base contínuos + linha central tracejada',
      lineBaselineLabel: 'Apenas Linha Base',
      lineBaselineSub: 'Linha guia inferior simples',
      lineNoneLabel: 'Sem Linhas',
      lineNoneSub: 'Folha limpa para traçado livre',
      rowSize: 'Tamanho da Linha',
      rowPreschool: 'Infantil',
      rowPreschoolSub: 'Grande',
      rowPrimary: 'Alfabetização',
      rowPrimarySub: 'Médio',
      rowElementary: 'Fundamental',
      rowElementarySub: 'Pequeno',
      letterSpacing: 'Espaçamento das Letras',
      spacingTight: 'Justo',
      spacingStandard: 'Padrão',
      spacingWide: 'Largo',
      spacingExtraWide: 'Muito largo',
      paperFormat: 'Formato do Papel',
      orientation: 'Orientação',
      portrait: 'Retrato',
      landscape: 'Paisagem',
      downloadFreePdf: 'Baixar PDF Grátis',
      downloadPdfShort: 'Baixar PDF',
      buildingPdf300: 'Gerando PDF 300 DPI...',
      buildingPdfShort: 'Criando PDF...',
      downloadPngDesktop: 'Baixar Imagem (PNG)',
      downloadPngShort: 'Baixar PNG',
      savingPng300: 'Salvando PNG 300 DPI...',
      savingPngShort: 'Salvando PNG...',
      printWorksheet: 'Imprimir Folha',
      printShort: 'Imprimir',
      preparingPrint: 'Preparando impressão...',
      emptyPreviewTitle: 'Sua atividade está vazia',
      emptyPreviewMessage:
        'Digite pelo menos uma letra, número ou palavra para visualizar e exportar sua folha.',
      emptyPreviewCta: 'Carregar letras iniciais',
      resetDefaultsPaperNote: 'Redefine conteúdo e estilo mantendo o formato de papel do cabeçalho.',
    },
    seo: {
      title: 'Gerador de Atividades de Caligrafia e Traçado de Letras (PDF A4) | Clorzilla',
      description:
        'Crie atividades grátis de coordenação motora e traçado de letras em português com Ã, Õ, Ç e acentos. Baixe PDF ou PNG 300 DPI em A4 sem cadastro.',
      appName: 'Gerador de Traçado de Letras Clorzilla',
      imageAlt: 'Gerador gratuito de atividades de traçado de letras em português em A4',
      guideHeading: 'Como Usar Este Gerador de Traçado de Letras',
      guideParagraphs: [
        'Monte folhas de caligrafia personalizadas em menos de um minuto. Digite letras, sílabas, palavras ou o nome da criança — um item por linha — ou escolha os atalhos Alfabeto Maiúsculas, Minúsculas, Acentos e Ç (Ã, Õ, Ç, Á, Ê), Números 1–10 ou Meu Nome. A barra rápida acima do campo de texto permite inserir qualquer letra acentuada com um clique.',
        'Ajuste a pauta e a altura da linha conforme a fase da criança. Na educação infantil, use linhas Grandes com a Pauta Caligráfica de 3 Linhas; na alfabetização e ensino fundamental, experimente os tamanhos Médio ou Pequeno e alterne entre Bastão Tracejada, Pontilhada e Cursiva Tracejada.',
        'Dicas de impressão: O papel A4 já vem selecionado por padrão para português. Baixe o PDF em 300 DPI ou a imagem PNG e imprima em “Tamanho real / 100%” em papel sulfite 90 g — ou coloque a folha em um plástico transparente para treinar com canetão apagável.',
      ],
      faqHeading: 'Perguntas Frequentes',
      faqs: [
        {
          question: 'O gerador funciona com acentos do português e a letra Ç?',
          answer:
            'Sim. Todos os acentos (Á, À, Â, Ã, É, Ê, Í, Ó, Ô, Õ, Ú) e o Ç maiúsculo e minúsculo são renderizados com traços nítidos na prévia, no PDF 300 DPI e no PNG em todos os 3 estilos de letra.',
        },
        {
          question: 'Posso usar as folhas gratuitamente em sala de aula e em casa?',
          answer:
            'Sim. Todas as atividades geradas na Clorzilla são 100% gratuitas para professores, pais e reforço escolar, sem cadastro nem limites.',
        },
        {
          question: 'Como imprimir com espaçamento perfeito para caligrafia?',
          answer:
            'Mantenha o formato A4 (ou escolha US Letter) e selecione “Tamanho real” (escala 100%) nas opções da impressora para preservar o tamanho exato da pauta de 3 linhas.',
        },
      ],
    },
  },

  it: {
    locale: 'it',
    nativeName: 'Italiano',
    shortCode: 'IT',
    defaultPaperSize: 'a4',
    defaultTitle: 'Esercizi di Tracciamento Lettere',
    defaultInstruction: 'Traccia le lettere con cura seguendo le linee tratteggiate.',
    numbersInstruction: 'Traccia i numeri con cura seguendo le linee tratteggiate.',
    nameLabel: 'Nome:',
    dateLabel: 'Data:',
    starterLines: 'A\nÀ\na\nà\nÈ\nè',
    footerSubtitle: 'Scheda di Pregrafismo Gratuita da Stampare',
    pageOf: (p, t) => `Pagina ${p} di ${t}`,
    presets: [
      {
        id: 'alphabet-upper',
        label: 'Alfabeto (Maiuscolo)',
        title: 'Alfabeto in Stampatello Maiuscolo (A–Z)',
        lines: 'A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ',
        repeat: 8,
      },
      {
        id: 'alphabet-lower',
        label: 'Alfabeto (Minuscolo)',
        title: 'Alfabeto in Stampatello Minuscolo (a–z)',
        lines: 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nl\nm\nn\no\np\nq\nr\ns\nt\nu\nv\nw\nx\ny\nz',
        repeat: 8,
      },
      {
        id: 'special-letters',
        label: 'Vocali Accentate (À È É Ì Ò Ù)',
        title: 'Esercizio Vocali Accentate (À, È, É, Ì, Ò, Ù)',
        lines: 'À\nà\nÈ\nè\nÉ\né\nÌ\nì\nÒ\nò\nÙ\nù',
        repeat: 8,
      },
      {
        id: 'numbers',
        label: 'Numeri 1–10',
        title: 'Tracciamento Numeri da 1 a 10',
        lines: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
        repeat: 8,
      },
      {
        id: 'my-name',
        label: 'Il Mio Nome',
        title: 'Scrivo il Mio Nome',
        lines: 'Niccolò\nNiccolò\nNiccolò\nN i c c o l ò\nNiccolò\nNiccolò',
        repeat: 3,
      },
    ],
    diacritics: ['À', 'È', 'É', 'Ì', 'Ò', 'Ù', 'à', 'è', 'é', 'ì', 'ò', 'ù'],
    ui: {
      home: 'Home',
      tools: 'Strumenti',
      pageTitle: 'Generatore di Schede di Pregrafismo e Lettere',
      pageSubtitle:
        'Crea schede di scrittura personalizzate con lettere tratteggiate, puntinate o corsive e vocali accentate italiane. Download gratuito PDF e PNG a 300 DPI in formato A4.',
      resetDefaults: 'Ripristina',
      livePreview: 'Anteprima Live',
      pageCounter: (p, t) => `Pagina ${p} / ${t}`,
      customizeWorksheet: 'Personalizza Scheda',
      tabContent: 'Contenuto',
      tabStyle: 'Stile',
      tabPaper: 'Foglio',
      sectionContent: 'Contenuto della Pagina',
      sectionAppearance: 'Aspetto',
      sectionPaperExport: 'Foglio ed Esportazione',
      worksheetLanguage: 'Lingua della Scheda',
      worksheetTitle: 'Titolo della Scheda',
      addNameDate: 'Aggiungi righe Nome e Data',
      addInstruction: 'Aggiungi riga istruzioni',
      linesPrompt: 'Scrivi una lettera o parola per riga',
      quickInsertAccents: 'Inserisci vocali accentate:',
      rowSingular: 'riga',
      rowPlural: 'righe',
      pageSingular: 'pagina',
      pagePlural: 'pagine',
      repeatPerRow: 'Ripetizioni per riga',
      repeatHint: 'Da 1 a 12 volte (adattamento auto)',
      fontStyle: 'Stile Carattere',
      fontPrintDashed: 'Stampato Tratteggiato',
      fontDotted: 'Puntinato',
      fontCursiveDashed: 'Corsivo Tratteggiato',
      lineType: 'Rigatura',
      linePrimaryLabel: 'Guida a 3 Righe',
      linePrimarySub: 'Riga alta e base continue + mediana tratteggiata',
      lineBaselineLabel: 'Solo Riga di Base',
      lineBaselineSub: 'Singola linea guida inferiore',
      lineNoneLabel: 'Senza Righe',
      lineNoneSub: 'Pagina bianca per tracciamento libero',
      rowSize: 'Altezza Righe',
      rowPreschool: 'Infanzia',
      rowPreschoolSub: 'Grande',
      rowPrimary: 'Primaria',
      rowPrimarySub: 'Medio',
      rowElementary: 'Avanzato',
      rowElementarySub: 'Piccolo',
      letterSpacing: 'Spaziatura Lettere',
      spacingTight: 'Stretta',
      spacingStandard: 'Standard',
      spacingWide: 'Ampia',
      spacingExtraWide: 'Molto ampia',
      paperFormat: 'Formato Carta',
      orientation: 'Orientamento',
      portrait: 'Verticale',
      landscape: 'Orizzontale',
      downloadFreePdf: 'Scarica PDF Gratis',
      downloadPdfShort: 'Scarica PDF',
      buildingPdf300: 'Creazione PDF 300 DPI...',
      buildingPdfShort: 'Creazione PDF...',
      downloadPngDesktop: 'Scarica Immagine (PNG)',
      downloadPngShort: 'Scarica PNG',
      savingPng300: 'Salvataggio PNG 300 DPI...',
      savingPngShort: 'Salvataggio PNG...',
      printWorksheet: 'Stampa Scheda',
      printShort: 'Stampa',
      preparingPrint: 'Preparazione stampa...',
      emptyPreviewTitle: 'La scheda è vuota',
      emptyPreviewMessage:
        'Inserisci almeno una lettera, un numero o una parola per vedere l’anteprima ed esportare la scheda.',
      emptyPreviewCta: 'Carica lettere iniziali',
      resetDefaultsPaperNote: 'Ripristina contenuto e stile mantenendo il formato carta selezionato.',
    },
    seo: {
      title: 'Generatore Schede Pregrafismo e Lettere Tratteggiate (PDF A4) | Clorzilla',
      description:
        'Crea schede di pregrafismo e scrittura gratuite in italiano con vocali accentate (À, È, É, Ì, Ò, Ù). Scarica PDF e PNG 300 DPI in formato A4 senza registrazione.',
      appName: 'Generatore Schede Lettere Clorzilla',
      imageAlt: 'Generatore gratuito di schede di pregrafismo e lettere in italiano formato A4',
      guideHeading: 'Come Usare Questo Generatore di Schede Lettere',
      guideParagraphs: [
        'Creare schede di pregrafismo e scrittura su misura richiede pochi secondi. Scrivi lettere, sillabe, parole o il nome del bambino — una per riga — oppure seleziona uno dei modelli rapidi: Alfabeto Maiuscolo, Minuscolo, Vocali Accentate (À, È, É, Ì, Ò, Ù), Numeri 1–10 o Il Mio Nome. Con la barra rapida sopra il testo inserisci le lettere accentate con un solo clic.',
        'Scegli lo stile e la rigatura adatti all’età: per la scuola dell’infanzia sono ideali le righe Grandi con Guida a 3 Righe, mentre alla scuola primaria puoi passare alle dimensioni Medio o Piccolo e allenare anche il Corsivo Tratteggiato regolando la spaziatura tra le lettere.',
        'Consigli di stampa: Per l’italiano il formato A4 è attivo di default. Scarica il PDF a 300 DPI o l’immagine PNG e stampa in “Dimensioni effettive / 100%” su carta da 90–100 g, oppure inserisci i fogli in buste trasparenti riutilizzabili con pennarelli cancellabili.',
      ],
      faqHeading: 'Domande Frequenti',
      faqs: [
        {
          question: 'Le vocali accentate italiane (À, È, É, Ì, Ò, Ù) si stampano correttamente?',
          answer:
            'Sì. Tutti gli accenti gravi e acuti sono disegnati con tratti puliti in Stampato Tratteggiato, Puntinato e Corsivo Tratteggiato sia nell’anteprima sia nel PDF e PNG a 300 DPI.',
        },
        {
          question: 'Le schede di pregrafismo sono gratuite per maestre e genitori?',
          answer:
            'Sì, ogni scheda creata su Clorzilla è gratuita al 100% senza iscrizione, perfetta per scuola dell’infanzia, prima elementare e compiti a casa.',
        },
        {
          question: 'Quali impostazioni di stampa garantiscono linee nitide?',
          answer:
            'Seleziona il formato A4 (210 × 297 mm) e imposta la stampante su “Scala 100% / Dimensioni effettive” per mantenere proporzioni corrette della guida a 3 righe.',
        },
      ],
    },
  },

  nl: {
    locale: 'nl',
    nativeName: 'Nederlands',
    shortCode: 'NL',
    defaultPaperSize: 'a4',
    defaultTitle: 'Letters Overtrekken Werkblad',
    defaultInstruction: 'Trek de letters netjes over langs de stippellijnen.',
    numbersInstruction: 'Trek de cijfers netjes over langs de stippellijnen.',
    nameLabel: 'Naam:',
    dateLabel: 'Datum:',
    starterLines: 'A\na\nB\nb\nIJ\nij',
    footerSubtitle: 'Gratis Werkblad Letters Overtrekken om te Printen',
    pageOf: (p, t) => `Pagina ${p} van ${t}`,
    presets: [
      {
        id: 'alphabet-upper',
        label: 'Alfabet (Hoofdletters)',
        title: 'Hoofdletters Overtrekken (A–Z met IJ)',
        lines: 'A\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ\nIJ',
        repeat: 8,
      },
      {
        id: 'alphabet-lower',
        label: 'Alfabet (Kleine letters)',
        title: 'Kleine Letters Overtrekken (a–z met ij)',
        lines: 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nl\nm\nn\no\np\nq\nr\ns\nt\nu\nv\nw\nx\ny\nz\nij',
        repeat: 8,
      },
      {
        id: 'special-letters',
        label: 'IJ & Trema’s (IJ ij É Ë Ï)',
        title: 'Oefenblad IJ en Bijzondere Letters',
        lines: 'IJ\nij\nÉ\né\nÈ\nè\nË\në\nÏ\nï\nÖ\nö\nÜ\nü',
        repeat: 8,
      },
      {
        id: 'numbers',
        label: 'Cijfers 1–10',
        title: 'Cijfers 1–10 Overtrekken',
        lines: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
        repeat: 8,
      },
      {
        id: 'my-name',
        label: 'Mijn Naam',
        title: 'Mijn Naam Schrijven',
        lines: 'Stijn\nStijn\nStijn\nS t ij n\nStijn\nStijn',
        repeat: 3,
      },
    ],
    diacritics: ['IJ', 'ij', 'É', 'È', 'Ë', 'Ï', 'Ö', 'Ü', 'é', 'è', 'ë', 'ï', 'ö', 'ü'],
    ui: {
      home: 'Home',
      tools: 'Tools',
      pageTitle: 'Werkblad Generator: Letters Overtrekken',
      pageSubtitle:
        'Maak binnen enkele seconden schrijfbladen met gestippelde of cursieve letters inclusief IJ en trema’s. Gratis 300 DPI PDF- & PNG-download op A4.',
      resetDefaults: 'Standaardwaarden',
      livePreview: 'Live Voorbeeld',
      pageCounter: (p, t) => `Pagina ${p} / ${t}`,
      customizeWorksheet: 'Werkblad Aanpassen',
      tabContent: 'Inhoud',
      tabStyle: 'Stijl',
      tabPaper: 'Papier',
      sectionContent: 'Pagina-inhoud',
      sectionAppearance: 'Lettertype & Lijnen',
      sectionPaperExport: 'Papier & Export',
      worksheetLanguage: 'Taal van het Werkblad',
      worksheetTitle: 'Titel van het Werkblad',
      addNameDate: 'Naam- en Datumlijn toevoegen',
      addInstruction: 'Instructieregel tonen',
      linesPrompt: 'Typ één letter of woord per regel',
      quickInsertAccents: 'Snel invoegen (IJ & accenten):',
      rowSingular: 'regel',
      rowPlural: 'regels',
      pageSingular: 'pagina',
      pagePlural: 'pagina’s',
      repeatPerRow: 'Herhalingen per regel',
      repeatHint: '1 tot 12 keer (past automatisch)',
      fontStyle: 'Schrijfstijl',
      fontPrintDashed: 'Blokletters',
      fontDotted: 'Stippellijn',
      fontCursiveDashed: 'Schrijfletters',
      lineType: 'Lijntjes',
      linePrimaryLabel: '3-Lijnen Schrijfhulp',
      linePrimarySub: 'Vaste boven- & grondlijn + gestippelde middenlijn',
      lineBaselineLabel: 'Alleen Grondlijn',
      lineBaselineSub: 'Eén onderste schrijflijn',
      lineNoneLabel: 'Geen Lijnen',
      lineNoneSub: 'Rustige blanco oefenpagina',
      rowSize: 'Regelhoogte',
      rowPreschool: 'Kleuters',
      rowPreschoolSub: 'Groot',
      rowPrimary: 'Groep 3',
      rowPrimarySub: 'Middel',
      rowElementary: 'Bovenbouw',
      rowElementarySub: 'Klein',
      letterSpacing: 'Letterafstand',
      spacingTight: 'Smal',
      spacingStandard: 'Standaard',
      spacingWide: 'Ruim',
      spacingExtraWide: 'Extra ruim',
      paperFormat: 'Papierformaat',
      orientation: 'Afdrukstand',
      portrait: 'Staand',
      landscape: 'Liggend',
      downloadFreePdf: 'Gratis PDF Downloaden',
      downloadPdfShort: 'Download PDF',
      buildingPdf300: '300 DPI PDF maken...',
      buildingPdfShort: 'PDF maken...',
      downloadPngDesktop: 'Pagina als Afbeelding (PNG)',
      downloadPngShort: 'Download PNG',
      savingPng300: '300 DPI PNG opslaan...',
      savingPngShort: 'PNG opslaan...',
      printWorksheet: 'Werkblad Printen',
      printShort: 'Print',
      preparingPrint: 'Print voorbereiden...',
      emptyPreviewTitle: 'Je werkblad is leeg',
      emptyPreviewMessage:
        'Typ minstens één letter, cijfer of woord om je werkblad te bekijken en te exporteren.',
      emptyPreviewCta: 'Laad voorbeeldletters',
      resetDefaultsPaperNote: 'Herstelt inhoud en stijl met behoud van je papierformaat in de kopbalk.',
    },
    seo: {
      title: 'Gratis Letters Overtrekken Werkblad Generator (A4 PDF) | Clorzilla',
      description:
        'Maak gratis Nederlandse schrijfbladen voor kleuters en groep 3 met blokletters, stippellijnen, schrijfletters en IJ. Direct 300 DPI PDF & PNG op A4 downloaden.',
      appName: 'Clorzilla Letters Overtrekken Generator',
      imageAlt: 'Gratis Nederlandse letters overtrekken werkblad generator op A4',
      guideHeading: 'Zo Gebruik Je Deze Letters Overtrekken Generator',
      guideParagraphs: [
        'Binnen een minuut maak je een schrijfblad op maat voor kleuters of groep 3. Typ losse letters, klanken, woorden of de naam van je kind — één per regel — of klik op een snelle preset zoals Alfabet Hoofdletters, Kleine letters, IJ & Trema’s, Cijfers 1–10 of Mijn Naam. Met de knoppenbalk boven het tekstvak voeg je met één klik IJ, ij of klinkers met trema toe.',
        'Stem de schrijflijnen en lettergrootte af op het niveau: voor kleuters werken Grote regels met de 3-Lijnen Schrijfhulp het prettigst, terwijl kinderen in groep 3 en 4 kunnen oefenen met Middel of Klein en Schrijfletters.',
        'Printtips: Voor Nederlands staat A4 standaard geselecteerd. Download de scherpe 300 DPI PDF of PNG en kies bij het printen voor “Ware grootte / 100%” op 90–100 grams papier, of schuif het blad in een transparante insteekhoes voor herbruikbaar oefenen met een whiteboardstift.',
      ],
      faqHeading: 'Veelgestelde Vragen',
      faqs: [
        {
          question: 'Ondersteunt de generator de Nederlandse IJ/ij en letters met trema of accent?',
          answer:
            'Ja. De presets en snelle knoppenbalk bevatten IJ, ij, É, Ë, Ï, Ö en Ü, en alle drie de stijlen renderen ze haarscherp in het voorbeeld, de PDF en de PNG op 300 DPI.',
        },
        {
          question: 'Zijn de gegenereerde werkbladen gratis voor leerkrachten en ouders?',
          answer:
            'Ja, alle werkbladen op Clorzilla zijn 100% gratis zonder account te downloaden en te printen voor school, bijles en thuis.',
        },
        {
          question: 'Welke printinstelling zorgt voor de beste stippellijnen?',
          answer:
            'Gebruik A4 (210 × 297 mm) en print op “100% / Ware grootte” zodat de 3-lijnen schrijfhulp exact de juiste verhouding behoudt.',
        },
      ],
    },
  },

  pl: {
    locale: 'pl',
    nativeName: 'Polski',
    shortCode: 'PL',
    defaultPaperSize: 'a4',
    defaultTitle: 'Nauka Pisania Liter – Karty Pracy',
    defaultInstruction: 'Pisz litery starannie po śladzie wzdłuż przerywanych linii.',
    numbersInstruction: 'Pisz cyfry starannie po śladzie wzdłuż przerywanych linii.',
    nameLabel: 'Imię:',
    dateLabel: 'Data:',
    starterLines: 'A\nĄ\na\ną\nŁ\nł',
    footerSubtitle: 'Darmowa Karta Pracy do Nauki Pisania Liter',
    pageOf: (p, t) => `Strona ${p} z ${t}`,
    presets: [
      {
        id: 'alphabet-upper',
        label: 'Polski Alfabet (Wielkie)',
        title: 'Polski Alfabet – Wielkie Litery (A–Ż)',
        lines:
          'A\nĄ\nB\nC\nĆ\nD\nE\nĘ\nF\nG\nH\nI\nJ\nK\nL\nŁ\nM\nN\nŃ\nO\nÓ\nP\nR\nS\nŚ\nT\nU\nW\nY\nZ\nŹ\nŻ',
        repeat: 8,
      },
      {
        id: 'alphabet-lower',
        label: 'Polski Alfabet (Małe)',
        title: 'Polski Alfabet – Małe Litery (a–ż)',
        lines:
          'a\ną\nb\nc\nć\nd\ne\nę\nf\ng\nh\ni\nj\nk\nl\nł\nm\nn\nń\no\nó\np\nr\ns\nś\nt\nu\nw\ny\nz\nź\nż',
        repeat: 8,
      },
      {
        id: 'special-letters',
        label: 'Polskie Znaki (Ą Ć Ę Ł Ń Ó Ś Ź Ż)',
        title: 'Polskie Znaki Diakrytyczne (Ą, Ć, Ę, Ł, Ń, Ó, Ś, Ź, Ż)',
        lines: 'Ą\ną\nĆ\nć\nĘ\nę\nŁ\nł\nŃ\nń\nÓ\nó\nŚ\nś\nŹ\nź\nŻ\nż',
        repeat: 8,
      },
      {
        id: 'numbers',
        label: 'Cyfry 1–10',
        title: 'Nauka Pisania Cyfr 1–10',
        lines: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10',
        repeat: 8,
      },
      {
        id: 'my-name',
        label: 'Moje Imię',
        title: 'Piszę Moje Imię',
        lines: 'Małgosia\nMałgosia\nMałgosia\nM a ł g o s i a\nMałgosia\nMałgosia',
        repeat: 3,
      },
    ],
    diacritics: [
      'Ą', 'Ć', 'Ę', 'Ł', 'Ń', 'Ó', 'Ś', 'Ź', 'Ż',
      'ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż',
    ],
    ui: {
      home: 'Strona główna',
      tools: 'Narzędzia',
      pageTitle: 'Generator Kart Pracy do Nauki Pisania Liter',
      pageSubtitle:
        'Twórz własne karty do pisania po śladzie z polskimi znakami (Ą, Ć, Ę, Ł, Ń, Ó, Ś, Ź, Ż) w kilka sekund. Darmowy eksport PDF i PNG 300 DPI w formacie A4.',
      resetDefaults: 'Przywróć domyślne',
      livePreview: 'Podgląd na żywo',
      pageCounter: (p, t) => `Strona ${p} / ${t}`,
      customizeWorksheet: 'Dostosuj Kartę Pracy',
      tabContent: 'Treść',
      tabStyle: 'Styl',
      tabPaper: 'Papier',
      sectionContent: 'Treść Strony',
      sectionAppearance: 'Wygląd i Linie',
      sectionPaperExport: 'Papier i Eksport',
      worksheetLanguage: 'Język Karty Pracy',
      worksheetTitle: 'Tytuł Karty Pracy',
      addNameDate: 'Dodaj linie Imię i Data',
      addInstruction: 'Dodaj polecenie',
      linesPrompt: 'Wpisz jedną literę lub słowo w każdej linii',
      quickInsertAccents: 'Wstaw polskie znaki:',
      rowSingular: 'wiersz',
      rowPlural: 'wierszy',
      pageSingular: 'strona',
      pagePlural: 'stron',
      repeatPerRow: 'Powtórzenia w wierszu',
      repeatHint: 'Od 1 do 12 razy (auto-dopasowanie)',
      fontStyle: 'Styl Pisma',
      fontPrintDashed: 'Drukowane Kreski',
      fontDotted: 'Pisanie po Kropkach',
      fontCursiveDashed: 'Pismo Pochyłe',
      lineType: 'Liniatura',
      linePrimaryLabel: 'Trzylinia (Przedszkole / Klasa 1)',
      linePrimarySub: 'Pełna linia górna i bazowa + przerywana środkowa',
      lineBaselineLabel: 'Tylko Linia Bazowa',
      lineBaselineSub: 'Pojedyncza dolna linia pomocnicza',
      lineNoneLabel: 'Bez Linii',
      lineNoneSub: 'Czysta strona do swobodnego pisania',
      rowSize: 'Wysokość Wiersza',
      rowPreschool: 'Przedszkole',
      rowPreschoolSub: 'Duże',
      rowPrimary: 'Klasa 1',
      rowPrimarySub: 'Średnie',
      rowElementary: 'Klasa 2–3',
      rowElementarySub: 'Małe',
      letterSpacing: 'Odstęp Liter',
      spacingTight: 'Wąski',
      spacingStandard: 'Standardowy',
      spacingWide: 'Szeroki',
      spacingExtraWide: 'Bardzo szeroki',
      paperFormat: 'Format Papieru',
      orientation: 'Orientacja',
      portrait: 'Pionowa',
      landscape: 'Pozioma',
      downloadFreePdf: 'Pobierz Darmowy PDF',
      downloadPdfShort: 'Pobierz PDF',
      buildingPdf300: 'Tworzenie PDF 300 DPI...',
      buildingPdfShort: 'Tworzenie PDF...',
      downloadPngDesktop: 'Pobierz Obraz (PNG)',
      downloadPngShort: 'Pobierz PNG',
      savingPng300: 'Zapisywanie PNG 300 DPI...',
      savingPngShort: 'Zapisywanie PNG...',
      printWorksheet: 'Drukuj Kartę Pracy',
      printShort: 'Drukuj',
      preparingPrint: 'Przygotowanie druku...',
      emptyPreviewTitle: 'Karta pracy jest pusta',
      emptyPreviewMessage:
        'Wpisz co najmniej jedną literę, cyfrę lub słowo, aby wyświetlić podgląd i wyeksportować kartę.',
      emptyPreviewCta: 'Wczytaj przykładowe litery',
      resetDefaultsPaperNote: 'Przywraca treść i styl, zachowując wybrany format papieru.',
    },
    seo: {
      title: 'Generator Kart Pracy – Nauka Pisania Liter po Śladzie (PDF A4) | Clorzilla',
      description:
        'Twórz darmowe karty pracy do nauki pisania liter z polskimi znakami (Ą, Ć, Ę, Ł, Ń, Ó, Ś, Ź, Ż). Pobierz wyraźny PDF i PNG 300 DPI w formacie A4 bez rejestracji.',
      appName: 'Generator Kart Pracy Clorzilla',
      imageAlt: 'Darmowy generator kart pracy do nauki pisania polskich liter A4',
      guideHeading: 'Jak Korzystać z Generatora Nauki Pisania Liter',
      guideParagraphs: [
        'Przygotowanie własnej karty pracy do pisania po śladzie zajmuje mniej niż minutę. Wpisz dowolne litery, sylaby, wyrazy lub imię dziecka — po jednym elemencie w wierszu — albo skorzystaj z gotowych zestawów: Polski Alfabet (Wielkie i Małe), Polskie Znaki (Ą, Ć, Ę, Ł, Ń, Ó, Ś, Ź, Ż), Cyfry 1–10 lub Moje Imię. Pasek szybkiego wstawiania nad polem tekstowym pozwala dodać polskie znaki jednym kliknięciem.',
        'Dopasuj liniaturę i wielkość liter do wieku ucznia. Dla przedszkolaków i zerówki najlepiej sprawdzą się Duże wiersze w Trzylinii, natomiast uczniowie klas 1–3 mogą przełączyć się na Średnie lub Małe wiersze i wypróbować Pisanie po Kropkach lub Pismo Pochyłe.',
        'Wskazówki do druku: Dla języka polskiego format A4 jest wybrany domyślnie. Pobierz plik PDF 300 DPI lub obraz PNG i drukuj w skali 100% (Rozmiar rzeczywisty) na papierze 90–100 g — możesz też włożyć kartkę w koszulkę foliową do wielokrotnego ćwiczenia markerem suchościeralnym.',
      ],
      faqHeading: 'Najczęściej Zadawane Pytania',
      faqs: [
        {
          question: 'Czy generator poprawnie drukuje wszystkie polskie znaki (Ą, Ć, Ę, Ł, Ń, Ó, Ś, Ź, Ż)?',
          answer:
            'Tak. Wszystkie polskie litery diakrytyczne — wielkie i małe — są rysowane wyraźną linią przerywaną, kropkowaną lub pochyłą zarówno w podglądzie na żywo, jak i w eksportowanym pliku PDF i PNG 300 DPI.',
        },
        {
          question: 'Czy karty pracy do nauki pisania są darmowe dla nauczycieli i rodziców?',
          answer:
            'Tak, wszystkie materiały utworzone w Clorzilla są w 100% darmowe bez zakładania konta — do użytku w domu, przedszkolu, szkole i edukacji domowej.',
        },
        {
          question: 'Jakie ustawienia druku wybrać, aby linie były wyraźne?',
          answer:
            'Wybierz format A4 (210 × 297 mm) oraz opcję „Rozmiar rzeczywisty / 100%” w oknie drukarki, dzięki czemu odstępy w trzylinii pozostaną równe i wygodne dla dziecka.',
        },
      ],
    },
  },
};

export const TRACING_LANGUAGE_ORDER: Locale[] = ['en', 'es', 'fr', 'de', 'pt', 'it', 'nl', 'pl'];

export function getTracingLocalePack(locale: Locale): LetterTracingLocalePack {
  return LETTER_TRACING_LOCALES[locale] || LETTER_TRACING_LOCALES.en;
}

export function getLetterTracingPath(locale: Locale): string {
  return locale === 'en'
    ? '/tools/letter-tracing-generator'
    : `/${locale}/tools/letter-tracing-generator`;
}

/** Check whether a given title matches any language's default or preset title (so switching language auto-translates cleanly without overwriting custom user titles). */
export function isBuiltInTracingTitle(value: string): boolean {
  const normalized = value.trim();
  if (!normalized) return true;
  for (const code of TRACING_LANGUAGE_ORDER) {
    const pack = LETTER_TRACING_LOCALES[code];
    if (pack.defaultTitle === normalized) return true;
    if (pack.presets.some((p) => p.title === normalized)) return true;
  }
  return false;
}

/** Check whether an instruction matches any language's default or numbers instruction. */
export function isBuiltInTracingInstruction(value: string): boolean {
  const normalized = value.trim();
  if (!normalized) return true;
  return TRACING_LANGUAGE_ORDER.some((code) => {
    const pack = LETTER_TRACING_LOCALES[code];
    return pack.defaultInstruction === normalized || pack.numbersInstruction === normalized;
  });
}

/** Check whether linesText matches any language's default starter lines or preset lines. */
export function findMatchingPresetId(linesText: string): TracingPresetItem['id'] | 'starter' | null {
  const normalized = linesText.trim();
  for (const code of TRACING_LANGUAGE_ORDER) {
    const pack = LETTER_TRACING_LOCALES[code];
    if (pack.starterLines.trim() === normalized) return 'starter';
    const preset = pack.presets.find((p) => p.lines.trim() === normalized);
    if (preset) return preset.id;
  }
  return null;
}
