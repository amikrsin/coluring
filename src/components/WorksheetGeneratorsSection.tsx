import React from 'react';
import {
  ArrowRight,
  Calculator,
  GitFork,
  PenTool,
  Ruler,
  Wrench,
} from 'lucide-react';
import { Locale } from '../types';
import { getLetterTracingPath, getTracingLocalePack } from '../data/letter-tracing-i18n';
import { getMazeLocalePack, getMazeToolPath } from '../data/maze-i18n';
import { getMathLocalePack, getMathToolPath } from '../data/math-i18n';
import { getLinedPaperLocalePack, getLinedPaperToolPath } from '../data/lined-paper-i18n';
import { getToolsIndexLocalePack, getToolsIndexPath } from '../data/tools-index-i18n';

interface WorksheetGeneratorsSectionProps {
  locale: Locale;
  onNavigate: (path: string) => void;
}

const SECTION_COPY: Record<
  Locale,
  {
    badge: string;
    heading: string;
    subtitle: string;
    viewAll: string;
    tryCta: string;
    descriptions: {
      letterTracing: string;
      maze: string;
      math: string;
      linedPaper: string;
    };
  }
> = {
  en: {
    badge: 'Interactive Tools',
    heading: 'Free Interactive Worksheet Generators',
    subtitle: 'Create custom 300 DPI printable practice sheets for home or classroom in seconds.',
    viewAll: 'All Tools',
    tryCta: 'Try Free Tool',
    descriptions: {
      letterTracing: 'Custom dotted names, words & A–Z handwriting sheets.',
      maze: 'Endless printable mazes from Easy to Expert with answer keys.',
      math: 'Instant addition, subtraction, multiplication & division drills.',
      linedPaper: 'Primary ruled, wide-ruled, college & cursive practice paper.',
    },
  },
  es: {
    badge: 'Herramientas interactivas',
    heading: 'Generadores gratuitos de fichas imprimibles',
    subtitle: 'Crea hojas de práctica en 300 DPI para casa o el aula en segundos.',
    viewAll: 'Todas',
    tryCta: 'Probar gratis',
    descriptions: {
      letterTracing: 'Nombres punteados, palabras y caligrafía A–Z a medida.',
      maze: 'Laberintos imprimibles de fácil a experto con solución.',
      math: 'Sumas, restas, multiplicaciones y divisiones al instante.',
      linedPaper: 'Hojas rayadas escolares, pauta infantil y caligrafía.',
    },
  },
  fr: {
    badge: 'Outils interactifs',
    heading: 'Générateurs gratuits de fiches imprimables',
    subtitle: 'Créez des fiches d’exercices 300 DPI personnalisées en quelques secondes.',
    viewAll: 'Tous les outils',
    tryCta: 'Essayer gratuitement',
    descriptions: {
      letterTracing: 'Prénoms en pointillés, mots et fiches d’écriture A–Z.',
      maze: 'Labyrinthes imprimables de facile à expert avec corrigé.',
      math: 'Exercices d’addition, soustraction, multiplication et division.',
      linedPaper: 'Papier ligné scolaire, Seyès et écriture cursive.',
    },
  },
  de: {
    badge: 'Interaktive Tools',
    heading: 'Kostenlose Arbeitsblatt-Generatoren',
    subtitle: 'Erstelle in Sekunden individuelle 300-DPI-Übungsblätter für Schule & Zuhause.',
    viewAll: 'Alle Tools',
    tryCta: 'Kostenlos starten',
    descriptions: {
      letterTracing: 'Gepunktete Namen, Wörter & A–Z Schwungübungen.',
      maze: 'Druckbare Labyrinthe von leicht bis schwer mit Lösung.',
      math: 'Mathe-Aufgaben für Plus, Minus, Mal & Geteilt.',
      linedPaper: 'Lineatur-Papier für Grundschule, Schreibschrift & Notizen.',
    },
  },
  pt: {
    badge: 'Ferramentas interativas',
    heading: 'Geradores gratuitos de atividades imprimíveis',
    subtitle: 'Crie folhas de prática em 300 DPI personalizadas em segundos.',
    viewAll: 'Todas as ferramentas',
    tryCta: 'Usar grátis',
    descriptions: {
      letterTracing: 'Nomes pontilhados, palavras e caligrafia A–Z.',
      maze: 'Labirintos imprimíveis do fácil ao avançado com gabarito.',
      math: 'Contas de soma, subtração, multiplicação e divisão.',
      linedPaper: 'Folhas pautadas infantis, caderno e caligrafia.',
    },
  },
  it: {
    badge: 'Strumenti interattivi',
    heading: 'Generatori gratuiti di schede didattiche',
    subtitle: 'Crea schede personalizzate a 300 DPI per casa e scuola in pochi secondi.',
    viewAll: 'Tutti gli strumenti',
    tryCta: 'Prova gratis',
    descriptions: {
      letterTracing: 'Nomi tratteggiati, parole e pregrafismo A–Z.',
      maze: 'Labirinti stampabili da facile a esperto con soluzione.',
      math: 'Esercizi di addizione, sottrazione, moltiplicazione e divisione.',
      linedPaper: 'Fogli a righe per scuola primaria e corsivo.',
    },
  },
  nl: {
    badge: 'Interactieve tools',
    heading: 'Gratis werkblad-generatoren',
    subtitle: 'Maak in seconden eigen 300 DPI oefenbladen voor thuis of in de klas.',
    viewAll: 'Alle tools',
    tryCta: 'Gratis proberen',
    descriptions: {
      letterTracing: 'Stippelnamen, woorden & A–Z schrijfbladen.',
      maze: 'Printbare doolhoven van makkelijk tot expert met oplossing.',
      math: 'Rekenbladen voor optellen, aftrekken, vermenigvuldigen & delen.',
      linedPaper: 'Gelijnd schrijfpapier voor basisschool en blokschrift.',
    },
  },
  pl: {
    badge: 'Narzędzia interaktywne',
    heading: 'Darmowe generatory kart pracy',
    subtitle: 'Twórz własne karty ćwiczeń 300 DPI do druku w kilka sekund.',
    viewAll: 'Wszystkie',
    tryCta: 'Wypróbuj za darmo',
    descriptions: {
      letterTracing: 'Imiona po śladzie, wyrazy i nauka pisania A–Z.',
      maze: 'Labirynty do druku od łatwych po trudne z rozwiązaniem.',
      math: 'Zadania z dodawania, odejmowania, mnożenia i dzielenia.',
      linedPaper: 'Kartki w linie szkolne i do nauki kaligrafii.',
    },
  },
};

export const WorksheetGeneratorsSection: React.FC<WorksheetGeneratorsSectionProps> = ({
  locale,
  onNavigate,
}) => {
  const copy = SECTION_COPY[locale] || SECTION_COPY.en;
  const tracingPack = getTracingLocalePack(locale);
  const mazePack = getMazeLocalePack(locale);
  const mathPack = getMathLocalePack(locale);
  const linedPack = getLinedPaperLocalePack(locale);
  const indexPack = getToolsIndexLocalePack(locale);
  const toolsIndexPath = getToolsIndexPath(locale);

  const tools = [
    {
      id: 'letter-tracing',
      title: locale === 'en' ? 'Letter Tracing Worksheet Generator' : tracingPack.ui.pageTitle,
      description: copy.descriptions.letterTracing,
      path: getLetterTracingPath(locale),
      icon: PenTool,
      iconWrap: 'bg-[#2A9D8F]/12 text-[#1D7F74] dark:bg-[#2A9D8F]/20 dark:text-[#6FD8C8]',
      hoverBorder: 'hover:border-[#2A9D8F]',
    },
    {
      id: 'maze',
      title: locale === 'en' ? 'Printable Maze Generator' : mazePack.ui.breadcrumbCurrent,
      description: copy.descriptions.maze,
      path: getMazeToolPath(locale),
      icon: GitFork,
      iconWrap: 'bg-[#E63946]/12 text-[#E63946] dark:bg-[#E63946]/20 dark:text-[#FF7582]',
      hoverBorder: 'hover:border-[#E63946]',
    },
    {
      id: 'math',
      title: locale === 'en' ? 'Math Worksheet Generator' : mathPack.ui.breadcrumbCurrent,
      description: copy.descriptions.math,
      path: getMathToolPath(locale),
      icon: Calculator,
      iconWrap: 'bg-[#FFB703]/18 text-[#B45309] dark:bg-[#FFB703]/20 dark:text-[#FFB703]',
      hoverBorder: 'hover:border-[#FFB703]',
    },
    {
      id: 'lined-paper',
      title:
        locale === 'en'
          ? 'Free Printable Lined Paper Generator'
          : linedPack.ui.breadcrumbCurrent,
      description: copy.descriptions.linedPaper,
      path: getLinedPaperToolPath(locale),
      icon: Ruler,
      iconWrap: 'bg-[#0F1E36]/10 text-[#0F1E36] dark:bg-sky-500/20 dark:text-sky-300',
      hoverBorder: 'hover:border-[#0F1E36] dark:hover:border-sky-400',
    },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <section
      aria-labelledby="homepage-worksheet-generators-heading"
      className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-6"
    >
      <div className="flex items-end justify-between gap-3 mb-4 sm:mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2A9D8F] dark:text-[#6FD8C8]">
            <Wrench className="w-4 h-4" />
            <span>{copy.badge}</span>
          </div>
          <h2
            id="homepage-worksheet-generators-heading"
            className="mt-1 text-xl sm:text-3xl font-extrabold text-[#0F1E36] dark:text-white tracking-tight"
          >
            {copy.heading}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
            {copy.subtitle}
          </p>
        </div>

        <a
          href={toolsIndexPath}
          onClick={(e) => handleLinkClick(e, toolsIndexPath)}
          aria-label={indexPack.heading}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#E63946] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{copy.viewAll}</span>
          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </a>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-4 md:gap-4">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <a
              key={tool.id}
              href={tool.path}
              onClick={(e) => handleLinkClick(e, tool.path)}
              className={`group rounded-xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 ${tool.hoverBorder} p-3 sm:p-4 paper-card-shadow transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]`}
            >
              <div>
                <span
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${tool.iconWrap} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" strokeWidth={2.2} />
                </span>
                <h3 className="mt-2.5 sm:mt-3 text-[13px] sm:text-[15px] font-extrabold text-[#0F1E36] dark:text-white group-hover:text-[#E63946] transition-colors leading-snug line-clamp-2">
                  {tool.title}
                </h3>
                <p className="mt-1 text-[11px] sm:text-xs text-[#64748B] dark:text-slate-400 leading-relaxed line-clamp-2">
                  {tool.description}
                </p>
              </div>

              <div className="pt-2 border-t border-[#F1F5F9] dark:border-slate-800 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-extrabold text-[#E63946] whitespace-nowrap">
                  <span>{copy.tryCta}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
};
