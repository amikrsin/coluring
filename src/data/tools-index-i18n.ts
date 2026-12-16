import { Locale } from '../types';

export interface ToolsIndexLocalePack {
  locale: Locale;
  heading: string;
  subtitle: string;
  eyebrow: string;
  trustSpecs: string[];
  launchCta: string;
  cardFormatMeta: string;
  previewBadges: {
    letterTracing: string;
    math: string;
    maze: string;
    linedPaper: string;
  };
  highlights: {
    letterTracing: string;
    maze: string;
    math: string;
    linedPaper: string;
  };
  howItWorks: {
    heading: string;
    subtitle: string;
    steps: [
      { title: string; description: string },
      { title: string; description: string },
      { title: string; description: string },
    ];
  };
  seo: {
    title: string;
    description: string;
    imageAlt: string;
  };
}

export const TOOLS_INDEX_LOCALES: Record<Locale, ToolsIndexLocalePack> = {
  en: {
    locale: 'en',
    eyebrow: 'Printable Worksheet Studio',
    heading: 'Free Printable Worksheet Generators',
    subtitle:
      'Design custom handwriting, math, maze, and lined paper printables in seconds — ready for US Letter or A4 with zero sign-up.',
    trustSpecs: ['300 DPI PDF', 'PNG', 'US Letter & A4', 'Free'],
    launchCta: 'Open Generator',
    cardFormatMeta: '300 DPI PDF · PNG · Print',
    previewBadges: {
      letterTracing: '3 Font Styles',
      math: 'Answer Key',
      maze: 'Start → Finish',
      linedPaper: '9 Templates',
    },
    highlights: {
      letterTracing: '3 font styles · 8 languages · Auto multi-page',
      maze: '4 shapes · 4 difficulty tiers · Answer key included',
      math: 'Add, subtract, multiply, divide · Teacher answer key',
      linedPaper: '9 ruling templates · Graph, Cornell, Music & more',
    },
    howItWorks: {
      heading: 'How It Works',
      subtitle: 'From custom settings to classroom-ready printables in three fast steps.',
      steps: [
        {
          title: 'Customize Settings',
          description: 'Choose your words, math grade level, maze difficulty, or ruling style and paper size.',
        },
        {
          title: 'Live Preview',
          description: 'Check exact line spacing, margins, and answer keys in real time before exporting.',
        },
        {
          title: 'Download 300 DPI PDF or PNG',
          description: 'Export crisp vector PDFs, high-resolution PNGs, or print directly in US Letter or A4.',
        },
      ],
    },
    seo: {
      title: 'Free Printable Worksheet Generators (300 DPI PDF) | Clorzilla Tools',
      description:
        'Generate custom printable letter tracing worksheets, mazes with answer keys, math practice sheets, and lined paper templates in US Letter & A4 for free.',
      imageAlt: 'Clorzilla Free Printable Worksheet Generators in US Letter and A4',
    },
  },
  es: {
    locale: 'es',
    eyebrow: 'Estudio de Fichas Imprimibles',
    heading: 'Generadores de Fichas Imprimibles Gratis',
    subtitle:
      'Crea fichas personalizadas de caligrafía, matemáticas, laberintos y papel pautado en segundos — listas en A4 o Carta sin registro.',
    trustSpecs: ['PDF 300 DPI', 'PNG', 'Carta y A4', 'Gratis'],
    launchCta: 'Abrir Generador',
    cardFormatMeta: 'PDF 300 DPI · PNG · Imprimir',
    previewBadges: {
      letterTracing: '3 Estilos',
      math: 'Solucionario',
      maze: 'Inicio → Meta',
      linedPaper: '9 Plantillas',
    },
    highlights: {
      letterTracing: '3 estilos de letra · Ñ y tildes · Multipágina',
      maze: '4 formas · 4 niveles · Incluye clave de respuestas',
      math: 'Suma, resta, multiplicación y división · Solucionario',
      linedPaper: '9 plantillas · Cuadrícula, Cornell, Pentagrama y más',
    },
    howItWorks: {
      heading: 'Cómo Funciona',
      subtitle: 'De ajustes personalizados a hojas listas para imprimir en tres pasos.',
      steps: [
        {
          title: 'Personaliza los Ajustes',
          description: 'Elige texto, nivel de matemáticas, dificultad del laberinto o pauta y tamaño de papel.',
        },
        {
          title: 'Vista Previa en Vivo',
          description: 'Comprueba al instante el espaciado, los márgenes y las respuestas antes de guardar.',
        },
        {
          title: 'Descarga PDF 300 DPI o PNG',
          description: 'Guarda un PDF nítido, imagen PNG de alta resolución o imprime directo en A4 o Carta.',
        },
      ],
    },
    seo: {
      title: 'Generadores de Fichas Imprimibles Gratis (PDF 300 DPI) | Clorzilla',
      description:
        'Crea fichas imprimibles de trazado de letras, laberintos con solución, matemáticas y papel pautado en A4 y Carta completamente gratis.',
      imageAlt: 'Generadores gratuitos de fichas imprimibles en español de Clorzilla',
    },
  },
  fr: {
    locale: 'fr',
    eyebrow: 'Atelier de Fiches Imprimables',
    heading: 'Générateurs de Fiches Imprimables Gratuits',
    subtitle:
      'Créez vos fiches d’écriture, exercices de maths, labyrinthes et papiers lignés en quelques secondes — format A4 ou US Letter sans inscription.',
    trustSpecs: ['PDF 300 DPI', 'PNG', 'A4 & US Letter', 'Gratuit'],
    launchCta: 'Ouvrir l’outil',
    cardFormatMeta: 'PDF 300 DPI · PNG · Imprimer',
    previewBadges: {
      letterTracing: '3 Styles',
      math: 'Corrigé Inclus',
      maze: 'Départ → Arrivée',
      linedPaper: '9 Modèles',
    },
    highlights: {
      letterTracing: '3 styles · Accents français · Multi-pages auto',
      maze: '4 formes · 4 niveaux · Corrigé inclus',
      math: '4 opérations · Page de corrigé pour l’enseignant',
      linedPaper: '9 modèles · Quadrillage, Cornell, Portées musicales',
    },
    howItWorks: {
      heading: 'Comment ça marche',
      subtitle: 'Des fiches prêtes pour la classe ou la maison en trois étapes simples.',
      steps: [
        {
          title: 'Personnalisez vos réglages',
          description: 'Choisissez vos mots, opérations, niveau de labyrinthe ou type de réglure A4/Letter.',
        },
        {
          title: 'Aperçu en direct',
          description: 'Visualisez les lignes, marges et pages de corrigé en temps réel avant l’export.',
        },
        {
          title: 'Téléchargez PDF 300 DPI ou PNG',
          description: 'Exportez un PDF haute définition, un PNG net ou imprimez immédiatement.',
        },
      ],
    },
    seo: {
      title: 'Générateurs de Fiches Imprimables Gratuits (PDF A4) | Clorzilla',
      description:
        'Créez gratuitement des fiches d’écriture, labyrinthes avec corrigés, exercices de mathématiques et papier ligné en PDF 300 DPI au format A4.',
      imageAlt: 'Générateurs gratuits de fiches imprimables Clorzilla en français',
    },
  },
  de: {
    locale: 'de',
    eyebrow: 'Arbeitsblatt-Druckstudio',
    heading: 'Kostenlose Arbeitsblatt-Generatoren',
    subtitle:
      'Erstelle individuelle Schreib-, Mathe-, Labyrinth- und Linienpapier-Vorlagen in Sekunden — sofort druckfertig in DIN A4 oder US Letter.',
    trustSpecs: ['300-DPI-PDF', 'PNG', 'DIN A4 & Letter', 'Kostenlos'],
    launchCta: 'Generator öffnen',
    cardFormatMeta: '300-DPI-PDF · PNG · Drucken',
    previewBadges: {
      letterTracing: '3 Schriftstile',
      math: 'Lösungsblatt',
      maze: 'Start → Ziel',
      linedPaper: '9 Vorlagen',
    },
    highlights: {
      letterTracing: '3 Schriftstile · Ä, Ö, Ü & ß · Mehrseitig',
      maze: '4 Formen · 4 Schwierigkeitsstufen · Mit Lösung',
      math: 'Grundrechenarten · Lösungsblatt auf Seite 2',
      linedPaper: '9 Vorlagen · Karopapier, Cornell, Notenpapier',
    },
    howItWorks: {
      heading: 'So funktioniert’s',
      subtitle: 'In drei schnellen Schritten zum druckfertigen Arbeitsblatt.',
      steps: [
        {
          title: 'Einstellungen anpassen',
          description: 'Wähle Text, Rechenart, Labyrinth-Stufe oder Lineatur sowie DIN A4 oder US Letter.',
        },
        {
          title: 'Live-Vorschau prüfen',
          description: 'Sieh jede Änderung an Zeilenabstand, Rand und Lösung direkt in Echtzeit.',
        },
        {
          title: '300-DPI-PDF oder PNG laden',
          description: 'Lade gestochen scharfe PDFs und PNGs herunter oder drucke ohne Anmeldung.',
        },
      ],
    },
    seo: {
      title: 'Kostenlose Arbeitsblatt-Generatoren (DIN A4 PDF) | Clorzilla Tools',
      description:
        'Erstelle kostenlose Buchstaben-Nachspurblätter, Labyrinthe mit Lösung, Mathe-Übungsblätter und Linienpapier als 300-DPI-PDF in DIN A4.',
      imageAlt: 'Kostenlose Arbeitsblatt-Generatoren auf Deutsch von Clorzilla',
    },
  },
  pt: {
    locale: 'pt',
    eyebrow: 'Estúdio de Atividades Imprimíveis',
    heading: 'Geradores de Atividades Imprimíveis Grátis',
    subtitle:
      'Crie folhas de caligrafia, matemática, labirintos e papel pautado em segundos — prontas em A4 ou Carta sem cadastro.',
    trustSpecs: ['PDF 300 DPI', 'PNG', 'Carta e A4', 'Grátis'],
    launchCta: 'Abrir Gerador',
    cardFormatMeta: 'PDF 300 DPI · PNG · Imprimir',
    previewBadges: {
      letterTracing: '3 Estilos',
      math: 'Com Gabarito',
      maze: 'Início → Fim',
      linedPaper: '9 Modelos',
    },
    highlights: {
      letterTracing: '3 estilos · Acentos e Ç · Multipáginas',
      maze: '4 formatos · 4 níveis · Com gabarito',
      math: '4 operações · Folha de respostas incluída',
      linedPaper: '9 modelos · Quadriculado, Cornell, Pauta Musical',
    },
    howItWorks: {
      heading: 'Como Funciona',
      subtitle: 'Da personalização à folha pronta para imprimir em três passos rápidos.',
      steps: [
        {
          title: 'Personalize os Ajustes',
          description: 'Defina palavras, operações, nível do labirinto ou modelo de pauta e formato.',
        },
        {
          title: 'Pré-Visualização ao Vivo',
          description: 'Veja linhas, margens e gabarito atualizados em tempo real antes de baixar.',
        },
        {
          title: 'Baixe PDF 300 DPI ou PNG',
          description: 'Salve em PDF vetorial ou PNG de alta definição, ou imprima direto em A4 ou Carta.',
        },
      ],
    },
    seo: {
      title: 'Geradores de Atividades Imprimíveis Grátis (PDF A4) | Clorzilla',
      description:
        'Gere gratuitamente atividades de caligrafia, labirintos com gabarito, matemática e papel pautado em PDF 300 DPI no formato A4.',
      imageAlt: 'Geradores gratuitos de atividades imprimíveis Clorzilla em português',
    },
  },
  it: {
    locale: 'it',
    eyebrow: 'Studio Schede Stampabili',
    heading: 'Generatori di Schede Stampabili Gratuiti',
    subtitle:
      'Crea schede personalizzate di pregrafismo, matematica, labirinti e fogli a righe in pochi secondi — in A4 o US Letter senza account.',
    trustSpecs: ['PDF 300 DPI', 'PNG', 'A4 & US Letter', 'Gratis'],
    launchCta: 'Apri Generatore',
    cardFormatMeta: 'PDF 300 DPI · PNG · Stampa',
    previewBadges: {
      letterTracing: '3 Stili',
      math: 'Soluzioni',
      maze: 'Via → Arrivo',
      linedPaper: '9 Modelli',
    },
    highlights: {
      letterTracing: '3 stili · Vocali accentate · Multipagina',
      maze: '4 forme · 4 livelli · Soluzione inclusa',
      math: '4 operazioni · Foglio soluzioni dedicato',
      linedPaper: '9 modelli · Quadretti, Cornell, Pentagramma',
    },
    howItWorks: {
      heading: 'Come Funziona',
      subtitle: 'Schede didattiche pronte per la stampa in tre semplici passaggi.',
      steps: [
        {
          title: 'Personalizza le Opzioni',
          description: 'Scegli testo, operazioni, livello del labirinto o tipo di rigatura e formato foglio.',
        },
        {
          title: 'Anteprima in Tempo Reale',
          description: 'Controlla subito margini, spaziatura e foglio delle soluzioni prima del download.',
        },
        {
          title: 'Scarica PDF 300 DPI o PNG',
          description: 'Esporta file PDF o PNG ad alta definizione oppure stampa subito in A4 o US Letter.',
        },
      ],
    },
    seo: {
      title: 'Generatori di Schede Stampabili Gratuiti (PDF A4) | Clorzilla',
      description:
        'Crea gratuitamente schede di lettere tratteggiate, labirinti con soluzione, schede di matematica e carta a righe in PDF 300 DPI A4.',
      imageAlt: 'Generatori gratuiti di schede stampabili Clorzilla in italiano',
    },
  },
  nl: {
    locale: 'nl',
    eyebrow: 'Werkblad Printstudio',
    heading: 'Gratis Werkblad- & Papier-Generatoren',
    subtitle:
      'Maak binnen enkele seconden schrijfbladen, rekensommen, doolhoven en lijntjespapier — direct klaar op A4 of US Letter zonder account.',
    trustSpecs: ['300 DPI PDF', 'PNG', 'A4 & US Letter', 'Gratis'],
    launchCta: 'Open Generator',
    cardFormatMeta: '300 DPI PDF · PNG · Print',
    previewBadges: {
      letterTracing: '3 Stijlen',
      math: 'Antwoordblad',
      maze: 'Start → Finish',
      linedPaper: '9 Sjablonen',
    },
    highlights: {
      letterTracing: '3 stijlen · IJ en trema’s · Meerdere pagina’s',
      maze: '4 vormen · 4 niveaus · Inclusief oplossing',
      math: '4 bewerkingen · Antwoordblad op pagina 2',
      linedPaper: '9 sjablonen · Ruitjes, Cornell, Muziekpapier',
    },
    howItWorks: {
      heading: 'Zo werkt het',
      subtitle: 'In drie snelle stappen naar een printklaar werkblad.',
      steps: [
        {
          title: 'Instellingen aanpassen',
          description: 'Kies eigen tekst, rekensommen, doolhofniveau of liniëring op A4 of US Letter.',
        },
        {
          title: 'Live voorbeeld',
          description: 'Bekijk regelafstand, marges en antwoorden direct terwijl je ontwerpt.',
        },
        {
          title: 'Download 300 DPI PDF of PNG',
          description: 'Sla haarscherpe PDF- of PNG-bestanden op of print direct zonder inloggen.',
        },
      ],
    },
    seo: {
      title: 'Gratis Werkblad-Generatoren om te Printen (A4 PDF) | Clorzilla',
      description:
        'Maak gratis Nederlandse schrijfbladen, doolhoven met oplossing, rekenbladen en gelinieerd papier als 300 DPI PDF op A4.',
      imageAlt: 'Gratis printbare werkblad-generatoren van Clorzilla in het Nederlands',
    },
  },
  pl: {
    locale: 'pl',
    eyebrow: 'Studio Kart Pracy do Druku',
    heading: 'Darmowe Generatory Kart Pracy do Druku',
    subtitle:
      'Twórz własne karty do nauki pisania, zadania matematyczne, labirynty i papier w linie w kilka sekund — format A4 lub US Letter bez rejestracji.',
    trustSpecs: ['PDF 300 DPI', 'PNG', 'A4 i US Letter', 'Za darmo'],
    launchCta: 'Otwórz Generator',
    cardFormatMeta: 'PDF 300 DPI · PNG · Druk',
    previewBadges: {
      letterTracing: '3 Style',
      math: 'Klucz Odpowiedzi',
      maze: 'Start → Meta',
      linedPaper: '9 Szablonów',
    },
    highlights: {
      letterTracing: '3 style pisma · Polskie znaki · Wielostronicowe',
      maze: '4 kształty · 4 poziomy · Klucz odpowiedzi',
      math: '4 działania · Arkusz odpowiedzi dla nauczyciela',
      linedPaper: '9 szablonów · Kratka, Cornell, Pięciolinia',
    },
    howItWorks: {
      heading: 'Jak to działa',
      subtitle: 'Gotowe materiały do druku w domu i w klasie w trzech prostych krokach.',
      steps: [
        {
          title: 'Dostosuj ustawienia',
          description: 'Wybierz tekst, poziom zadań, trudność labiryntu lub szablon linii oraz format papieru.',
        },
        {
          title: 'Podgląd na żywo',
          description: 'Sprawdź odstępy, marginesy i arkusz odpowiedzi w czasie rzeczywistym przed zapisem.',
        },
        {
          title: 'Pobierz PDF 300 DPI lub PNG',
          description: 'Zapisz wyraźny plik PDF lub PNG albo wydrukuj od razu w formacie A4 lub US Letter.',
        },
      ],
    },
    seo: {
      title: 'Darmowe Generatory Kart Pracy do Druku (PDF A4) | Clorzilla',
      description:
        'Twórz za darmo karty do nauki pisania polskich liter, labirynty z rozwiązaniem, karty matematyczne i papier w linie w PDF 300 DPI A4.',
      imageAlt: 'Darmowe generatory kart pracy Clorzilla po polsku',
    },
  },
};

export function getToolsIndexLocalePack(locale: Locale): ToolsIndexLocalePack {
  return TOOLS_INDEX_LOCALES[locale] || TOOLS_INDEX_LOCALES.en;
}

export function getToolsIndexPath(locale: Locale): string {
  return locale === 'en' ? '/tools' : `/${locale}/tools`;
}
