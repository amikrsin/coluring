import { Locale } from '../types';

export interface ToolsIndexLocalePack {
  locale: Locale;
  heading: string;
  subtitle: string;
  eyebrow: string;
  launchCta: string;
  highlights: {
    letterTracing: string;
    maze: string;
    math: string;
    linedPaper: string;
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
    eyebrow: 'Free 300 DPI Classroom & Home Studio',
    heading: 'Free Printable Worksheet Generators',
    subtitle:
      'Create custom letter tracing sheets, printable mazes with answer keys, graded math worksheets, and precision lined paper in US Letter or A4 — instant PDF, PNG, and Print with zero sign-up.',
    launchCta: 'Open Generator',
    highlights: {
      letterTracing: '3 font styles · 8 languages · Auto multi-page',
      maze: '4 shapes · 4 difficulty tiers · Answer key included',
      math: 'Add, subtract, multiply, divide · Teacher answer key',
      linedPaper: '9 ruling templates · Graph, Cornell, Music & more',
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
    eyebrow: 'Estudio Imprimible Gratis a 300 DPI',
    heading: 'Generadores de Fichas Imprimibles Gratis',
    subtitle:
      'Crea hojas de trazado de letras, laberintos con soluciones, fichas de matemáticas y papel pautado en A4 o Carta — descarga PDF y PNG o imprime al instante sin registro.',
    launchCta: 'Abrir Generador',
    highlights: {
      letterTracing: '3 estilos de letra · Ñ y tildes · Multipágina',
      maze: '4 formas · 4 niveles · Incluye clave de respuestas',
      math: 'Suma, resta, multiplicación y división · Solucionario',
      linedPaper: '9 plantillas · Cuadrícula, Cornell, Pentagrama y más',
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
    eyebrow: 'Atelier Imprimable Gratuit 300 DPI',
    heading: 'Générateurs de Fiches Imprimables Gratuits',
    subtitle:
      'Créez des fiches d’écriture, des labyrinthes avec corrigés, des exercices de maths et du papier ligné au format A4 ou US Letter — PDF, PNG et impression directe sans inscription.',
    launchCta: 'Ouvrir l’outil',
    highlights: {
      letterTracing: '3 styles · Accents français · Multi-pages auto',
      maze: '4 formes · 4 niveaux · Corrigé inclus',
      math: '4 opérations · Page de corrigé pour l’enseignant',
      linedPaper: '9 modèles · Quadrillage, Cornell, Portées musicales',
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
    eyebrow: 'Kostenloses 300-DPI-Druckstudio',
    heading: 'Kostenlose Arbeitsblatt-Generatoren',
    subtitle:
      'Erstelle individuelle Schreiblernblätter, Labyrinthe mit Lösungen, Mathe-Arbeitsblätter und präzises Linienpapier in DIN A4 oder US Letter — sofort als PDF, PNG oder Ausdruck.',
    launchCta: 'Generator öffnen',
    highlights: {
      letterTracing: '3 Schriftstile · Ä, Ö, Ü & ß · Mehrseitig',
      maze: '4 Formen · 4 Schwierigkeitsstufen · Mit Lösung',
      math: 'Grundrechenarten · Lösungsblatt auf Seite 2',
      linedPaper: '9 Vorlagen · Karopapier, Cornell, Notenpapier',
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
    eyebrow: 'Estúdio Imprimível Grátis em 300 DPI',
    heading: 'Geradores de Atividades Imprimíveis Grátis',
    subtitle:
      'Crie folhas de caligrafia, labirintos com gabarito, atividades de matemática e papel pautado em A4 ou Carta — baixe PDF e PNG ou imprima direto sem cadastro.',
    launchCta: 'Abrir Gerador',
    highlights: {
      letterTracing: '3 estilos · Acentos e Ç · Multipáginas',
      maze: '4 formatos · 4 níveis · Com gabarito',
      math: '4 operações · Folha de respostas incluída',
      linedPaper: '9 modelos · Quadriculado, Cornell, Pauta Musical',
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
    eyebrow: 'Studio Stampabile Gratuito a 300 DPI',
    heading: 'Generatori di Schede Stampabili Gratuiti',
    subtitle:
      'Crea schede di pregrafismo, labirinti con soluzioni, esercizi di matematica e fogli a righe o quadretti in A4 o US Letter — PDF, PNG e stampa immediata senza registrazione.',
    launchCta: 'Apri Generatore',
    highlights: {
      letterTracing: '3 stili · Vocali accentate · Multipagina',
      maze: '4 forme · 4 livelli · Soluzione inclusa',
      math: '4 operazioni · Foglio soluzioni dedicato',
      linedPaper: '9 modelli · Quadretti, Cornell, Pentagramma',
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
    eyebrow: 'Gratis 300 DPI Printstudio',
    heading: 'Gratis Werkblad- & Papier-Generatoren',
    subtitle:
      'Maak eigen schrijfbladen, doolhoven met oplossingen, rekenwerkbladen en lijntjespapier op A4 of US Letter — direct als PDF, PNG of print zonder account.',
    launchCta: 'Open Generator',
    highlights: {
      letterTracing: '3 stijlen · IJ en trema’s · Meerdere pagina’s',
      maze: '4 vormen · 4 niveaus · Inclusief oplossing',
      math: '4 bewerkingen · Antwoordblad op pagina 2',
      linedPaper: '9 sjablonen · Ruitjes, Cornell, Muziekpapier',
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
    eyebrow: 'Darmowe Studio Druku 300 DPI',
    heading: 'Darmowe Generatory Kart Pracy do Druku',
    subtitle:
      'Twórz karty do nauki pisania liter, labirynty z kluczem odpowiedzi, zadania matematyczne i papier w linie w formacie A4 lub US Letter — PDF, PNG i druk bez rejestracji.',
    launchCta: 'Otwórz Generator',
    highlights: {
      letterTracing: '3 style pisma · Polskie znaki · Wielostronicowe',
      maze: '4 kształty · 4 poziomy · Klucz odpowiedzi',
      math: '4 działania · Arkusz odpowiedzi dla nauczyciela',
      linedPaper: '9 szablonów · Kratka, Cornell, Pięciolinia',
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
