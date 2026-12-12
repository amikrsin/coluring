import { Locale, PaperSize } from '../types';

export interface MazeGeneratorFaqItem {
  question: string;
  answer: string;
}

export interface MazeLocalePack {
  locale: Locale;
  nativeName: string;
  defaultPaperSize: PaperSize;
  printed: {
    defaultTitle: string;
    nameLabel: string;
    dateLabel: string;
    answerKeyBadge: string;
    worksheetSubtitle: string;
    answerKeySubtitle: string;
    startLabel: string;
    finishLabel: string;
    footerSubtitle: string;
    pdfSubject: string;
    pdfCreator: string;
  };
  ui: {
    breadcrumbHome: string;
    breadcrumbTools: string;
    breadcrumbCurrent: string;
    h1: string;
    subtitle: string;
    resetDefaults: string;
    tabWorksheet: string;
    tabAnswerKey: string;
    stepsUnit: string;
    previewAriaWorksheet: string;
    previewAriaAnswerKey: string;
    mobilePanelTitle: string;
    panelTabSettings: string;
    panelTabTheme: string;
    worksheetLanguageLabel: string;
    worksheetTitleLabel: string;
    worksheetTitlePlaceholder: string;
    showNameDateLabel: string;
    shapeLabel: string;
    shapes: {
      rectangle: { short: string; full: string };
      circle: { short: string; full: string };
      triangle: { short: string; full: string };
      heart: { short: string; full: string };
      star: { short: string; full: string };
    };
    difficultyLabel: string;
    difficulties: {
      preschool: { label: string; sub: string };
      kids: { label: string; sub: string };
      challenge: { label: string; sub: string };
      expert: { label: string; sub: string };
    };
    algorithmLabel: string;
    algorithms: {
      backtracker: { label: string; sub: string };
      'hunt-and-kill': { label: string; sub: string };
      kruskal: { label: string; sub: string };
    };
    placementLabel: string;
    placements: {
      'top-bottom': string;
      'left-right': string;
      'edge-center': string;
    };
    generateNewMaze: string;
    pageBorderLabel: string;
    borderOff: string;
    borderColorLabel: string;
    borderWidthLabel: string;
    wallColorLabel: string;
    wallColorHint: string;
    wallThicknessLabel: string;
    paperFormatLabel: string;
    includeAnswerKeyLabel: string;
    downloadPdfLabel: string;
    buildingPdfLabel: string;
    downloadPngLabel: string;
    savingPngLabel: string;
    printLabel: string;
    preparingPrintLabel: string;
    mobileNew: string;
    mobileDownloadPdf: string;
    mobileBuildingPdf: string;
    mobilePng: string;
    mobileAriaNew: string;
    mobileAriaPng: string;
    mobileRegionAria: string;
    studioAria: string;
    guideHeading: string;
    guideParagraphs: [string, string, string];
    faqHeading: string;
  };
  seo: {
    title: string;
    description: string;
    appName: string;
    imageAlt: string;
    faqs: MazeGeneratorFaqItem[];
  };
}

export const MAZE_LANGUAGE_ORDER: Locale[] = ['en', 'es', 'fr', 'de', 'pt', 'it', 'nl', 'pl'];

export const MAZE_LOCALES: Record<Locale, MazeLocalePack> = {
  en: {
    locale: 'en',
    nativeName: 'English',
    defaultPaperSize: 'letter',
    printed: {
      defaultTitle: 'Maze Challenge',
      nameLabel: 'Name:',
      dateLabel: 'Date:',
      answerKeyBadge: 'Answer Key',
      worksheetSubtitle: 'Follow the open paths from the green START arrow to the red FINISH arrow.',
      answerKeySubtitle: 'Verified solution path from Start (green) to Finish (red).',
      startLabel: 'START',
      finishLabel: 'FINISH',
      footerSubtitle: 'Free Printable Maze Worksheet',
      pdfSubject: 'Free Printable 300 DPI Maze Worksheet',
      pdfCreator: 'Clorzilla Printable Maze Generator',
    },
    ui: {
      breadcrumbHome: 'Home',
      breadcrumbTools: 'Tools',
      breadcrumbCurrent: 'Printable Maze Generator',
      h1: 'Printable Maze Generator',
      subtitle:
        'Build custom rectangle, circle, triangle, heart, and star mazes with verified answer keys. Free 300 DPI PDF downloads in US Letter or A4 — zero sign-up.',
      resetDefaults: 'Reset Defaults',
      tabWorksheet: 'Worksheet',
      tabAnswerKey: 'Answer Key',
      stepsUnit: 'steps',
      previewAriaWorksheet: 'Printable maze worksheet preview',
      previewAriaAnswerKey: 'Printable maze answer key preview',
      mobilePanelTitle: 'Maze Settings & Theme',
      panelTabSettings: 'Settings',
      panelTabTheme: 'Theme',
      worksheetLanguageLabel: 'Worksheet Language',
      worksheetTitleLabel: 'Worksheet Title',
      worksheetTitlePlaceholder: 'Maze Challenge',
      showNameDateLabel: 'Add Name & Date lines',
      shapeLabel: 'Maze Shape',
      shapes: {
        rectangle: { short: 'Rect', full: 'Rectangle' },
        circle: { short: 'Circle', full: 'Circle' },
        triangle: { short: 'Triangle', full: 'Triangle' },
        heart: { short: 'Heart', full: 'Heart' },
        star: { short: 'Star', full: 'Star' },
      },
      difficultyLabel: 'Difficulty',
      difficulties: {
        preschool: { label: 'Preschool', sub: 'Easy · Large paths' },
        kids: { label: 'Kids', sub: 'Medium · Balanced' },
        challenge: { label: 'Challenge', sub: 'Hard · Tricky turns' },
        expert: { label: 'Expert', sub: 'Dense · Master grid' },
      },
      algorithmLabel: 'Maze Style / Algorithm',
      algorithms: {
        backtracker: {
          label: 'Winding Paths',
          sub: 'Recursive Backtracker · Classic twisty trails',
        },
        'hunt-and-kill': {
          label: 'Long Corridors',
          sub: 'Hunt-and-Kill · Sweeping hallways',
        },
        kruskal: {
          label: 'Branching',
          sub: "Kruskal's · Lots of short decision forks",
        },
      },
      placementLabel: 'Start & Finish Placement',
      placements: {
        'top-bottom': 'Top to Bottom',
        'left-right': 'Left to Right',
        'edge-center': 'Edge to Center (Circle)',
      },
      generateNewMaze: 'Generate New Maze',
      pageBorderLabel: 'Page Border',
      borderOff: 'Off',
      borderColorLabel: 'Border Color',
      borderWidthLabel: 'Border Width',
      wallColorLabel: 'Wall Color',
      wallColorHint: 'Black recommended for printing',
      wallThicknessLabel: 'Wall Thickness',
      paperFormatLabel: 'Paper Format',
      includeAnswerKeyLabel: 'Include Answer Key as Page 2 in PDF',
      downloadPdfLabel: 'Download Free PDF',
      buildingPdfLabel: 'Building 300 DPI PDF...',
      downloadPngLabel: 'Download Page Image (PNG)',
      savingPngLabel: 'Saving 300 DPI PNG...',
      printLabel: 'Print',
      preparingPrintLabel: 'Preparing Print...',
      mobileNew: 'New',
      mobileDownloadPdf: 'Download PDF',
      mobileBuildingPdf: 'Building PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Generate new maze',
      mobileAriaPng: 'Download PNG image',
      mobileRegionAria: 'Maze export actions',
      studioAria: 'Maze generator studio',
      guideHeading: 'How to Use This Printable Maze Generator',
      guideParagraphs: [
        'Designing a fresh brain-building maze worksheet takes only a few clicks. Start in the Settings tab by customizing your worksheet title and picking a fun silhouette—choose classic Rectangle, Circle, Triangle, Heart, or Star. Every shape is mathematically verified before carving so there are no broken walls or unsolvable traps.',
        'Next, match the difficulty and algorithm to your solver. Use Preschool for wide, crayon-friendly paths, Kids for elementary classrooms, or Challenge and Expert for older puzzle lovers. Experiment with Winding Paths (Recursive Backtracker), Long Corridors (Hunt-and-Kill), or Branching (Kruskal’s), and click Generate New Maze anytime for a brand-new layout.',
        'Open the Theme tab to tweak wall thickness, ink-friendly colors, page borders, and US Letter or A4 paper size. Preview the red solution line under Answer Key, keep Include Answer Key as Page 2 in PDF checked for teachers and parents, and hit Download Free PDF or Print for razor-sharp 300 DPI sheets.',
      ],
      faqHeading: 'Frequently Asked Questions',
    },
    seo: {
      title: 'Free Printable Maze Generator (Custom Shapes & Answer Key) | Clorzilla',
      description:
        'Generate free custom printable mazes in Rectangle, Circle, Triangle, Heart, and Star shapes with Preschool to Expert difficulty and a matching 300 DPI PDF Answer Key.',
      appName: 'Clorzilla Printable Maze Generator',
      imageAlt: 'Clorzilla Free Printable Maze Generator with Answer Key',
      faqs: [
        {
          question: 'Is every generated maze guaranteed to have a valid solution?',
          answer:
            'Yes. Whether you pick a Rectangle, Circle, Triangle, Heart, or Star shape, our generator verifies the connected grid before carving passages with a spanning-tree algorithm, guaranteeing one unique, 100% solvable path from Start to Finish.',
        },
        {
          question: 'Can I print or download an Answer Key along with the maze worksheet?',
          answer:
            'Yes. Switch to the "Answer Key" tab at the top of the preview to inspect the red solution path anytime, and keep "Include Answer Key as Page 2 in PDF" checked so your downloaded 300 DPI PDF automatically includes both the puzzle and the answer sheet.',
        },
        {
          question: 'Which difficulty and algorithm are best for preschool vs. older kids?',
          answer:
            'For ages 3–5, choose Preschool difficulty with Winding Paths so hallways stay wide and easy to trace with crayons. Older kids and puzzle fans can step up to Challenge or Expert difficulty and try Long Corridors (Hunt-and-Kill) or Branching (Kruskal’s) for trickier dead ends.',
        },
        {
          question: 'Are Clorzilla printable mazes free for classrooms and homeschool binders?',
          answer:
            'Yes. All mazes generated on Clorzilla are completely free to download and print in US Letter or A4 at 300 DPI with crisp black ink-friendly walls and no sign-up or paywall.',
        },
      ],
    },
  },

  es: {
    locale: 'es',
    nativeName: 'Español',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Desafío de Laberinto',
      nameLabel: 'Nombre:',
      dateLabel: 'Fecha:',
      answerKeyBadge: 'Soluciones',
      worksheetSubtitle: 'Sigue los caminos abiertos desde la flecha verde INICIO hasta la flecha roja META.',
      answerKeySubtitle: 'Ruta de solución verificada desde Inicio (verde) hasta Meta (rojo).',
      startLabel: 'INICIO',
      finishLabel: 'META',
      footerSubtitle: 'Laberinto imprimible gratis',
      pdfSubject: 'Ficha de laberinto imprimible gratis a 300 DPI',
      pdfCreator: 'Generador de Laberintos Imprimibles Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Inicio',
      breadcrumbTools: 'Herramientas',
      breadcrumbCurrent: 'Generador de Laberintos',
      h1: 'Generador de Laberintos Imprimibles',
      subtitle:
        'Crea laberintos personalizados en forma de rectángulo, círculo, triángulo, corazón o estrella con hoja de soluciones verificada. PDF gratis a 300 DPI en A4 o Carta.',
      resetDefaults: 'Restablecer',
      tabWorksheet: 'Ficha',
      tabAnswerKey: 'Soluciones',
      stepsUnit: 'pasos',
      previewAriaWorksheet: 'Vista previa de la ficha del laberinto',
      previewAriaAnswerKey: 'Vista previa de la hoja de soluciones del laberinto',
      mobilePanelTitle: 'Ajustes y estilo del laberinto',
      panelTabSettings: 'Ajustes',
      panelTabTheme: 'Estilo',
      worksheetLanguageLabel: 'Idioma de la ficha',
      worksheetTitleLabel: 'Título de la ficha',
      worksheetTitlePlaceholder: 'Desafío de Laberinto',
      showNameDateLabel: 'Añadir líneas de Nombre y Fecha',
      shapeLabel: 'Forma del laberinto',
      shapes: {
        rectangle: { short: 'Rect.', full: 'Rectángulo' },
        circle: { short: 'Círculo', full: 'Círculo' },
        triangle: { short: 'Triáng.', full: 'Triángulo' },
        heart: { short: 'Corazón', full: 'Corazón' },
        star: { short: 'Estrella', full: 'Estrella' },
      },
      difficultyLabel: 'Dificultad',
      difficulties: {
        preschool: { label: 'Preescolar', sub: 'Fácil · Caminos anchos' },
        kids: { label: 'Infantil', sub: 'Media · Equilibrado' },
        challenge: { label: 'Desafío', sub: 'Difícil · Giros complejos' },
        expert: { label: 'Experto', sub: 'Denso · Nivel maestro' },
      },
      algorithmLabel: 'Estilo / Algoritmo',
      algorithms: {
        backtracker: {
          label: 'Caminos sinuosos',
          sub: 'Backtracker recursivo · Trazados clásicos',
        },
        'hunt-and-kill': {
          label: 'Pasillos largos',
          sub: 'Hunt-and-Kill · Recorridos amplios',
        },
        kruskal: {
          label: 'Ramificado',
          sub: 'Kruskal · Muchas bifurcaciones cortas',
        },
      },
      placementLabel: 'Posición de inicio y meta',
      placements: {
        'top-bottom': 'Arriba a abajo',
        'left-right': 'Izquierda a derecha',
        'edge-center': 'Borde al centro (Círculo)',
      },
      generateNewMaze: 'Generar nuevo laberinto',
      pageBorderLabel: 'Borde de página',
      borderOff: 'Desact.',
      borderColorLabel: 'Color del borde',
      borderWidthLabel: 'Grosor del borde',
      wallColorLabel: 'Color de las paredes',
      wallColorHint: 'Se recomienda negro para imprimir',
      wallThicknessLabel: 'Grosor de paredes',
      paperFormatLabel: 'Formato de papel',
      includeAnswerKeyLabel: 'Incluir soluciones en la página 2 del PDF',
      downloadPdfLabel: 'Descargar PDF gratis',
      buildingPdfLabel: 'Creando PDF 300 DPI...',
      downloadPngLabel: 'Descargar imagen (PNG)',
      savingPngLabel: 'Guardando PNG 300 DPI...',
      printLabel: 'Imprimir',
      preparingPrintLabel: 'Preparando impresión...',
      mobileNew: 'Nuevo',
      mobileDownloadPdf: 'Descargar PDF',
      mobileBuildingPdf: 'Creando PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Generar nuevo laberinto',
      mobileAriaPng: 'Descargar imagen PNG',
      mobileRegionAria: 'Acciones de exportación del laberinto',
      studioAria: 'Estudio generador de laberintos',
      guideHeading: 'Cómo usar este generador de laberintos imprimibles',
      guideParagraphs: [
        'Crear una ficha de laberinto lista para imprimir solo lleva unos segundos. En la pestaña Ajustes, escribe tu título personalizado y elige una silueta divertida: Rectángulo clásico, Círculo, Triángulo, Corazón o Estrella. Cada cuadrícula se verifica matemáticamente antes de trazarse para garantizar que siempre haya un camino limpio sin bloqueos.',
        'A continuación, adapta la dificultad y el algoritmo a la edad del niño. Usa Preescolar para pasillos anchos fáciles de seguir con ceras, Infantil para primaria, o Desafío y Experto para pequeños amantes de los acertijos. Prueba Caminos sinuosos, Pasillos largos o Ramificado, y pulsa Generar nuevo laberinto para crear un diseño distinto al instante.',
        'Abre la pestaña Estilo para ajustar el grosor de las paredes, los colores, el borde y el formato de papel A4 o Carta. Revisa el recorrido rojo en la pestaña Soluciones, mantén marcada la opción de incluir soluciones en la página 2 del PDF y descarga tu archivo a 300 DPI gratis.',
      ],
      faqHeading: 'Preguntas frecuentes',
    },
    seo: {
      title: 'Generador de Laberintos Imprimibles Gratis (con Soluciones) | Clorzilla',
      description:
        'Crea laberintos imprimibles gratis en forma de rectángulo, círculo, triángulo, corazón y estrella con niveles de preescolar a experto y soluciones en PDF a 300 DPI.',
      appName: 'Generador de Laberintos Imprimibles Clorzilla',
      imageAlt: 'Generador de Laberintos Imprimibles Gratis de Clorzilla con Soluciones',
      faqs: [
        {
          question: '¿Todos los laberintos generados tienen una solución garantizada?',
          answer:
            'Sí. Sin importar si eliges Rectángulo, Círculo, Triángulo, Corazón o Estrella, nuestro algoritmo verifica la conectividad de la cuadrícula y genera un único camino 100 % resoluble desde Inicio hasta Meta.',
        },
        {
          question: '¿Puedo descargar o imprimir las soluciones junto con el laberinto?',
          answer:
            'Sí. Haz clic en la pestaña «Soluciones» sobre la vista previa para ver la ruta en rojo en cualquier momento, y deja marcada la opción «Incluir soluciones en la página 2 del PDF» para descargar el laberinto y su respuesta juntos.',
        },
        {
          question: '¿Qué dificultad y estilo convienen para preescolar frente a niños mayores?',
          answer:
            'Para niños de 3 a 5 años, elige la dificultad Preescolar con Caminos sinuosos para obtener pasillos anchos fáciles de trazar. Para estudiantes mayores, prueba Desafío o Experto con Pasillos largos o Ramificado.',
        },
        {
          question: '¿Son gratis estos laberintos para colegios y carpetas escolares?',
          answer:
            'Sí. Todos los laberintos creados en Clorzilla son 100 % gratuitos para imprimir en formato A4 o Carta a 300 DPI en casa o en clase, sin registros ni pagos.',
        },
      ],
    },
  },

  fr: {
    locale: 'fr',
    nativeName: 'Français',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Défi Labyrinthe',
      nameLabel: 'Nom :',
      dateLabel: 'Date :',
      answerKeyBadge: 'Corrigé',
      worksheetSubtitle: 'Suis les chemins ouverts de la flèche verte DÉPART jusqu’à la flèche rouge ARRIVÉE.',
      answerKeySubtitle: 'Chemin solution vérifié du Départ (vert) à l’Arrivée (rouge).',
      startLabel: 'DÉPART',
      finishLabel: 'ARRIVÉE',
      footerSubtitle: 'Labyrinthe à imprimer gratuit',
      pdfSubject: 'Fiche de labyrinthe à imprimer 300 DPI gratuite',
      pdfCreator: 'Générateur de Labyrinthes Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Accueil',
      breadcrumbTools: 'Outils',
      breadcrumbCurrent: 'Générateur de Labyrinthes',
      h1: 'Générateur de Labyrinthes à Imprimer',
      subtitle:
        'Créez des labyrinthes sur mesure en rectangle, cercle, triangle, cœur ou étoile avec corrigé vérifié. Téléchargement PDF 300 DPI gratuit en A4 ou US Letter.',
      resetDefaults: 'Réinitialiser',
      tabWorksheet: 'Fiche',
      tabAnswerKey: 'Corrigé',
      stepsUnit: 'étapes',
      previewAriaWorksheet: 'Aperçu de la fiche labyrinthe à imprimer',
      previewAriaAnswerKey: 'Aperçu du corrigé du labyrinthe',
      mobilePanelTitle: 'Réglages et thème du labyrinthe',
      panelTabSettings: 'Réglages',
      panelTabTheme: 'Thème',
      worksheetLanguageLabel: 'Langue de la fiche',
      worksheetTitleLabel: 'Titre de la fiche',
      worksheetTitlePlaceholder: 'Défi Labyrinthe',
      showNameDateLabel: 'Ajouter les lignes Nom et Date',
      shapeLabel: 'Forme du labyrinthe',
      shapes: {
        rectangle: { short: 'Rect.', full: 'Rectangle' },
        circle: { short: 'Cercle', full: 'Cercle' },
        triangle: { short: 'Triang.', full: 'Triangle' },
        heart: { short: 'Cœur', full: 'Cœur' },
        star: { short: 'Étoile', full: 'Étoile' },
      },
      difficultyLabel: 'Difficulté',
      difficulties: {
        preschool: { label: 'Maternelle', sub: 'Facile · Larges couloirs' },
        kids: { label: 'Enfants', sub: 'Moyen · Équilibré' },
        challenge: { label: 'Défi', sub: 'Difficile · Virages subtils' },
        expert: { label: 'Expert', sub: 'Dense · Grille avancée' },
      },
      algorithmLabel: 'Style / Algorithme',
      algorithms: {
        backtracker: {
          label: 'Chemins sinueux',
          sub: 'Backtracker récursif · Parcours classiques',
        },
        'hunt-and-kill': {
          label: 'Longs couloirs',
          sub: 'Hunt-and-Kill · Grandes traversées',
        },
        kruskal: {
          label: 'Ramifications',
          sub: 'Kruskal · Nombreux embranchements courts',
        },
      },
      placementLabel: 'Position Départ / Arrivée',
      placements: {
        'top-bottom': 'Haut vers bas',
        'left-right': 'Gauche vers droite',
        'edge-center': 'Bord vers centre (Cercle)',
      },
      generateNewMaze: 'Générer un nouveau labyrinthe',
      pageBorderLabel: 'Bordure de page',
      borderOff: 'Non',
      borderColorLabel: 'Couleur de bordure',
      borderWidthLabel: 'Épaisseur de bordure',
      wallColorLabel: 'Couleur des murs',
      wallColorHint: 'Noir conseillé pour l’impression',
      wallThicknessLabel: 'Épaisseur des murs',
      paperFormatLabel: 'Format de papier',
      includeAnswerKeyLabel: 'Inclure le corrigé en page 2 du PDF',
      downloadPdfLabel: 'Télécharger le PDF gratuit',
      buildingPdfLabel: 'Création du PDF 300 DPI...',
      downloadPngLabel: 'Télécharger l’image (PNG)',
      savingPngLabel: 'Enregistrement PNG 300 DPI...',
      printLabel: 'Imprimer',
      preparingPrintLabel: 'Préparation...',
      mobileNew: 'Nouv.',
      mobileDownloadPdf: 'Obtenir PDF',
      mobileBuildingPdf: 'PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Générer un nouveau labyrinthe',
      mobileAriaPng: 'Télécharger l’image PNG',
      mobileRegionAria: 'Actions d’exportation du labyrinthe',
      studioAria: 'Studio générateur de labyrinthes',
      guideHeading: 'Comment utiliser ce générateur de labyrinthes',
      guideParagraphs: [
        'Créer un labyrinthe éducatif prêt à imprimer ne demande que quelques clics. Dans l’onglet Réglages, personnalisez le titre de la fiche et choisissez une forme amusante : Rectangle, Cercle, Triangle, Cœur ou Étoile. Chaque grille est vérifiée mathématiquement afin d’offrir un chemin unique sans impasse bloquante.',
        'Adaptez ensuite la difficulté et le style au niveau de l’enfant. Choisissez Maternelle pour des couloirs larges faciles à tracer au crayon, Enfants pour le primaire, ou Défi et Expert pour les amateurs de casse-têtes. Testez Chemins sinueux, Longs couloirs ou Ramifications et cliquez sur Générer un nouveau labyrinthe autant de fois que souhaité.',
        'Ouvrez l’onglet Thème pour régler l’épaisseur des murs, les couleurs, la bordure et le format A4 ou US Letter. Vérifiez le tracé rouge dans l’onglet Corrigé, gardez l’option Corrigé en page 2 cochée et téléchargez votre PDF 300 DPI gratuit.',
      ],
      faqHeading: 'Questions fréquentes',
    },
    seo: {
      title: 'Générateur de Labyrinthes à Imprimer Gratuit (avec Corrigé) | Clorzilla',
      description:
        'Créez gratuitement des labyrinthes à imprimer en rectangle, cercle, triangle, cœur ou étoile avec niveaux maternelle à expert et corrigé PDF 300 DPI en A4.',
      appName: 'Générateur de Labyrinthes Clorzilla',
      imageAlt: 'Générateur de Labyrinthes à Imprimer Gratuit Clorzilla avec Corrigé',
      faqs: [
        {
          question: 'Chaque labyrinthe généré a-t-il une solution garantie ?',
          answer:
            'Oui. Quelle que soit la forme choisie (Rectangle, Cercle, Triangle, Cœur ou Étoile), l’algorithme valide la grille connectée et trace un parcours unique 100 % résoluble du Départ à l’Arrivée.',
        },
        {
          question: 'Puis-je imprimer ou télécharger le corrigé avec la fiche ?',
          answer:
            'Oui. Cliquez sur l’onglet « Corrigé » au-dessus de l’aperçu pour voir le chemin solution en rouge, et laissez cochée l’option « Inclure le corrigé en page 2 du PDF » pour obtenir les deux pages dans un seul PDF 300 DPI.',
        },
        {
          question: 'Quel niveau choisir pour la maternelle ou les plus grands ?',
          answer:
            'Pour les 3–5 ans, privilégiez Maternelle avec Chemins sinueux pour des couloirs larges. Pour les plus grands, passez à Défi ou Expert avec Longs couloirs ou Ramifications.',
        },
        {
          question: 'Ces labyrinthes sont-ils gratuits pour l’école et la maison ?',
          answer:
            'Oui. Tous les labyrinthes générés sur Clorzilla sont 100 % gratuits au format A4 ou US Letter à 300 DPI, sans inscription ni filigrane gênant.',
        },
      ],
    },
  },

  de: {
    locale: 'de',
    nativeName: 'Deutsch',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Labyrinth-Herausforderung',
      nameLabel: 'Name:',
      dateLabel: 'Datum:',
      answerKeyBadge: 'Lösung',
      worksheetSubtitle: 'Folge den offenen Wegen vom grünen START-Pfeil bis zum roten ZIEL-Pfeil.',
      answerKeySubtitle: 'Geprüfter Lösungsweg von Start (grün) bis Ziel (rot).',
      startLabel: 'START',
      finishLabel: 'ZIEL',
      footerSubtitle: 'Kostenloses Labyrinth-Arbeitsblatt',
      pdfSubject: 'Kostenloses druckbares 300-DPI-Labyrinth-Arbeitsblatt',
      pdfCreator: 'Clorzilla Labyrinth-Generator',
    },
    ui: {
      breadcrumbHome: 'Startseite',
      breadcrumbTools: 'Werkzeuge',
      breadcrumbCurrent: 'Labyrinth-Generator',
      h1: 'Labyrinth-Generator zum Ausdrucken',
      subtitle:
        'Erstelle individuelle Labyrinthe als Rechteck, Kreis, Dreieck, Herz oder Stern mit geprüfter Lösung. Kostenloser 300-DPI-PDF-Download in A4 oder US Letter.',
      resetDefaults: 'Zurücksetzen',
      tabWorksheet: 'Arbeitsblatt',
      tabAnswerKey: 'Lösung',
      stepsUnit: 'Schritte',
      previewAriaWorksheet: 'Vorschau des druckbaren Labyrinth-Arbeitsblatts',
      previewAriaAnswerKey: 'Vorschau der Labyrinth-Lösung',
      mobilePanelTitle: 'Einstellungen & Design',
      panelTabSettings: 'Einstellungen',
      panelTabTheme: 'Design',
      worksheetLanguageLabel: 'Sprache des Arbeitsblatts',
      worksheetTitleLabel: 'Titel des Arbeitsblatts',
      worksheetTitlePlaceholder: 'Labyrinth-Herausforderung',
      showNameDateLabel: 'Name- & Datum-Zeilen hinzufügen',
      shapeLabel: 'Labyrinth-Form',
      shapes: {
        rectangle: { short: 'Rechteck', full: 'Rechteck' },
        circle: { short: 'Kreis', full: 'Kreis' },
        triangle: { short: 'Dreieck', full: 'Dreieck' },
        heart: { short: 'Herz', full: 'Herz' },
        star: { short: 'Stern', full: 'Stern' },
      },
      difficultyLabel: 'Schwierigkeit',
      difficulties: {
        preschool: { label: 'Vorschule', sub: 'Leicht · Breite Wege' },
        kids: { label: 'Kinder', sub: 'Mittel · Ausgewogen' },
        challenge: { label: 'Knifflig', sub: 'Schwer · Viele Kurven' },
        expert: { label: 'Experte', sub: 'Dicht · Meister-Raster' },
      },
      algorithmLabel: 'Labyrinth-Stil / Algorithmus',
      algorithms: {
        backtracker: {
          label: 'Gewundene Pfade',
          sub: 'Recursive Backtracker · Klassisch verwinkelt',
        },
        'hunt-and-kill': {
          label: 'Lange Gänge',
          sub: 'Hunt-and-Kill · Weite Korridore',
        },
        kruskal: {
          label: 'Verzweigt',
          sub: 'Kruskal · Viele kurze Abzweigungen',
        },
      },
      placementLabel: 'Start- & Ziel-Position',
      placements: {
        'top-bottom': 'Oben nach unten',
        'left-right': 'Links nach rechts',
        'edge-center': 'Rand zur Mitte (Kreis)',
      },
      generateNewMaze: 'Neues Labyrinth erzeugen',
      pageBorderLabel: 'Seitenrahmen',
      borderOff: 'Aus',
      borderColorLabel: 'Rahmenfarbe',
      borderWidthLabel: 'Rahmenbreite',
      wallColorLabel: 'Wandfarbe',
      wallColorHint: 'Schwarz zum Drucken empfohlen',
      wallThicknessLabel: 'Wandstärke',
      paperFormatLabel: 'Papierformat',
      includeAnswerKeyLabel: 'Lösung als Seite 2 im PDF einschließen',
      downloadPdfLabel: 'Kostenloses PDF laden',
      buildingPdfLabel: 'Erstelle 300-DPI-PDF...',
      downloadPngLabel: 'Seitenbild laden (PNG)',
      savingPngLabel: 'Speichere 300-DPI-PNG...',
      printLabel: 'Drucken',
      preparingPrintLabel: 'Druck wird vorbereitet...',
      mobileNew: 'Neu',
      mobileDownloadPdf: 'PDF laden',
      mobileBuildingPdf: 'PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Neues Labyrinth erzeugen',
      mobileAriaPng: 'PNG-Bild herunterladen',
      mobileRegionAria: 'Exportaktionen für Labyrinth',
      studioAria: 'Labyrinth-Generator Studio',
      guideHeading: 'So nutzt du diesen Labyrinth-Generator',
      guideParagraphs: [
        'Ein abwechslungsreiches Labyrinth-Arbeitsblatt entsteht in wenigen Klicks. Wähle im Tab Einstellungen deinen Titel und eine Form — klassisches Rechteck, Kreis, Dreieck, Herz oder Stern. Jedes Raster wird mathematisch geprüft, damit garantiert genau ein lösbarer Weg existiert.',
        'Passe danach Schwierigkeit und Algorithmus an das Alter an. Vorschule bietet breite Wege für Buntstifte, Kinder eignet sich für die Grundschule, und Knifflig sowie Experte fordern echte Rätselfans heraus. Teste Gewundene Pfade, Lange Gänge oder Verzweigt und klicke jederzeit auf Neues Labyrinth erzeugen.',
        'Im Tab Design stellst du Wandstärke, Farben, Rahmen und das Papierformat A4 oder US Letter ein. Prüfe den roten Lösungsweg im Tab Lösung, lasse Seite 2 im PDF aktiviert und drucke oder speichere dein Blatt gestochen scharf in 300 DPI.',
      ],
      faqHeading: 'Häufig gestellte Fragen',
    },
    seo: {
      title: 'Kostenloser Labyrinth-Generator zum Ausdrucken (mit Lösung) | Clorzilla',
      description:
        'Erstelle kostenlose Labyrinthe zum Ausdrucken als Rechteck, Kreis, Dreieck, Herz oder Stern von Vorschule bis Experte inklusive 300-DPI-PDF-Lösung in A4.',
      appName: 'Clorzilla Labyrinth-Generator',
      imageAlt: 'Clorzilla Kostenloser Labyrinth-Generator zum Ausdrucken mit Lösung',
      faqs: [
        {
          question: 'Hat jedes erstellte Labyrinth garantiert eine gültige Lösung?',
          answer:
            'Ja. Egal ob Rechteck, Kreis, Dreieck, Herz oder Stern — unser Generator prüft das zusammenhängende Raster und erzeugt genau einen 100 % lösbaren Pfad von Start bis Ziel.',
        },
        {
          question: 'Kann ich das Lösungsblatt zusammen mit dem Labyrinth herunterladen?',
          answer:
            'Ja. Wechsle oben in der Vorschau auf den Tab „Lösung“, um den roten Weg zu prüfen, und lasse „Lösung als Seite 2 im PDF einschließen“ aktiviert, damit beide Seiten im 300-DPI-PDF enthalten sind.',
        },
        {
          question: 'Welche Stufe passt für Kindergartenkinder und welche für ältere Kinder?',
          answer:
            'Für Kinder von 3–5 Jahren eignet sich Vorschule mit Gewundenen Pfaden und breiten Gängen. Ältere Kinder und Rätselfreunde können Knifflig oder Experte mit Langen Gängen oder Verzweigt wählen.',
        },
        {
          question: 'Sind die druckbaren Labyrinthe für Schule und Zuhause kostenlos?',
          answer:
            'Ja. Alle Labyrinthe auf Clorzilla sind komplett kostenlos in A4 oder US Letter mit 300 DPI herunterladbar und druckbar — ohne Anmeldung.',
        },
      ],
    },
  },

  pt: {
    locale: 'pt',
    nativeName: 'Português',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Desafio de Labirinto',
      nameLabel: 'Nome:',
      dateLabel: 'Data:',
      answerKeyBadge: 'Gabarito',
      worksheetSubtitle: 'Siga os caminhos abertos da seta verde INÍCIO até a seta vermelha CHEGADA.',
      answerKeySubtitle: 'Caminho de solução verificado do Início (verde) até a Chegada (vermelho).',
      startLabel: 'INÍCIO',
      finishLabel: 'CHEGADA',
      footerSubtitle: 'Labirinto grátis para imprimir',
      pdfSubject: 'Atividade de labirinto imprimível grátis em 300 DPI',
      pdfCreator: 'Gerador de Labirintos Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Início',
      breadcrumbTools: 'Ferramentas',
      breadcrumbCurrent: 'Gerador de Labirintos',
      h1: 'Gerador de Labirintos para Imprimir',
      subtitle:
        'Crie labirintos personalizados em formato de retângulo, círculo, triângulo, coração ou estrela com gabarito verificado. PDF grátis em 300 DPI no formato A4 ou Carta.',
      resetDefaults: 'Restaurar padrão',
      tabWorksheet: 'Atividade',
      tabAnswerKey: 'Gabarito',
      stepsUnit: 'passos',
      previewAriaWorksheet: 'Pré-visualização da atividade de labirinto',
      previewAriaAnswerKey: 'Pré-visualização do gabarito do labirinto',
      mobilePanelTitle: 'Configurações e tema',
      panelTabSettings: 'Configurações',
      panelTabTheme: 'Tema',
      worksheetLanguageLabel: 'Idioma da atividade',
      worksheetTitleLabel: 'Título da atividade',
      worksheetTitlePlaceholder: 'Desafio de Labirinto',
      showNameDateLabel: 'Adicionar linhas de Nome e Data',
      shapeLabel: 'Formato do labirinto',
      shapes: {
        rectangle: { short: 'Retâng.', full: 'Retângulo' },
        circle: { short: 'Círculo', full: 'Círculo' },
        triangle: { short: 'Triâng.', full: 'Triângulo' },
        heart: { short: 'Coração', full: 'Coração' },
        star: { short: 'Estrela', full: 'Estrela' },
      },
      difficultyLabel: 'Dificuldade',
      difficulties: {
        preschool: { label: 'Pré-escola', sub: 'Fácil · Caminhos largos' },
        kids: { label: 'Infantil', sub: 'Médio · Equilibrado' },
        challenge: { label: 'Desafio', sub: 'Difícil · Curvas extras' },
        expert: { label: 'Especialista', sub: 'Denso · Nível mestre' },
      },
      algorithmLabel: 'Estilo / Algoritmo',
      algorithms: {
        backtracker: {
          label: 'Caminhos sinuosos',
          sub: 'Backtracker recursivo · Trilhas clássicas',
        },
        'hunt-and-kill': {
          label: 'Corredores longos',
          sub: 'Hunt-and-Kill · Passagens amplas',
        },
        kruskal: {
          label: 'Ramificado',
          sub: 'Kruskal · Muitas bifurcações curtas',
        },
      },
      placementLabel: 'Posição de Início e Chegada',
      placements: {
        'top-bottom': 'Topo para base',
        'left-right': 'Esquerda para direita',
        'edge-center': 'Borda ao centro (Círculo)',
      },
      generateNewMaze: 'Gerar novo labirinto',
      pageBorderLabel: 'Borda da página',
      borderOff: 'Desl.',
      borderColorLabel: 'Cor da borda',
      borderWidthLabel: 'Espessura da borda',
      wallColorLabel: 'Cor das paredes',
      wallColorHint: 'Preto recomendado para impressão',
      wallThicknessLabel: 'Espessura das paredes',
      paperFormatLabel: 'Formato do papel',
      includeAnswerKeyLabel: 'Incluir gabarito na página 2 do PDF',
      downloadPdfLabel: 'Baixar PDF grátis',
      buildingPdfLabel: 'Gerando PDF 300 DPI...',
      downloadPngLabel: 'Baixar imagem (PNG)',
      savingPngLabel: 'Salvando PNG 300 DPI...',
      printLabel: 'Imprimir',
      preparingPrintLabel: 'Preparando impressão...',
      mobileNew: 'Novo',
      mobileDownloadPdf: 'Baixar PDF',
      mobileBuildingPdf: 'Gerando PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Gerar novo labirinto',
      mobileAriaPng: 'Baixar imagem PNG',
      mobileRegionAria: 'Ações de exportação do labirinto',
      studioAria: 'Estúdio gerador de labirintos',
      guideHeading: 'Como usar este gerador de labirintos',
      guideParagraphs: [
        'Criar uma atividade de labirinto pronta para imprimir leva poucos cliques. Na aba Configurações, edite o título e escolha uma forma divertida: Retângulo, Círculo, Triângulo, Coração ou Estrela. Cada grade é verificada matematicamente para garantir sempre um único caminho sem erros.',
        'Depois, ajuste a dificuldade e o algoritmo à idade da criança. Use Pré-escola para caminhos largos fáceis de traçar com giz de cera, Infantil para o ensino fundamental, ou Desafio e Especialista para quem ama quebra-cabeças. Clique em Gerar novo labirinto sempre que quiser um novo desafio.',
        'Na aba Tema, personalize a espessura das paredes, as cores, a borda da página e o formato A4 ou Carta. Confira o trajeto vermelho na aba Gabarito, mantenha a página 2 ativada no PDF e baixe em 300 DPI gratuitamente.',
      ],
      faqHeading: 'Perguntas frequentes',
    },
    seo: {
      title: 'Gerador de Labirintos para Imprimir Grátis (com Gabarito) | Clorzilla',
      description:
        'Crie labirintos grátis para imprimir em retângulo, círculo, triângulo, coração e estrela com níveis da pré-escola ao especialista e gabarito em PDF 300 DPI.',
      appName: 'Gerador de Labirintos Clorzilla',
      imageAlt: 'Gerador de Labirintos para Imprimir Grátis Clorzilla com Gabarito',
      faqs: [
        {
          question: 'Todo labirinto gerado tem solução garantida?',
          answer:
            'Sim. Seja em formato de Retângulo, Círculo, Triângulo, Coração ou Estrela, o gerador valida toda a grade e cria um caminho único 100% solucionável do Início à Chegada.',
        },
        {
          question: 'Posso baixar ou imprimir o gabarito junto com o labirinto?',
          answer:
            'Sim. Acesse a aba “Gabarito” acima da pré-visualização para ver a resposta em vermelho e deixe marcada a opção “Incluir gabarito na página 2 do PDF” para baixar as duas páginas juntas.',
        },
        {
          question: 'Qual dificuldade é melhor para pré-escola e para crianças maiores?',
          answer:
            'Para crianças de 3 a 5 anos, use Pré-escola com Caminhos sinuosos, que mantém os corredores largos. Para alunos maiores, escolha Desafio ou Especialista com Corredores longos ou Ramificado.',
        },
        {
          question: 'Os labirintos da Clorzilla são gratuitos para escolas e uso doméstico?',
          answer:
            'Sim. Todos os labirintos gerados são 100% gratuitos para baixar e imprimir em A4 ou Carta a 300 DPI, sem cadastro.',
        },
      ],
    },
  },

  it: {
    locale: 'it',
    nativeName: 'Italiano',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Sfida del Labirinto',
      nameLabel: 'Nome:',
      dateLabel: 'Data:',
      answerKeyBadge: 'Soluzione',
      worksheetSubtitle: 'Segui i percorsi aperti dalla freccia verde INIZIO alla freccia rossa ARRIVO.',
      answerKeySubtitle: 'Percorso risolutivo verificato da Inizio (verde) ad Arrivo (rosso).',
      startLabel: 'INIZIO',
      finishLabel: 'ARRIVO',
      footerSubtitle: 'Labirinto stampabile gratuito',
      pdfSubject: 'Scheda labirinto stampabile gratuita a 300 DPI',
      pdfCreator: 'Generatore di Labirinti Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Home',
      breadcrumbTools: 'Strumenti',
      breadcrumbCurrent: 'Generatore di Labirinti',
      h1: 'Generatore di Labirinti Stampabili',
      subtitle:
        'Crea labirinti personalizzati a rettangolo, cerchio, triangolo, cuore o stella con soluzione verificata. PDF gratuiti a 300 DPI in formato A4 o US Letter.',
      resetDefaults: 'Ripristina',
      tabWorksheet: 'Scheda',
      tabAnswerKey: 'Soluzione',
      stepsUnit: 'passi',
      previewAriaWorksheet: 'Anteprima della scheda labirinto stampabile',
      previewAriaAnswerKey: 'Anteprima della soluzione del labirinto',
      mobilePanelTitle: 'Impostazioni e tema',
      panelTabSettings: 'Impostazioni',
      panelTabTheme: 'Tema',
      worksheetLanguageLabel: 'Lingua della scheda',
      worksheetTitleLabel: 'Titolo della scheda',
      worksheetTitlePlaceholder: 'Sfida del Labirinto',
      showNameDateLabel: 'Aggiungi righe Nome e Data',
      shapeLabel: 'Forma del labirinto',
      shapes: {
        rectangle: { short: 'Rett.', full: 'Rettangolo' },
        circle: { short: 'Cerchio', full: 'Cerchio' },
        triangle: { short: 'Triang.', full: 'Triangolo' },
        heart: { short: 'Cuore', full: 'Cuore' },
        star: { short: 'Stella', full: 'Stella' },
      },
      difficultyLabel: 'Difficoltà',
      difficulties: {
        preschool: { label: 'Prescolare', sub: 'Facile · Percorsi larghi' },
        kids: { label: 'Bambini', sub: 'Media · Equilibrato' },
        challenge: { label: 'Sfida', sub: 'Difficile · Curve insidiose' },
        expert: { label: 'Esperto', sub: 'Denso · Griglia avanzata' },
      },
      algorithmLabel: 'Stile / Algoritmo',
      algorithms: {
        backtracker: {
          label: 'Percorsi tortuosi',
          sub: 'Backtracker ricorsivo · Tracciati classici',
        },
        'hunt-and-kill': {
          label: 'Corridoi lunghi',
          sub: 'Hunt-and-Kill · Ampi passaggi',
        },
        kruskal: {
          label: 'Ramificato',
          sub: 'Kruskal · Tanti bivi brevi',
        },
      },
      placementLabel: 'Posizione Inizio e Arrivo',
      placements: {
        'top-bottom': 'Dall’alto in basso',
        'left-right': 'Da sinistra a destra',
        'edge-center': 'Dal bordo al centro (Cerchio)',
      },
      generateNewMaze: 'Genera nuovo labirinto',
      pageBorderLabel: 'Bordo pagina',
      borderOff: 'Off',
      borderColorLabel: 'Colore bordo',
      borderWidthLabel: 'Spessore bordo',
      wallColorLabel: 'Colore pareti',
      wallColorHint: 'Nero consigliato per la stampa',
      wallThicknessLabel: 'Spessore pareti',
      paperFormatLabel: 'Formato carta',
      includeAnswerKeyLabel: 'Includi soluzione a pagina 2 del PDF',
      downloadPdfLabel: 'Scarica PDF gratis',
      buildingPdfLabel: 'Creazione PDF 300 DPI...',
      downloadPngLabel: 'Scarica immagine (PNG)',
      savingPngLabel: 'Salvataggio PNG 300 DPI...',
      printLabel: 'Stampa',
      preparingPrintLabel: 'Preparazione stampa...',
      mobileNew: 'Nuovo',
      mobileDownloadPdf: 'Scarica PDF',
      mobileBuildingPdf: 'Creo PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Genera nuovo labirinto',
      mobileAriaPng: 'Scarica immagine PNG',
      mobileRegionAria: 'Azioni di esportazione del labirinto',
      studioAria: 'Studio generatore di labirinti',
      guideHeading: 'Come usare questo generatore di labirinti',
      guideParagraphs: [
        'Creare una scheda labirinto pronta per la stampa richiede solo pochi clic. Nella scheda Impostazioni personalizza il titolo e scegli una forma divertente tra Rettangolo, Cerchio, Triangolo, Cuore e Stella. Ogni griglia viene verificata matematicamente per garantire sempre un unico percorso risolvibile.',
        'Scegli poi la difficoltà e lo stile adatti all’età. Usa Prescolare per corridoi ampi facili da seguire con i pastelli, Bambini per la scuola primaria, oppure Sfida ed Esperto per i più grandi. Clicca su Genera nuovo labirinto per creare un nuovo schema in un istante.',
        'Apri la scheda Tema per regolare spessore delle pareti, colori, bordo pagina e formato A4 o US Letter. Controlla il tracciato rosso nella scheda Soluzione, mantieni attiva la pagina 2 nel PDF e scarica gratis a 300 DPI.',
      ],
      faqHeading: 'Domande frequenti',
    },
    seo: {
      title: 'Generatore di Labirinti Stampabili Gratis (con Soluzione) | Clorzilla',
      description:
        'Crea labirinti stampabili gratis a rettangolo, cerchio, triangolo, cuore e stella con difficoltà da prescolare a esperto e soluzione in PDF 300 DPI in A4.',
      appName: 'Generatore di Labirinti Clorzilla',
      imageAlt: 'Generatore di Labirinti Stampabili Gratis Clorzilla con Soluzione',
      faqs: [
        {
          question: 'Ogni labirinto generato ha una soluzione garantita?',
          answer:
            'Sì. Con qualsiasi forma scelta (Rettangolo, Cerchio, Triangolo, Cuore o Stella), il generatore verifica la connessione della griglia e garantisce un unico percorso risolvibile al 100% da Inizio ad Arrivo.',
        },
        {
          question: 'Posso scaricare o stampare la soluzione insieme al labirinto?',
          answer:
            'Sì. Apri la scheda «Soluzione» sopra l’anteprima per vedere il percorso rosso e lascia selezionata l’opzione «Includi soluzione a pagina 2 del PDF» per ottenere entrambe le pagine.',
        },
        {
          question: 'Quale difficoltà scegliere per bambini piccoli o più grandi?',
          answer:
            'Per i bambini dai 3 ai 5 anni scegli Prescolare con Percorsi tortuosi per corsie larghe. Per i più grandi prova Sfida o Esperto con Corridoi lunghi o Ramificato.',
        },
        {
          question: 'Questi labirinti sono gratuiti per scuola e casa?',
          answer:
            'Sì. Tutti i labirinti su Clorzilla sono completamente gratuiti in formato A4 o US Letter a 300 DPI, senza registrazione.',
        },
      ],
    },
  },

  nl: {
    locale: 'nl',
    nativeName: 'Nederlands',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Doolhof Uitdaging',
      nameLabel: 'Naam:',
      dateLabel: 'Datum:',
      answerKeyBadge: 'Antwoorden',
      worksheetSubtitle: 'Volg de open paden van de groene START-pijl naar de rode FINISH-pijl.',
      answerKeySubtitle: 'Gecontroleerde oplossing van Start (groen) naar Finish (rood).',
      startLabel: 'START',
      finishLabel: 'FINISH',
      footerSubtitle: 'Gratis printbaar doolhof werkblad',
      pdfSubject: 'Gratis printbaar 300 DPI doolhof werkblad',
      pdfCreator: 'Clorzilla Doolhof Generator',
    },
    ui: {
      breadcrumbHome: 'Home',
      breadcrumbTools: 'Tools',
      breadcrumbCurrent: 'Doolhof Generator',
      h1: 'Printbare Doolhof Generator',
      subtitle:
        'Maak eigen doolhoven in rechthoek-, cirkel-, driehoek-, hart- of stervorm met gecontroleerd antwoordenblad. Gratis 300 DPI PDF in A4 of US Letter.',
      resetDefaults: 'Herstellen',
      tabWorksheet: 'Werkblad',
      tabAnswerKey: 'Antwoorden',
      stepsUnit: 'stappen',
      previewAriaWorksheet: 'Voorbeeld van het printbare doolhof werkblad',
      previewAriaAnswerKey: 'Voorbeeld van het antwoordenblad van het doolhof',
      mobilePanelTitle: 'Instellingen & thema',
      panelTabSettings: 'Instellingen',
      panelTabTheme: 'Thema',
      worksheetLanguageLabel: 'Taal van het werkblad',
      worksheetTitleLabel: 'Titel van het werkblad',
      worksheetTitlePlaceholder: 'Doolhof Uitdaging',
      showNameDateLabel: 'Naam- en datumregels toevoegen',
      shapeLabel: 'Vorm van het doolhof',
      shapes: {
        rectangle: { short: 'Rechth.', full: 'Rechthoek' },
        circle: { short: 'Cirkel', full: 'Cirkel' },
        triangle: { short: 'Drieh.', full: 'Driehoek' },
        heart: { short: 'Hart', full: 'Hart' },
        star: { short: 'Ster', full: 'Ster' },
      },
      difficultyLabel: 'Moeilijkheid',
      difficulties: {
        preschool: { label: 'Kleuters', sub: 'Makkelijk · Brede paden' },
        kids: { label: 'Kinderen', sub: 'Gemiddeld · Gebalanceerd' },
        challenge: { label: 'Uitdaging', sub: 'Moeilijk · Lastige bochten' },
        expert: { label: 'Expert', sub: 'Dicht · Meesterraster' },
      },
      algorithmLabel: 'Stijl / Algoritme',
      algorithms: {
        backtracker: {
          label: 'Kronkelende paden',
          sub: 'Recursive Backtracker · Klassieke routes',
        },
        'hunt-and-kill': {
          label: 'Lange gangen',
          sub: 'Hunt-and-Kill · Ruime doorgangen',
        },
        kruskal: {
          label: 'Vertakt',
          sub: 'Kruskal · Veel korte splitsingen',
        },
      },
      placementLabel: 'Start- & finishpositie',
      placements: {
        'top-bottom': 'Boven naar onder',
        'left-right': 'Links naar rechts',
        'edge-center': 'Rand naar midden (Cirkel)',
      },
      generateNewMaze: 'Nieuw doolhof maken',
      pageBorderLabel: 'Paginarand',
      borderOff: 'Uit',
      borderColorLabel: 'Randkleur',
      borderWidthLabel: 'Randdikte',
      wallColorLabel: 'Muurkleur',
      wallColorHint: 'Zwart aanbevolen om te printen',
      wallThicknessLabel: 'Muurdikte',
      paperFormatLabel: 'Papierformaat',
      includeAnswerKeyLabel: 'Antwoordenblad als pagina 2 in PDF opnemen',
      downloadPdfLabel: 'Download gratis PDF',
      buildingPdfLabel: '300 DPI PDF maken...',
      downloadPngLabel: 'Download afbeelding (PNG)',
      savingPngLabel: '300 DPI PNG opslaan...',
      printLabel: 'Printen',
      preparingPrintLabel: 'Print voorbereiden...',
      mobileNew: 'Nieuw',
      mobileDownloadPdf: 'Download PDF',
      mobileBuildingPdf: 'PDF maken...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Nieuw doolhof maken',
      mobileAriaPng: 'PNG-afbeelding downloaden',
      mobileRegionAria: 'Doolhof exportacties',
      studioAria: 'Doolhof generator studio',
      guideHeading: 'Zo gebruik je deze printbare doolhof generator',
      guideParagraphs: [
        'In een paar klikken maak je een fris doolhof werkblad om direct te printen. Pas bij Instellingen de titel aan en kies een leuke vorm: Rechthoek, Cirkel, Driehoek, Hart of Ster. Elk raster wordt wiskundig gecontroleerd zodat er altijd één duidelijke oplossing bestaat.',
        'Stem vervolgens de moeilijkheid en stijl af op de leeftijd. Kies Kleuters voor brede paden, Kinderen voor de basisschool, of Uitdaging en Expert voor echte puzzelaars. Klik op Nieuw doolhof maken voor een compleet nieuw ontwerp.',
        'In het tabblad Thema stel je muurdikte, kleuren, paginarand en A4- of US Letter-formaat in. Bekijk de rode route onder Antwoorden, houd pagina 2 in de PDF aangevinkt en download je 300 DPI bestand gratis.',
      ],
      faqHeading: 'Veelgestelde vragen',
    },
    seo: {
      title: 'Gratis Printbare Doolhof Generator (met Antwoordenblad) | Clorzilla',
      description:
        'Maak gratis printbare doolhoven in rechthoek-, cirkel-, driehoek-, hart- en stervorm van kleuters tot expert met 300 DPI PDF antwoordenblad op A4.',
      appName: 'Clorzilla Doolhof Generator',
      imageAlt: 'Clorzilla Gratis Printbare Doolhof Generator met Antwoordenblad',
      faqs: [
        {
          question: 'Heeft elk gegenereerd doolhof gegarandeerd een oplossing?',
          answer:
            'Ja. Of je nu Rechthoek, Cirkel, Driehoek, Hart of Ster kiest, onze generator controleert het raster en garandeert één unieke, 100% oplosbare route van Start naar Finish.',
        },
        {
          question: 'Kan ik het antwoordenblad samen met het doolhof downloaden?',
          answer:
            'Ja. Klik boven het voorbeeld op het tabblad “Antwoorden” om de rode oplossingslijn te zien en laat “Antwoordenblad als pagina 2 in PDF opnemen” aangevinkt.',
        },
        {
          question: 'Welke moeilijkheid past bij kleuters of oudere kinderen?',
          answer:
            'Voor 3–5 jaar kies je Kleuters met Kronkelende paden voor brede gangen. Oudere kinderen kunnen Uitdaging of Expert kiezen met Lange gangen of Vertakt.',
        },
        {
          question: 'Zijn de printbare doolhoven gratis voor school en thuis?',
          answer:
            'Ja. Alle doolhoven op Clorzilla zijn gratis te downloaden en printen op A4 of US Letter in 300 DPI, zonder account.',
        },
      ],
    },
  },

  pl: {
    locale: 'pl',
    nativeName: 'Polski',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Wyzwanie Labiryntu',
      nameLabel: 'Imię:',
      dateLabel: 'Data:',
      answerKeyBadge: 'Klucz odpowiedzi',
      worksheetSubtitle: 'Podążaj otwartymi ścieżkami od zielonej strzałki START do czerwonej strzałki META.',
      answerKeySubtitle: 'Sprawdzona ścieżka rozwiązania od Startu (zielony) do Mety (czerwony).',
      startLabel: 'START',
      finishLabel: 'META',
      footerSubtitle: 'Darmowy labirynt do druku',
      pdfSubject: 'Darmowa karta pracy z labiryntem do druku 300 DPI',
      pdfCreator: 'Generator Labiryntów Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Strona główna',
      breadcrumbTools: 'Narzędzia',
      breadcrumbCurrent: 'Generator Labiryntów',
      h1: 'Generator Labiryntów do Druku',
      subtitle:
        'Twórz własne labirynty w kształcie prostokąta, koła, trójkąta, serca lub gwiazdy z kluczem odpowiedzi. Darmowe pliki PDF 300 DPI w formacie A4 lub US Letter.',
      resetDefaults: 'Resetuj',
      tabWorksheet: 'Karta pracy',
      tabAnswerKey: 'Odpowiedzi',
      stepsUnit: 'kroków',
      previewAriaWorksheet: 'Podgląd karty pracy z labiryntem',
      previewAriaAnswerKey: 'Podgląd klucza odpowiedzi do labiryntu',
      mobilePanelTitle: 'Ustawienia i styl labiryntu',
      panelTabSettings: 'Ustawienia',
      panelTabTheme: 'Styl',
      worksheetLanguageLabel: 'Język karty pracy',
      worksheetTitleLabel: 'Tytuł karty pracy',
      worksheetTitlePlaceholder: 'Wyzwanie Labiryntu',
      showNameDateLabel: 'Dodaj linie Imię i Data',
      shapeLabel: 'Kształt labiryntu',
      shapes: {
        rectangle: { short: 'Prost.', full: 'Prostokąt' },
        circle: { short: 'Koło', full: 'Koło' },
        triangle: { short: 'Trójk.', full: 'Trójkąt' },
        heart: { short: 'Serce', full: 'Serce' },
        star: { short: 'Gwiazda', full: 'Gwiazda' },
      },
      difficultyLabel: 'Poziom trudności',
      difficulties: {
        preschool: { label: 'Przedszkole', sub: 'Łatwy · Szerokie ścieżki' },
        kids: { label: 'Dzieci', sub: 'Średni · Zrównoważony' },
        challenge: { label: 'Wyzwanie', sub: 'Trudny · Kręte zakręty' },
        expert: { label: 'Ekspert', sub: 'Gęsty · Siatka mistrza' },
      },
      algorithmLabel: 'Styl / Algorytm',
      algorithms: {
        backtracker: {
          label: 'Kręte ścieżki',
          sub: 'Recursive Backtracker · Klasyczne trasy',
        },
        'hunt-and-kill': {
          label: 'Długie korytarze',
          sub: 'Hunt-and-Kill · Rozległe przejścia',
        },
        kruskal: {
          label: 'Rozgałęziony',
          sub: 'Kruskal · Wiele krótkich rozwidleń',
        },
      },
      placementLabel: 'Położenie Startu i Mety',
      placements: {
        'top-bottom': 'Z góry na dół',
        'left-right': 'Od lewej do prawej',
        'edge-center': 'Od krawędzi do środka (Koło)',
      },
      generateNewMaze: 'Wygeneruj nowy labirynt',
      pageBorderLabel: 'Ramka strony',
      borderOff: 'Wył.',
      borderColorLabel: 'Kolor ramki',
      borderWidthLabel: 'Grubość ramki',
      wallColorLabel: 'Kolor ścian',
      wallColorHint: 'Czarny zalecany do druku',
      wallThicknessLabel: 'Grubość ścian',
      paperFormatLabel: 'Format papieru',
      includeAnswerKeyLabel: 'Dołącz odpowiedzi jako 2. stronę PDF',
      downloadPdfLabel: 'Pobierz darmowy PDF',
      buildingPdfLabel: 'Tworzenie PDF 300 DPI...',
      downloadPngLabel: 'Pobierz obraz strony (PNG)',
      savingPngLabel: 'Zapisywanie PNG 300 DPI...',
      printLabel: 'Drukuj',
      preparingPrintLabel: 'Przygotowanie druku...',
      mobileNew: 'Nowy',
      mobileDownloadPdf: 'Pobierz PDF',
      mobileBuildingPdf: 'Tworzenie PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Wygeneruj nowy labirynt',
      mobileAriaPng: 'Pobierz obraz PNG',
      mobileRegionAria: 'Akcje eksportu labiryntu',
      studioAria: 'Studio generatora labiryntów',
      guideHeading: 'Jak korzystać z generatora labiryntów do druku',
      guideParagraphs: [
        'Stworzenie gotowej karty pracy z labiryntem zajmuje zaledwie chwilę. W zakładce Ustawienia wpisz własny tytuł i wybierz ciekawy kształt: Prostokąt, Koło, Trójkąt, Serce lub Gwiazdę. Każda siatka jest matematycznie sprawdzana, dzięki czemu labirynt zawsze ma jedno pewne rozwiązanie.',
        'Następnie dopasuj poziom trudności i styl do wieku dziecka. Wybierz Przedszkole dla szerokich korytarzy idealnych do kredki, Dzieci dla szkoły podstawowej lub Wyzwanie i Ekspert dla miłośników łamigłówek. Kliknij Wygeneruj nowy labirynt, aby natychmiast otrzymać nowy układ.',
        'W zakładce Styl dostosujesz grubość ścian, kolory, ramkę oraz format A4 lub US Letter. Sprawdź czerwoną trasę w zakładce Odpowiedzi, zostaw zaznaczoną opcję 2. strony w PDF i pobierz darmowy plik 300 DPI.',
      ],
      faqHeading: 'Najczęściej zadawane pytania',
    },
    seo: {
      title: 'Darmowy Generator Labiryntów do Druku (z Odpowiedziami) | Clorzilla',
      description:
        'Twórz darmowe labirynty do druku w kształcie prostokąta, koła, trójkąta, serca i gwiazdy od poziomu przedszkola po eksperta z kluczem odpowiedzi PDF 300 DPI (A4).',
      appName: 'Generator Labiryntów Clorzilla',
      imageAlt: 'Darmowy Generator Labiryntów do Druku Clorzilla z Kluczem Odpowiedzi',
      faqs: [
        {
          question: 'Czy każdy wygenerowany labirynt ma gwarantowane rozwiązanie?',
          answer:
            'Tak. Niezależnie od tego, czy wybierzesz Prostokąt, Koło, Trójkąt, Serce czy Gwiazdę, nasz algorytm sprawdza spójność siatki i tworzy jedną w 100% rozwiązywalną ścieżkę od Startu do Mety.',
        },
        {
          question: 'Czy mogę pobrać lub wydrukować klucz odpowiedzi razem z labiryntem?',
          answer:
            'Tak. Przełącz podgląd na zakładkę „Odpowiedzi”, aby zobaczyć czerwoną trasę, i zostaw zaznaczoną opcję „Dołącz odpowiedzi jako 2. stronę PDF”, aby otrzymać obie strony w jednym pliku PDF 300 DPI.',
        },
        {
          question: 'Jaki poziom wybrać dla przedszkolaków, a jaki dla starszych dzieci?',
          answer:
            'Dla dzieci w wieku 3–5 lat wybierz poziom Przedszkole ze stylem Kręte ścieżki, aby korytarze były szerokie. Starsze dzieci mogą spróbować poziomu Wyzwanie lub Ekspert z Długimi korytarzami albo Rozgałęzionym układem.',
        },
        {
          question: 'Czy labirynty Clorzilla są darmowe dla szkół i do użytku domowego?',
          answer:
            'Tak. Wszystkie labirynty można pobierać i drukować w formacie A4 lub US Letter w jakości 300 DPI całkowicie za darmo i bez rejestracji.',
        },
      ],
    },
  },
};

export function getMazeLocalePack(locale: Locale): MazeLocalePack {
  return MAZE_LOCALES[locale] || MAZE_LOCALES.en;
}

export function getMazeToolPath(locale: Locale): string {
  return locale === 'en' ? '/tools/maze-generator' : `/${locale}/tools/maze-generator`;
}

export function isBuiltInMazeTitle(title: string): boolean {
  const trimmed = title.trim();
  if (!trimmed) return true;
  return MAZE_LANGUAGE_ORDER.some((loc) => MAZE_LOCALES[loc].printed.defaultTitle === trimmed);
}
