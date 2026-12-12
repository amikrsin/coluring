import { Locale, PaperSize } from '../types';

export interface MathGeneratorFaqItem {
  question: string;
  answer: string;
}

export interface MathLocalePack {
  locale: Locale;
  nativeName: string;
  defaultPaperSize: PaperSize;
  printed: {
    defaultTitle: string;
    nameLabel: string;
    dateLabel: string;
    scoreLabel: string;
    answerKeyBadge: string;
    worksheetSubtitle: string;
    answerKeySubtitle: string;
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
    problemsUnit: string;
    previewAriaWorksheet: string;
    previewAriaAnswerKey: string;
    settingsHeading: string;
    worksheetLanguageLabel: string;
    worksheetTitleLabel: string;
    worksheetTitlePlaceholder: string;
    showNameDateScorePrefix: string;
    operationsLabel: string;
    operationsHint: string;
    operations: {
      add: string;
      sub: string;
      mul: string;
      div: string;
    };
    mixedLabel: string;
    gradeRangeLabel: string;
    numbersPrefix: string;
    gradePresets: {
      kindergarten: string;
      'grade-1': string;
      'grade-2': string;
      'grade-3': string;
    };
    minNumberLabel: string;
    maxNumberLabel: string;
    kidFriendlyRulesLabel: string;
    ruleSubTitle: string;
    ruleSubDesc: string;
    ruleDivTitle: string;
    ruleDivDesc: string;
    problemCountLabel: string;
    problemLayoutLabel: string;
    layoutVertical: string;
    layoutHorizontal: string;
    generateNewProblems: string;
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
    faqs: MathGeneratorFaqItem[];
  };
}

export const MATH_LANGUAGE_ORDER: Locale[] = ['en', 'es', 'fr', 'de', 'pt', 'it', 'nl', 'pl'];

export const MATH_LOCALES: Record<Locale, MathLocalePack> = {
  en: {
    locale: 'en',
    nativeName: 'English',
    defaultPaperSize: 'letter',
    printed: {
      defaultTitle: 'Math Practice Worksheet',
      nameLabel: 'Name:',
      dateLabel: 'Date:',
      scoreLabel: 'Score:',
      answerKeyBadge: 'Answer Key',
      worksheetSubtitle: 'Solve each problem carefully and write your answer neatly.',
      answerKeySubtitle: 'Answer Key — Verify each completed problem below.',
      footerSubtitle: 'Free Printable Math Worksheet',
      pdfSubject: 'Free Printable 300 DPI Math Practice Worksheet',
      pdfCreator: 'Clorzilla Math Worksheet Generator',
    },
    ui: {
      breadcrumbHome: 'Home',
      breadcrumbTools: 'Tools',
      breadcrumbCurrent: 'Math Worksheet Generator',
      h1: 'Math Worksheet Generator',
      subtitle:
        'Build custom addition, subtraction, multiplication, division, and mixed practice sheets with matching answer keys. Free 300 DPI PDFs in US Letter or A4.',
      resetDefaults: 'Reset Defaults',
      tabWorksheet: 'Worksheet',
      tabAnswerKey: 'Answer Key',
      problemsUnit: 'problems',
      previewAriaWorksheet: 'Printable math worksheet preview',
      previewAriaAnswerKey: 'Printable math worksheet answer key preview',
      settingsHeading: 'Worksheet Settings',
      worksheetLanguageLabel: 'Worksheet Language',
      worksheetTitleLabel: 'Worksheet Title',
      worksheetTitlePlaceholder: 'Math Practice Worksheet',
      showNameDateScorePrefix: 'Add Name, Date & Score lines',
      operationsLabel: 'Math Operations',
      operationsHint: 'Select one or more',
      operations: {
        add: 'Addition',
        sub: 'Subtraction',
        mul: 'Multiplication',
        div: 'Division',
      },
      mixedLabel: 'Mixed (+ − × ÷ All Four)',
      gradeRangeLabel: 'Grade Level & Number Range',
      numbersPrefix: 'Numbers',
      gradePresets: {
        kindergarten: 'Kindergarten',
        'grade-1': 'Grade 1',
        'grade-2': 'Grade 2',
        'grade-3': 'Grade 3+',
      },
      minNumberLabel: 'Min Number',
      maxNumberLabel: 'Max Number',
      kidFriendlyRulesLabel: 'Kid-Friendly Rules',
      ruleSubTitle: 'Subtraction:',
      ruleSubDesc: 'No negative answers (top number ≥ bottom number)',
      ruleDivTitle: 'Division:',
      ruleDivDesc: 'Whole numbers only (no remainders)',
      problemCountLabel: 'Problem Count',
      problemLayoutLabel: 'Problem Layout',
      layoutVertical: 'Vertical',
      layoutHorizontal: 'Horizontal',
      generateNewProblems: 'Generate New Problems',
      paperFormatLabel: 'Paper Format',
      includeAnswerKeyLabel: 'Include Answer Key as Page 2 in PDF',
      downloadPdfLabel: 'Download Free PDF',
      buildingPdfLabel: 'Building 300 DPI PDF...',
      downloadPngLabel: 'Download Page Image (PNG)',
      savingPngLabel: 'Saving 300 DPI PNG...',
      printLabel: 'Print Worksheet',
      preparingPrintLabel: 'Preparing Print...',
      mobileNew: 'New',
      mobileDownloadPdf: 'Download PDF',
      mobileBuildingPdf: 'Building PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Generate new math problems',
      mobileAriaPng: 'Download PNG image',
      mobileRegionAria: 'Math worksheet export actions',
      studioAria: 'Math worksheet generator studio',
      guideHeading: 'How to Use This Free Math Worksheet Generator',
      guideParagraphs: [
        'Creating fresh, classroom-ready math drills takes seconds. Begin by choosing one or more operations—Addition (+), Subtraction (−), Multiplication (×), Division (÷), or Mixed—and pick a grade preset. Use Kindergarten (1–10) for early number sense, Grade 1 (1–20) for mental facts, Grade 2 (1–50) for two-digit regrouping, or Grade 3+ (1–100) for fluency practice, or enter custom Min and Max numbers.',
        'Keep our smart Kid-Friendly Rules switched on so subtraction never produces negative answers and division generates clean whole-number quotients without remainders. Choose 12 to 30 problems and switch between Vertical stacked problems for carrying and borrowing or Horizontal inline equations with neat answer boxes. Click Generate New Problems anytime to shuffle a unique, duplicate-free sheet.',
        'For crisp home or classroom printing, select US Letter or A4, leave Include Answer Key as Page 2 in PDF checked for fast grading, and print at 100% / Actual Size on standard 20–24 lb paper so kids have comfortable writing room below every problem.',
      ],
      faqHeading: 'Frequently Asked Questions',
    },
    seo: {
      title: 'Free Printable Math Worksheet Generator (With Answer Key) | Clorzilla',
      description:
        'Create custom printable Addition, Subtraction, Multiplication, Division, and Mixed math worksheets for Kindergarten through Grade 3+ with an instant 300 DPI PDF Answer Key.',
      appName: 'Clorzilla Printable Math Worksheet Generator',
      imageAlt: 'Clorzilla Free Printable Math Worksheet Generator with Answer Key',
      faqs: [
        {
          question: 'Does the Math Worksheet Generator include an Answer Key?',
          answer:
            'Yes. Switch to the "Answer Key" tab above the live preview to check every answer instantly, and keep "Include Answer Key as Page 2 in PDF" checked so your downloaded 300 DPI PDF automatically includes both the student worksheet and a matching answer key.',
        },
        {
          question: 'How do the kid-friendly Subtraction and Division rules work?',
          answer:
            'Both smart rules are enabled by default. "No negative answers" ensures the first number in every subtraction problem is always greater than or equal to the second number, and "Whole numbers only" generates clean divisible pairs with zero remainders for elementary learners.',
        },
        {
          question: 'Can I mix multiple math operations or customize the number range?',
          answer:
            'Yes. Select any combination of Addition (+), Subtraction (−), Multiplication (×), and Division (÷), or tap "Mixed" to balance all four evenly across the page. You can start from Kindergarten through Grade 3+ presets or enter custom Min and Max numbers up to 999.',
        },
        {
          question: 'Are these printable math worksheets free for classrooms and homeschoolers?',
          answer:
            'Yes. Every worksheet you generate on Clorzilla is completely free to download and print at 300 DPI in US Letter or A4 format for home practice, tutoring, homeschooling, and classrooms with no sign-up or paywall.',
        },
      ],
    },
  },

  es: {
    locale: 'es',
    nativeName: 'Español',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Ficha de Práctica de Matemáticas',
      nameLabel: 'Nombre:',
      dateLabel: 'Fecha:',
      scoreLabel: 'Puntuación:',
      answerKeyBadge: 'Soluciones',
      worksheetSubtitle: 'Resuelve cada operación con atención y escribe tu respuesta con claridad.',
      answerKeySubtitle: 'Soluciones — Comprueba cada operación resuelta a continuación.',
      footerSubtitle: 'Ficha de matemáticas imprimible gratis',
      pdfSubject: 'Ficha de práctica de matemáticas imprimible gratis a 300 DPI',
      pdfCreator: 'Generador de Fichas de Matemáticas Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Inicio',
      breadcrumbTools: 'Herramientas',
      breadcrumbCurrent: 'Generador de Fichas de Matemáticas',
      h1: 'Generador de Fichas de Matemáticas',
      subtitle:
        'Crea fichas personalizadas de suma, resta, multiplicación, división y operaciones combinadas con hoja de soluciones. PDF gratis a 300 DPI en A4 o Carta.',
      resetDefaults: 'Restablecer',
      tabWorksheet: 'Ficha',
      tabAnswerKey: 'Soluciones',
      problemsUnit: 'ejercicios',
      previewAriaWorksheet: 'Vista previa de la ficha de matemáticas',
      previewAriaAnswerKey: 'Vista previa de las soluciones de matemáticas',
      settingsHeading: 'Ajustes de la ficha',
      worksheetLanguageLabel: 'Idioma de la ficha',
      worksheetTitleLabel: 'Título de la ficha',
      worksheetTitlePlaceholder: 'Ficha de Práctica de Matemáticas',
      showNameDateScorePrefix: 'Añadir líneas de Nombre, Fecha y Puntuación',
      operationsLabel: 'Operaciones matemáticas',
      operationsHint: 'Elige una o varias',
      operations: {
        add: 'Suma',
        sub: 'Resta',
        mul: 'Multiplicación',
        div: 'División',
      },
      mixedLabel: 'Combinadas (+ − × ÷ las cuatro)',
      gradeRangeLabel: 'Nivel escolar y rango numérico',
      numbersPrefix: 'Números',
      gradePresets: {
        kindergarten: 'Infantil',
        'grade-1': '1.º Primaria',
        'grade-2': '2.º Primaria',
        'grade-3': '3.º+ Primaria',
      },
      minNumberLabel: 'Número mínimo',
      maxNumberLabel: 'Número máximo',
      kidFriendlyRulesLabel: 'Reglas adaptadas para niños',
      ruleSubTitle: 'Resta:',
      ruleSubDesc: 'Sin resultados negativos (primer número ≥ segundo)',
      ruleDivTitle: 'División:',
      ruleDivDesc: 'Solo divisiones exactas (sin resto)',
      problemCountLabel: 'Cantidad de ejercicios',
      problemLayoutLabel: 'Diseño de los ejercicios',
      layoutVertical: 'Vertical',
      layoutHorizontal: 'Horizontal',
      generateNewProblems: 'Generar nuevos ejercicios',
      paperFormatLabel: 'Formato de papel',
      includeAnswerKeyLabel: 'Incluir soluciones en la página 2 del PDF',
      downloadPdfLabel: 'Descargar PDF gratis',
      buildingPdfLabel: 'Creando PDF 300 DPI...',
      downloadPngLabel: 'Descargar imagen (PNG)',
      savingPngLabel: 'Guardando PNG 300 DPI...',
      printLabel: 'Imprimir ficha',
      preparingPrintLabel: 'Preparando impresión...',
      mobileNew: 'Nuevo',
      mobileDownloadPdf: 'Descargar PDF',
      mobileBuildingPdf: 'Creando PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Generar nuevos ejercicios de matemáticas',
      mobileAriaPng: 'Descargar imagen PNG',
      mobileRegionAria: 'Acciones de exportación de matemáticas',
      studioAria: 'Estudio generador de fichas de matemáticas',
      guideHeading: 'Cómo usar este generador de fichas de matemáticas',
      guideParagraphs: [
        'Crear ejercicios de cálculo listos para clase o casa lleva solo unos segundos. Elige una o varias operaciones — Suma (+), Resta (−), Multiplicación (×), División (÷) o Combinadas — y selecciona un nivel orientativo desde Infantil (1–10) hasta 3.º+ de Primaria (1–100), o indica tu propio rango mínimo y máximo.',
        'Mantén activadas las reglas adaptadas para niños para evitar resultados negativos en las restas y obtener divisiones exactas sin resto. Elige entre 12 y 30 ejercicios en formato Vertical (en columna) u Horizontal con casillas de respuesta, y pulsa Generar nuevos ejercicios para crear una hoja única.',
        'Selecciona formato A4 o Carta, deja marcada la opción de incluir soluciones en la página 2 del PDF para corregir al instante e imprime al 100 % (tamaño real) con resolución nítida de 300 DPI.',
      ],
      faqHeading: 'Preguntas frecuentes',
    },
    seo: {
      title: 'Generador de Fichas de Matemáticas Gratis (con Soluciones) | Clorzilla',
      description:
        'Crea fichas imprimibles gratis de sumas, restas, multiplicaciones y divisiones para infantil y primaria con hoja de soluciones en PDF a 300 DPI en A4.',
      appName: 'Generador de Fichas de Matemáticas Clorzilla',
      imageAlt: 'Generador de Fichas de Matemáticas Imprimibles Gratis Clorzilla con Soluciones',
      faqs: [
        {
          question: '¿El generador de fichas de matemáticas incluye hoja de soluciones?',
          answer:
            'Sí. Cambia a la pestaña «Soluciones» sobre la vista previa para comprobar cada resultado al instante, y deja marcada la casilla «Incluir soluciones en la página 2 del PDF» para descargar ambas páginas juntas.',
        },
        {
          question: '¿Cómo funcionan las reglas adaptadas para restas y divisiones?',
          answer:
            'Ambas reglas vienen activadas por defecto: «Sin resultados negativos» garantiza que el minuendo siempre sea mayor o igual que el sustraendo, y «Solo divisiones exactas» evita restos decimales.',
        },
        {
          question: '¿Puedo mezclar varias operaciones y personalizar el rango numérico?',
          answer:
            'Sí. Puedes combinar Suma (+), Resta (−), Multiplicación (×) y División (÷) como prefieras o elegir «Combinadas», además de definir números mínimos y máximos personalizados hasta 999.',
        },
        {
          question: '¿Son gratuitas estas fichas para colegios y familias?',
          answer:
            'Sí. Todas las fichas de matemáticas de Clorzilla son 100 % gratuitas en A4 o Carta a 300 DPI para aulas, clases particulares y práctica en casa, sin registro.',
        },
      ],
    },
  },

  fr: {
    locale: 'fr',
    nativeName: 'Français',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Fiche d’Exercices de Maths',
      nameLabel: 'Nom :',
      dateLabel: 'Date :',
      scoreLabel: 'Note :',
      answerKeyBadge: 'Corrigé',
      worksheetSubtitle: 'Résous chaque calcul avec soin et écris ta réponse proprement.',
      answerKeySubtitle: 'Corrigé — Vérifie chaque calcul ci-dessous.',
      footerSubtitle: 'Fiche de maths à imprimer gratuite',
      pdfSubject: 'Fiche d’exercices de mathématiques 300 DPI gratuite',
      pdfCreator: 'Générateur de Fiches de Maths Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Accueil',
      breadcrumbTools: 'Outils',
      breadcrumbCurrent: 'Générateur de Fiches de Maths',
      h1: 'Générateur de Fiches de Maths',
      subtitle:
        'Créez des fiches d’addition, soustraction, multiplication, division et calcul mixte avec corrigé automatique. PDF gratuits 300 DPI en A4 ou US Letter.',
      resetDefaults: 'Réinitialiser',
      tabWorksheet: 'Fiche',
      tabAnswerKey: 'Corrigé',
      problemsUnit: 'calculs',
      previewAriaWorksheet: 'Aperçu de la fiche d’exercices de mathématiques',
      previewAriaAnswerKey: 'Aperçu du corrigé de la fiche de mathématiques',
      settingsHeading: 'Paramètres de la fiche',
      worksheetLanguageLabel: 'Langue de la fiche',
      worksheetTitleLabel: 'Titre de la fiche',
      worksheetTitlePlaceholder: 'Fiche d’Exercices de Maths',
      showNameDateScorePrefix: 'Ajouter les lignes Nom, Date et Note',
      operationsLabel: 'Opérations mathématiques',
      operationsHint: 'Sélectionnez-en une ou plusieurs',
      operations: {
        add: 'Addition',
        sub: 'Soustraction',
        mul: 'Multiplication',
        div: 'Division',
      },
      mixedLabel: 'Mixte (+ − × ÷ les quatre)',
      gradeRangeLabel: 'Niveau scolaire et plage de nombres',
      numbersPrefix: 'Nombres',
      gradePresets: {
        kindergarten: 'Maternelle',
        'grade-1': 'CP',
        'grade-2': 'CE1',
        'grade-3': 'CE2+',
      },
      minNumberLabel: 'Nombre min',
      maxNumberLabel: 'Nombre max',
      kidFriendlyRulesLabel: 'Règles adaptées aux enfants',
      ruleSubTitle: 'Soustraction :',
      ruleSubDesc: 'Aucun résultat négatif (haut ≥ bas)',
      ruleDivTitle: 'Division :',
      ruleDivDesc: 'Quotients entiers uniquement (sans reste)',
      problemCountLabel: 'Nombre de calculs',
      problemLayoutLabel: 'Disposition des calculs',
      layoutVertical: 'Posés (vertical)',
      layoutHorizontal: 'En ligne',
      generateNewProblems: 'Générer de nouveaux calculs',
      paperFormatLabel: 'Format de papier',
      includeAnswerKeyLabel: 'Inclure le corrigé en page 2 du PDF',
      downloadPdfLabel: 'Télécharger le PDF gratuit',
      buildingPdfLabel: 'Création du PDF 300 DPI...',
      downloadPngLabel: 'Télécharger l’image (PNG)',
      savingPngLabel: 'Enregistrement PNG 300 DPI...',
      printLabel: 'Imprimer la fiche',
      preparingPrintLabel: 'Préparation...',
      mobileNew: 'Nouv.',
      mobileDownloadPdf: 'Obtenir PDF',
      mobileBuildingPdf: 'PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Générer de nouveaux calculs',
      mobileAriaPng: 'Télécharger l’image PNG',
      mobileRegionAria: 'Actions d’exportation de la fiche de maths',
      studioAria: 'Studio générateur de fiches de maths',
      guideHeading: 'Comment utiliser ce générateur de fiches de maths',
      guideParagraphs: [
        'Préparer une série d’exercices de calcul prêts pour la classe ne prend que quelques secondes. Sélectionnez une ou plusieurs opérations — Addition (+), Soustraction (−), Multiplication (×), Division (÷) ou Mixte — puis choisissez un niveau de la Maternelle (1–10) au CE2+ (1–100) ou saisissez vos propres bornes min et max.',
        'Laissez nos règles adaptées aux enfants activées afin d’éviter les résultats négatifs en soustraction et d’obtenir des divisions exactes sans reste. Choisissez entre 12 et 30 calculs en présentation posée (verticale) ou en ligne, et cliquez sur Générer de nouveaux calculs pour renouveler la feuille sans doublons.',
        'Choisissez le format A4 ou US Letter, gardez le corrigé en page 2 du PDF coché pour une correction rapide et imprimez à 100 % (taille réelle) en haute définition 300 DPI.',
      ],
      faqHeading: 'Questions fréquentes',
    },
    seo: {
      title: 'Générateur de Fiches de Maths Gratuit à Imprimer (avec Corrigé) | Clorzilla',
      description:
        'Créez gratuitement des fiches d’exercices d’addition, soustraction, multiplication et division de la maternelle au CE2+ avec corrigé PDF 300 DPI en A4.',
      appName: 'Générateur de Fiches de Maths Clorzilla',
      imageAlt: 'Générateur de Fiches de Maths à Imprimer Gratuit Clorzilla avec Corrigé',
      faqs: [
        {
          question: 'Le générateur de fiches de maths inclut-il un corrigé ?',
          answer:
            'Oui. Cliquez sur l’onglet « Corrigé » au-dessus de l’aperçu pour voir toutes les réponses instantanément, et laissez cochée l’option « Inclure le corrigé en page 2 du PDF ».',
        },
        {
          question: 'Comment fonctionnent les règles enfant pour la soustraction et la division ?',
          answer:
            'Activées par défaut, elles empêchent les résultats négatifs lors des soustractions et génèrent uniquement des divisions exactes sans reste pour le primaire.',
        },
        {
          question: 'Puis-je mélanger plusieurs opérations et choisir la plage de nombres ?',
          answer:
            'Oui. Combinez librement Addition, Soustraction, Multiplication et Division (ou cliquez sur Mixte) et réglez vos nombres min et max jusqu’à 999.',
        },
        {
          question: 'Ces fiches de calcul sont-elles gratuites pour les enseignants et parents ?',
          answer:
            'Oui. Toutes les fiches créées sur Clorzilla sont 100 % gratuites en A4 ou US Letter à 300 DPI pour la classe, le soutien scolaire et la maison, sans inscription.',
        },
      ],
    },
  },

  de: {
    locale: 'de',
    nativeName: 'Deutsch',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Mathe-Übungsblatt',
      nameLabel: 'Name:',
      dateLabel: 'Datum:',
      scoreLabel: 'Punkte:',
      answerKeyBadge: 'Lösung',
      worksheetSubtitle: 'Löse jede Aufgabe sorgfältig und schreibe dein Ergebnis sauber auf.',
      answerKeySubtitle: 'Lösungsblatt — Vergleiche hier alle Ergebnisse.',
      footerSubtitle: 'Kostenloses Mathe-Arbeitsblatt',
      pdfSubject: 'Kostenloses druckbares 300-DPI-Mathe-Übungsblatt',
      pdfCreator: 'Clorzilla Mathe-Arbeitsblatt-Generator',
    },
    ui: {
      breadcrumbHome: 'Startseite',
      breadcrumbTools: 'Werkzeuge',
      breadcrumbCurrent: 'Mathe-Arbeitsblatt-Generator',
      h1: 'Mathe-Arbeitsblatt-Generator',
      subtitle:
        'Erstelle individuelle Rechenblätter für Addition, Subtraktion, Multiplikation, Division und gemischte Aufgaben inklusive Lösung. Kostenlose 300-DPI-PDFs in A4 oder US Letter.',
      resetDefaults: 'Zurücksetzen',
      tabWorksheet: 'Arbeitsblatt',
      tabAnswerKey: 'Lösung',
      problemsUnit: 'Aufgaben',
      previewAriaWorksheet: 'Vorschau des Mathe-Arbeitsblatts',
      previewAriaAnswerKey: 'Vorschau des Mathe-Lösungsblatts',
      settingsHeading: 'Arbeitsblatt-Einstellungen',
      worksheetLanguageLabel: 'Sprache des Arbeitsblatts',
      worksheetTitleLabel: 'Titel des Arbeitsblatts',
      worksheetTitlePlaceholder: 'Mathe-Übungsblatt',
      showNameDateScorePrefix: 'Name-, Datum- & Punkte-Zeilen hinzufügen',
      operationsLabel: 'Rechenarten',
      operationsHint: 'Eine oder mehrere wählen',
      operations: {
        add: 'Addition',
        sub: 'Subtraktion',
        mul: 'Multiplikation',
        div: 'Division',
      },
      mixedLabel: 'Gemischt (+ − × ÷ alle vier)',
      gradeRangeLabel: 'Klassenstufe & Zahlenraum',
      numbersPrefix: 'Zahlen',
      gradePresets: {
        kindergarten: 'Vorschule',
        'grade-1': '1. Klasse',
        'grade-2': '2. Klasse',
        'grade-3': '3.+ Klasse',
      },
      minNumberLabel: 'Min. Zahl',
      maxNumberLabel: 'Max. Zahl',
      kidFriendlyRulesLabel: 'Kinderfreundliche Regeln',
      ruleSubTitle: 'Subtraktion:',
      ruleSubDesc: 'Keine negativen Ergebnisse (oben ≥ unten)',
      ruleDivTitle: 'Division:',
      ruleDivDesc: 'Nur glatte ganze Zahlen (ohne Rest)',
      problemCountLabel: 'Anzahl der Aufgaben',
      problemLayoutLabel: 'Darstellung',
      layoutVertical: 'Untereinander',
      layoutHorizontal: 'Nebeneinander',
      generateNewProblems: 'Neue Aufgaben erzeugen',
      paperFormatLabel: 'Papierformat',
      includeAnswerKeyLabel: 'Lösung als Seite 2 im PDF einschließen',
      downloadPdfLabel: 'Kostenloses PDF laden',
      buildingPdfLabel: 'Erstelle 300-DPI-PDF...',
      downloadPngLabel: 'Seitenbild laden (PNG)',
      savingPngLabel: 'Speichere 300-DPI-PNG...',
      printLabel: 'Arbeitsblatt drucken',
      preparingPrintLabel: 'Druck wird vorbereitet...',
      mobileNew: 'Neu',
      mobileDownloadPdf: 'PDF laden',
      mobileBuildingPdf: 'PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Neue Mathe-Aufgaben erzeugen',
      mobileAriaPng: 'PNG-Bild herunterladen',
      mobileRegionAria: 'Exportaktionen für Mathe-Arbeitsblatt',
      studioAria: 'Mathe-Arbeitsblatt-Generator Studio',
      guideHeading: 'So nutzt du den kostenlosen Mathe-Arbeitsblatt-Generator',
      guideParagraphs: [
        'Druckfertige Rechenblätter für Schule und Zuhause entstehen in Sekunden. Wähle eine oder mehrere Rechenarten — Addition (+), Subtraktion (−), Multiplikation (×), Division (÷) oder Gemischt — und eine Klassenstufe von Vorschule (1–10) bis 3.+ Klasse (1–100) oder einen eigenen Zahlenraum.',
        'Lasse die kinderfreundlichen Regeln aktiviert, damit Subtraktionen niemals negative Ergebnisse liefern und Divisionen stets ohne Rest aufgehen. Wähle 12 bis 30 Aufgaben untereinander oder nebeneinander und klicke auf Neue Aufgaben erzeugen für ein frisches Übungsblatt ohne Dopplungen.',
        'Wähle A4 oder US Letter, behalte das Lösungsblatt als Seite 2 im PDF aktiviert und drucke bei 100 % Originalgröße gestochen scharf in 300 DPI.',
      ],
      faqHeading: 'Häufig gestellte Fragen',
    },
    seo: {
      title: 'Kostenloser Mathe-Arbeitsblatt-Generator (mit Lösung) | Clorzilla',
      description:
        'Erstelle kostenlose Mathe-Arbeitsblätter für Addition, Subtraktion, Multiplikation und Division von der Vorschule bis zur 3.+ Klasse mit 300-DPI-PDF-Lösung in A4.',
      appName: 'Clorzilla Mathe-Arbeitsblatt-Generator',
      imageAlt: 'Clorzilla Kostenloser Mathe-Arbeitsblatt-Generator mit Lösung',
      faqs: [
        {
          question: 'Enthält der Mathe-Arbeitsblatt-Generator ein Lösungsblatt?',
          answer:
            'Ja. Im Tab „Lösung“ über der Vorschau siehst du alle Ergebnisse sofort, und mit „Lösung als Seite 2 im PDF einschließen“ sind Aufgabenblatt und Lösung gemeinsam im 300-DPI-PDF enthalten.',
        },
        {
          question: 'Wie funktionieren die kinderfreundlichen Regeln für Subtraktion und Division?',
          answer:
            'Beide Regeln sind standardmäßig aktiv: Subtraktionen ergeben nie negative Zahlen und Divisionen erzeugen ausschließlich glatte Aufgaben ohne Rest.',
        },
        {
          question: 'Kann ich Rechenarten mischen und eigene Zahlenräume festlegen?',
          answer:
            'Ja. Kombiniere Addition, Subtraktion, Multiplikation und Division frei oder wähle „Gemischt“ und stelle eigene Min- und Max-Werte bis 999 ein.',
        },
        {
          question: 'Sind die Mathe-Übungsblätter für Unterricht und Zuhause kostenlos?',
          answer:
            'Ja. Alle Arbeitsblätter auf Clorzilla sind komplett kostenlos in A4 oder US Letter mit 300 DPI nutzbar — ohne Anmeldung.',
        },
      ],
    },
  },

  pt: {
    locale: 'pt',
    nativeName: 'Português',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Atividade de Matemática',
      nameLabel: 'Nome:',
      dateLabel: 'Data:',
      scoreLabel: 'Pontuação:',
      answerKeyBadge: 'Gabarito',
      worksheetSubtitle: 'Resolva cada conta com atenção e escreva sua resposta com capricho.',
      answerKeySubtitle: 'Gabarito — Confira cada exercício resolvido abaixo.',
      footerSubtitle: 'Atividade de matemática grátis para imprimir',
      pdfSubject: 'Atividade de matemática imprimível grátis em 300 DPI',
      pdfCreator: 'Gerador de Atividades de Matemática Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Início',
      breadcrumbTools: 'Ferramentas',
      breadcrumbCurrent: 'Gerador de Atividades de Matemática',
      h1: 'Gerador de Atividades de Matemática',
      subtitle:
        'Crie folhas personalizadas de adição, subtração, multiplicação, divisão e contas mistas com gabarito. PDF grátis em 300 DPI no formato A4 ou Carta.',
      resetDefaults: 'Restaurar padrão',
      tabWorksheet: 'Atividade',
      tabAnswerKey: 'Gabarito',
      problemsUnit: 'questões',
      previewAriaWorksheet: 'Pré-visualização da atividade de matemática',
      previewAriaAnswerKey: 'Pré-visualização do gabarito de matemática',
      settingsHeading: 'Configurações da atividade',
      worksheetLanguageLabel: 'Idioma da atividade',
      worksheetTitleLabel: 'Título da atividade',
      worksheetTitlePlaceholder: 'Atividade de Matemática',
      showNameDateScorePrefix: 'Adicionar linhas de Nome, Data e Pontuação',
      operationsLabel: 'Operações matemáticas',
      operationsHint: 'Selecione uma ou mais',
      operations: {
        add: 'Adição',
        sub: 'Subtração',
        mul: 'Multiplicação',
        div: 'Divisão',
      },
      mixedLabel: 'Mistas (+ − × ÷ todas)',
      gradeRangeLabel: 'Nível escolar e intervalo numérico',
      numbersPrefix: 'Números',
      gradePresets: {
        kindergarten: 'Pré-escola',
        'grade-1': '1º Ano',
        'grade-2': '2º Ano',
        'grade-3': '3º Ano+',
      },
      minNumberLabel: 'Número mín.',
      maxNumberLabel: 'Número máx.',
      kidFriendlyRulesLabel: 'Regras ideais para crianças',
      ruleSubTitle: 'Subtração:',
      ruleSubDesc: 'Sem resultados negativos (cima ≥ baixo)',
      ruleDivTitle: 'Divisão:',
      ruleDivDesc: 'Apenas resultados inteiros (sem resto)',
      problemCountLabel: 'Quantidade de contas',
      problemLayoutLabel: 'Formato das contas',
      layoutVertical: 'Vertical',
      layoutHorizontal: 'Horizontal',
      generateNewProblems: 'Gerar novas contas',
      paperFormatLabel: 'Formato do papel',
      includeAnswerKeyLabel: 'Incluir gabarito na página 2 do PDF',
      downloadPdfLabel: 'Baixar PDF grátis',
      buildingPdfLabel: 'Gerando PDF 300 DPI...',
      downloadPngLabel: 'Baixar imagem (PNG)',
      savingPngLabel: 'Salvando PNG 300 DPI...',
      printLabel: 'Imprimir atividade',
      preparingPrintLabel: 'Preparando impressão...',
      mobileNew: 'Novo',
      mobileDownloadPdf: 'Baixar PDF',
      mobileBuildingPdf: 'Gerando PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Gerar novas contas de matemática',
      mobileAriaPng: 'Baixar imagem PNG',
      mobileRegionAria: 'Ações de exportação de matemática',
      studioAria: 'Estúdio gerador de atividades de matemática',
      guideHeading: 'Como usar este gerador de atividades de matemática',
      guideParagraphs: [
        'Criar folhas de contas prontas para a sala de aula ou reforço em casa leva segundos. Selecione Adição (+), Subtração (−), Multiplicação (×), Divisão (÷) ou Mistas e escolha um nível da Pré-escola (1–10) ao 3º Ano+ (1–100), ou defina seus próprios números mínimo e máximo.',
        'Mantenha ativas as regras infantis para evitar resultados negativos na subtração e gerar apenas divisões exatas sem resto. Escolha de 12 a 30 questões em layout Vertical ou Horizontal e clique em Gerar novas contas para criar uma nova folha sem repetições.',
        'Escolha A4 ou Carta, deixe o gabarito ativado como página 2 no PDF para correção rápida e imprima em tamanho real (100%) com nitidez de 300 DPI.',
      ],
      faqHeading: 'Perguntas frequentes',
    },
    seo: {
      title: 'Gerador de Atividades de Matemática Grátis (com Gabarito) | Clorzilla',
      description:
        'Crie atividades imprimíveis grátis de adição, subtração, multiplicação e divisão da pré-escola ao 3º ano+ com gabarito em PDF 300 DPI no formato A4.',
      appName: 'Gerador de Atividades de Matemática Clorzilla',
      imageAlt: 'Gerador de Atividades de Matemática Grátis Clorzilla com Gabarito',
      faqs: [
        {
          question: 'O gerador de atividades de matemática inclui gabarito?',
          answer:
            'Sim. Clique na aba “Gabarito” acima da pré-visualização para conferir cada resposta e mantenha marcada a opção “Incluir gabarito na página 2 do PDF”.',
        },
        {
          question: 'Como funcionam as regras infantis de subtração e divisão?',
          answer:
            'Ativadas por padrão, elas garantem que nenhuma subtração tenha resultado negativo e que todas as divisões sejam exatas, sem resto.',
        },
        {
          question: 'Posso misturar operações e definir meu próprio intervalo numérico?',
          answer:
            'Sim. Combine Adição, Subtração, Multiplicação e Divisão ou toque em “Mistas”, e ajuste os números mínimo e máximo até 999.',
        },
        {
          question: 'As atividades de matemática são gratuitas para escolas e famílias?',
          answer:
            'Sim. Todas as folhas são 100% gratuitas para baixar e imprimir em A4 ou Carta a 300 DPI, sem cadastro.',
        },
      ],
    },
  },

  it: {
    locale: 'it',
    nativeName: 'Italiano',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Scheda di Esercizi di Matematica',
      nameLabel: 'Nome:',
      dateLabel: 'Data:',
      scoreLabel: 'Punteggio:',
      answerKeyBadge: 'Soluzioni',
      worksheetSubtitle: 'Risolvi ogni operazione con attenzione e scrivi il risultato in modo ordinato.',
      answerKeySubtitle: 'Soluzioni — Verifica qui ogni esercizio svolto.',
      footerSubtitle: 'Scheda di matematica stampabile gratis',
      pdfSubject: 'Scheda di esercizi di matematica stampabile gratuita a 300 DPI',
      pdfCreator: 'Generatore di Schede di Matematica Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Home',
      breadcrumbTools: 'Strumenti',
      breadcrumbCurrent: 'Generatore di Schede di Matematica',
      h1: 'Generatore di Schede di Matematica',
      subtitle:
        'Crea schede personalizzate di addizioni, sottrazioni, moltiplicazioni, divisioni ed esercizi misti con soluzioni. PDF gratis a 300 DPI in A4 o US Letter.',
      resetDefaults: 'Ripristina',
      tabWorksheet: 'Scheda',
      tabAnswerKey: 'Soluzioni',
      problemsUnit: 'esercizi',
      previewAriaWorksheet: 'Anteprima della scheda di matematica',
      previewAriaAnswerKey: 'Anteprima delle soluzioni di matematica',
      settingsHeading: 'Impostazioni scheda',
      worksheetLanguageLabel: 'Lingua della scheda',
      worksheetTitleLabel: 'Titolo della scheda',
      worksheetTitlePlaceholder: 'Scheda di Esercizi di Matematica',
      showNameDateScorePrefix: 'Aggiungi righe Nome, Data e Punteggio',
      operationsLabel: 'Operazioni matematiche',
      operationsHint: 'Scegline una o più',
      operations: {
        add: 'Addizione',
        sub: 'Sottrazione',
        mul: 'Moltiplicazione',
        div: 'Divisione',
      },
      mixedLabel: 'Miste (+ − × ÷ tutte e quattro)',
      gradeRangeLabel: 'Classe e intervallo numerico',
      numbersPrefix: 'Numeri',
      gradePresets: {
        kindergarten: 'Infanzia',
        'grade-1': '1ª Elementare',
        'grade-2': '2ª Elementare',
        'grade-3': '3ª+ Elementare',
      },
      minNumberLabel: 'Numero min',
      maxNumberLabel: 'Numero max',
      kidFriendlyRulesLabel: 'Regole adatte ai bambini',
      ruleSubTitle: 'Sottrazione:',
      ruleSubDesc: 'Nessun risultato negativo (sopra ≥ sotto)',
      ruleDivTitle: 'Divisione:',
      ruleDivDesc: 'Solo numeri interi (senza resto)',
      problemCountLabel: 'Numero di esercizi',
      problemLayoutLabel: 'Disposizione',
      layoutVertical: 'In colonna',
      layoutHorizontal: 'In riga',
      generateNewProblems: 'Genera nuovi esercizi',
      paperFormatLabel: 'Formato carta',
      includeAnswerKeyLabel: 'Includi soluzioni a pagina 2 del PDF',
      downloadPdfLabel: 'Scarica PDF gratis',
      buildingPdfLabel: 'Creazione PDF 300 DPI...',
      downloadPngLabel: 'Scarica immagine (PNG)',
      savingPngLabel: 'Salvataggio PNG 300 DPI...',
      printLabel: 'Stampa scheda',
      preparingPrintLabel: 'Preparazione stampa...',
      mobileNew: 'Nuovo',
      mobileDownloadPdf: 'Scarica PDF',
      mobileBuildingPdf: 'Creo PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Genera nuovi esercizi di matematica',
      mobileAriaPng: 'Scarica immagine PNG',
      mobileRegionAria: 'Azioni di esportazione matematica',
      studioAria: 'Studio generatore di schede di matematica',
      guideHeading: 'Come usare il generatore di schede di matematica',
      guideParagraphs: [
        'Preparare esercizi di calcolo pronti per la classe o per casa richiede pochi secondi. Seleziona Addizione (+), Sottrazione (−), Moltiplicazione (×), Divisione (÷) o Miste, poi scegli una classe dall’Infanzia (1–10) alla 3ª+ Elementare (1–100) oppure inserisci i tuoi limiti minimi e massimi.',
        'Tieni attive le regole adatte ai bambini per evitare risultati negativi nelle sottrazioni e avere solo divisioni esatte senza resto. Scegli da 12 a 30 esercizi in colonna o in riga e clicca su Genera nuovi esercizi per una scheda sempre nuova.',
        'Imposta A4 o US Letter, lascia selezionate le soluzioni a pagina 2 del PDF per una correzione veloce e stampa al 100% a 300 DPI.',
      ],
      faqHeading: 'Domande frequenti',
    },
    seo: {
      title: 'Generatore di Schede di Matematica Gratis (con Soluzioni) | Clorzilla',
      description:
        'Crea schede stampabili gratis di addizioni, sottrazioni, moltiplicazioni e divisioni per infanzia e primaria con foglio soluzioni in PDF 300 DPI in A4.',
      appName: 'Generatore di Schede di Matematica Clorzilla',
      imageAlt: 'Generatore di Schede di Matematica Stampabili Gratis Clorzilla con Soluzioni',
      faqs: [
        {
          question: 'Il generatore di schede di matematica include le soluzioni?',
          answer:
            'Sì. Apri la scheda «Soluzioni» sopra l’anteprima per verificare tutti i risultati e mantieni selezionata l’opzione «Includi soluzioni a pagina 2 del PDF».',
        },
        {
          question: 'Come funzionano le regole per bambini per sottrazione e divisione?',
          answer:
            'Attive di default, impediscono risultati negativi nelle sottrazioni e generano solo divisioni esatte senza resto.',
        },
        {
          question: 'Posso combinare più operazioni e personalizzare i numeri?',
          answer:
            'Sì. Seleziona qualsiasi combinazione di operazioni (o scegli «Miste») e imposta numeri minimi e massimi fino a 999.',
        },
        {
          question: 'Le schede di matematica sono gratuite per scuola e famiglia?',
          answer:
            'Sì. Ogni scheda su Clorzilla è completamente gratuita in formato A4 o US Letter a 300 DPI, senza registrazione.',
        },
      ],
    },
  },

  nl: {
    locale: 'nl',
    nativeName: 'Nederlands',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Rekenwerkblad',
      nameLabel: 'Naam:',
      dateLabel: 'Datum:',
      scoreLabel: 'Score:',
      answerKeyBadge: 'Antwoorden',
      worksheetSubtitle: 'Reken elke som rustig uit en schrijf je antwoord netjes op.',
      answerKeySubtitle: 'Antwoordenblad — Controleer hier alle antwoorden.',
      footerSubtitle: 'Gratis printbaar rekenwerkblad',
      pdfSubject: 'Gratis printbaar 300 DPI rekenwerkblad',
      pdfCreator: 'Clorzilla Rekenwerkblad Generator',
    },
    ui: {
      breadcrumbHome: 'Home',
      breadcrumbTools: 'Tools',
      breadcrumbCurrent: 'Rekenwerkblad Generator',
      h1: 'Rekenwerkblad Generator',
      subtitle:
        'Maak eigen werkbladen voor optellen, aftrekken, vermenigvuldigen, delen en gemengde sommen met antwoordenblad. Gratis 300 DPI PDF in A4 of US Letter.',
      resetDefaults: 'Herstellen',
      tabWorksheet: 'Werkblad',
      tabAnswerKey: 'Antwoorden',
      problemsUnit: 'sommen',
      previewAriaWorksheet: 'Voorbeeld van het printbare rekenwerkblad',
      previewAriaAnswerKey: 'Voorbeeld van het reken-antwoordenblad',
      settingsHeading: 'Werkbladinstellingen',
      worksheetLanguageLabel: 'Taal van het werkblad',
      worksheetTitleLabel: 'Titel van het werkblad',
      worksheetTitlePlaceholder: 'Rekenwerkblad',
      showNameDateScorePrefix: 'Naam-, datum- & scoreregels toevoegen',
      operationsLabel: 'Rekenbewerkingen',
      operationsHint: 'Kies één of meer',
      operations: {
        add: 'Optellen',
        sub: 'Aftrekken',
        mul: 'Vermenigvuldigen',
        div: 'Delen',
      },
      mixedLabel: 'Gemengd (+ − × ÷ alle vier)',
      gradeRangeLabel: 'Groep & getallenbereik',
      numbersPrefix: 'Getallen',
      gradePresets: {
        kindergarten: 'Groep 2/3',
        'grade-1': 'Groep 3/4',
        'grade-2': 'Groep 4/5',
        'grade-3': 'Groep 5+',
      },
      minNumberLabel: 'Min. getal',
      maxNumberLabel: 'Max. getal',
      kidFriendlyRulesLabel: 'Kindvriendelijke regels',
      ruleSubTitle: 'Aftrekken:',
      ruleSubDesc: 'Geen negatieve antwoorden (boven ≥ onder)',
      ruleDivTitle: 'Delen:',
      ruleDivDesc: 'Alleen hele getallen (zonder rest)',
      problemCountLabel: 'Aantal sommen',
      problemLayoutLabel: 'Indeling',
      layoutVertical: 'Onder elkaar',
      layoutHorizontal: 'Naast elkaar',
      generateNewProblems: 'Nieuwe sommen maken',
      paperFormatLabel: 'Papierformaat',
      includeAnswerKeyLabel: 'Antwoordenblad als pagina 2 in PDF opnemen',
      downloadPdfLabel: 'Download gratis PDF',
      buildingPdfLabel: '300 DPI PDF maken...',
      downloadPngLabel: 'Download afbeelding (PNG)',
      savingPngLabel: '300 DPI PNG opslaan...',
      printLabel: 'Werkblad printen',
      preparingPrintLabel: 'Print voorbereiden...',
      mobileNew: 'Nieuw',
      mobileDownloadPdf: 'Download PDF',
      mobileBuildingPdf: 'PDF maken...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Nieuwe rekensommen maken',
      mobileAriaPng: 'PNG-afbeelding downloaden',
      mobileRegionAria: 'Rekenwerkblad exportacties',
      studioAria: 'Rekenwerkblad generator studio',
      guideHeading: 'Zo gebruik je deze gratis rekenwerkblad generator',
      guideParagraphs: [
        'Binnen enkele seconden maak je een printklaar rekenblad voor school of thuis. Kies één of meer bewerkingen — Optellen (+), Aftrekken (−), Vermenigvuldigen (×), Delen (÷) of Gemengd — en selecteer een groepsniveau of vul je eigen min- en max-getallen in.',
        'Laat de kindvriendelijke regels aan staan zodat aftreksommen nooit negatief worden en deelsommen altijd netjes uitkomen zonder rest. Kies 12 tot 30 sommen onder elkaar of naast elkaar en klik op Nieuwe sommen maken voor een frisse set zonder dubbele opgaven.',
        'Selecteer A4 of US Letter, houd het antwoordenblad op pagina 2 van de PDF aangevinkt om snel na te kijken en print op 100% ware grootte in scherpe 300 DPI.',
      ],
      faqHeading: 'Veelgestelde vragen',
    },
    seo: {
      title: 'Gratis Rekenwerkblad Generator (met Antwoordenblad) | Clorzilla',
      description:
        'Maak gratis printbare rekenwerkbladen voor optellen, aftrekken, vermenigvuldigen en delen voor de basisschool met direct 300 DPI PDF antwoordenblad op A4.',
      appName: 'Clorzilla Rekenwerkblad Generator',
      imageAlt: 'Clorzilla Gratis Rekenwerkblad Generator met Antwoordenblad',
      faqs: [
        {
          question: 'Bevat de rekenwerkblad generator een antwoordenblad?',
          answer:
            'Ja. Klik boven het voorbeeld op “Antwoorden” om direct alle uitkomsten te zien en laat “Antwoordenblad als pagina 2 in PDF opnemen” aangevinkt.',
        },
        {
          question: 'Hoe werken de kindvriendelijke regels voor aftrekken en delen?',
          answer:
            'Beide regels staan standaard aan: aftreksommen geven nooit een negatief getal en deelsommen hebben altijd hele uitkomsten zonder rest.',
        },
        {
          question: 'Kan ik meerdere bewerkingen combineren en het getallenbereik aanpassen?',
          answer:
            'Ja. Combineer Optellen, Aftrekken, Vermenigvuldigen en Delen naar wens (of kies Gemengd) en stel eigen min- en max-getallen in tot 999.',
        },
        {
          question: 'Zijn deze rekenbladen gratis voor leerkrachten en ouders?',
          answer:
            'Ja. Elk rekenwerkblad op Clorzilla is gratis te downloaden en printen op A4 of US Letter in 300 DPI, zonder account.',
        },
      ],
    },
  },

  pl: {
    locale: 'pl',
    nativeName: 'Polski',
    defaultPaperSize: 'a4',
    printed: {
      defaultTitle: 'Karta Pracy z Matematyki',
      nameLabel: 'Imię:',
      dateLabel: 'Data:',
      scoreLabel: 'Wynik:',
      answerKeyBadge: 'Klucz odpowiedzi',
      worksheetSubtitle: 'Rozwiąż uważnie każde działanie i zapisz wynik czytelnie.',
      answerKeySubtitle: 'Klucz odpowiedzi — Sprawdź poniżej poprawność wszystkich zadań.',
      footerSubtitle: 'Darmowa karta pracy z matematyki',
      pdfSubject: 'Darmowa karta pracy z matematyki do druku 300 DPI',
      pdfCreator: 'Generator Kart Pracy z Matematyki Clorzilla',
    },
    ui: {
      breadcrumbHome: 'Strona główna',
      breadcrumbTools: 'Narzędzia',
      breadcrumbCurrent: 'Generator Kart z Matematyki',
      h1: 'Generator Kart Pracy z Matematyki',
      subtitle:
        'Twórz karty pracy z dodawania, odejmowania, mnożenia, dzielenia i zadań mieszanych wraz z kluczem odpowiedzi. Darmowe pliki PDF 300 DPI w formacie A4 lub US Letter.',
      resetDefaults: 'Resetuj',
      tabWorksheet: 'Karta pracy',
      tabAnswerKey: 'Odpowiedzi',
      problemsUnit: 'zadań',
      previewAriaWorksheet: 'Podgląd karty pracy z matematyki',
      previewAriaAnswerKey: 'Podgląd klucza odpowiedzi z matematyki',
      settingsHeading: 'Ustawienia karty pracy',
      worksheetLanguageLabel: 'Język karty pracy',
      worksheetTitleLabel: 'Tytuł karty pracy',
      worksheetTitlePlaceholder: 'Karta Pracy z Matematyki',
      showNameDateScorePrefix: 'Dodaj linie Imię, Data i Wynik',
      operationsLabel: 'Działania matematyczne',
      operationsHint: 'Wybierz jedno lub więcej',
      operations: {
        add: 'Dodawanie',
        sub: 'Odejmowanie',
        mul: 'Mnożenie',
        div: 'Dzielenie',
      },
      mixedLabel: 'Mieszane (+ − × ÷ wszystkie)',
      gradeRangeLabel: 'Poziom i zakres liczb',
      numbersPrefix: 'Liczby',
      gradePresets: {
        kindergarten: 'Zerówka',
        'grade-1': 'Klasa 1',
        'grade-2': 'Klasa 2',
        'grade-3': 'Klasa 3+',
      },
      minNumberLabel: 'Liczba min.',
      maxNumberLabel: 'Liczba maks.',
      kidFriendlyRulesLabel: 'Zasady przyjazne dzieciom',
      ruleSubTitle: 'Odejmowanie:',
      ruleSubDesc: 'Bez liczb ujemnych (górna ≥ dolna)',
      ruleDivTitle: 'Dzielenie:',
      ruleDivDesc: 'Tylko liczby całkowite (bez reszty)',
      problemCountLabel: 'Liczba zadań',
      problemLayoutLabel: 'Układ działań',
      layoutVertical: 'Pionowy',
      layoutHorizontal: 'Poziomy',
      generateNewProblems: 'Wygeneruj nowe zadania',
      paperFormatLabel: 'Format papieru',
      includeAnswerKeyLabel: 'Dołącz odpowiedzi jako 2. stronę PDF',
      downloadPdfLabel: 'Pobierz darmowy PDF',
      buildingPdfLabel: 'Tworzenie PDF 300 DPI...',
      downloadPngLabel: 'Pobierz obraz strony (PNG)',
      savingPngLabel: 'Zapisywanie PNG 300 DPI...',
      printLabel: 'Drukuj kartę pracy',
      preparingPrintLabel: 'Przygotowanie druku...',
      mobileNew: 'Nowy',
      mobileDownloadPdf: 'Pobierz PDF',
      mobileBuildingPdf: 'Tworzenie PDF...',
      mobilePng: 'PNG',
      mobileAriaNew: 'Wygeneruj nowe zadania matematyczne',
      mobileAriaPng: 'Pobierz obraz PNG',
      mobileRegionAria: 'Akcje eksportu karty z matematyki',
      studioAria: 'Studio generatora kart pracy z matematyki',
      guideHeading: 'Jak korzystać z generatora kart pracy z matematyki',
      guideParagraphs: [
        'Przygotowanie gotowych ćwiczeń rachunkowych zajmuje tylko kilka sekund. Wybierz jedno lub więcej działań — Dodawanie (+), Odejmowanie (−), Mnożenie (×), Dzielenie (÷) lub Mieszane — oraz poziom od Zerówki (1–10) do Klasy 3+ (1–100) albo wpisz własny zakres liczb.',
        'Zostaw włączone zasady przyjazne dzieciom, aby w odejmowaniu nie pojawiały się liczby ujemne, a dzielenie zawsze dawało wynik całkowity bez reszty. Wybierz od 12 do 30 zadań w układzie pionowym lub poziomym i kliknij Wygeneruj nowe zadania, aby utworzyć nowy zestaw bez powtórek.',
        'Wybierz format A4 lub US Letter, zostaw zaznaczoną opcję 2. strony z odpowiedziami w PDF i drukuj w skali 100% w jakości 300 DPI.',
      ],
      faqHeading: 'Najczęściej zadawane pytania',
    },
    seo: {
      title: 'Darmowy Generator Kart Pracy z Matematyki (z Odpowiedziami) | Clorzilla',
      description:
        'Twórz darmowe karty pracy do druku z dodawania, odejmowania, mnożenia i dzielenia dla zerówki i klas 1–3+ z kluczem odpowiedzi PDF 300 DPI w formacie A4.',
      appName: 'Generator Kart Pracy z Matematyki Clorzilla',
      imageAlt: 'Darmowy Generator Kart Pracy z Matematyki Clorzilla z Odpowiedziami',
      faqs: [
        {
          question: 'Czy generator kart pracy z matematyki zawiera klucz odpowiedzi?',
          answer:
            'Tak. Kliknij zakładkę „Odpowiedzi” nad podglądem, aby od razu sprawdzić wszystkie wyniki, i zostaw zaznaczoną opcję „Dołącz odpowiedzi jako 2. stronę PDF”.',
        },
        {
          question: 'Jak działają zasady przyjazne dzieciom dla odejmowania i dzielenia?',
          answer:
            'Obie zasady są domyślnie włączone: odejmowanie nigdy nie daje ujemnego wyniku, a dzielenie generuje wyłącznie działania bez reszty.',
        },
        {
          question: 'Czy mogę łączyć różne działania i ustawiać własny zakres liczb?',
          answer:
            'Tak. Możesz dowolnie łączyć Dodawanie, Odejmowanie, Mnożenie i Dzielenie (lub wybrać Mieszane) oraz ustawić własne liczby minimalne i maksymalne do 999.',
        },
        {
          question: 'Czy karty pracy z matematyki są darmowe dla szkół i rodziców?',
          answer:
            'Tak. Wszystkie karty pracy na Clorzilla można pobierać i drukować w formacie A4 lub US Letter w jakości 300 DPI całkowicie za darmo i bez rejestracji.',
        },
      ],
    },
  },
};

export function getMathLocalePack(locale: Locale): MathLocalePack {
  return MATH_LOCALES[locale] || MATH_LOCALES.en;
}

export function getMathToolPath(locale: Locale): string {
  return locale === 'en'
    ? '/tools/math-worksheet-generator'
    : `/${locale}/tools/math-worksheet-generator`;
}

export function isBuiltInMathTitle(title: string): boolean {
  const trimmed = title.trim();
  if (!trimmed) return true;
  return MATH_LANGUAGE_ORDER.some((loc) => MATH_LOCALES[loc].printed.defaultTitle === trimmed);
}
