import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  Download,
  Upload,
  RotateCcw,
  ArrowLeft,
  Save,
  Search,
  Image as ImageIcon,
  FileText,
  Check,
  Copy,
  Code2,
  Columns2,
  Bold,
  Heading2,
  Heading3,
  List,
  Quote,
  Link2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BlogGuide,
  GUIDE_CATEGORIES,
  GuideFaqItem,
  GuideStatus,
  GuidesDocument,
  buildGuidesSitemapSnippet,
  downloadGuidesJson,
  estimateReadingTimeMinutes,
  hasCustomGuidesChanges,
  parseImportedGuidesJson,
  slugifyGuide,
} from '../../data/guides-store';
import { ColoringSheet, Locale } from '../../types';
import { getText } from '../../i18n/translations';
import {
  GuideCategory,
  compressImageFileToWebP,
  resolveGuideFeaturedImage,
} from '../../utils/guide-covers';
import { GuideMarkdownRenderer } from '../../utils/guide-markdown';

interface AdminGuidesTabProps {
  guidesDoc: GuidesDocument;
  storefrontSheets: ColoringSheet[];
  onUpdateGuidesDoc: (next: GuidesDocument) => void;
  onResetGuidesDoc: () => void;
  onOpenLiveGuide: (slug: string) => void;
  onPreviewSheet: (sheet: ColoringSheet) => void;
  onShowToast: (msg: string) => void;
}

function createEmptyGuide(): BlogGuide {
  const today = new Date().toISOString().split('T')[0];
  return {
    id: `guide-${Date.now()}`,
    slug: '',
    title: '',
    excerpt: '',
    category: 'Coloring Tips',
    status: 'Draft',
    author: 'Clorzilla Editorial Team',
    publishedAt: today,
    updatedAt: today,
    readingTimeMinutes: 3,
    featuredImage: '',
    featuredImageAlt: '',
    seo: {
      metaTitle: '',
      metaDescription: '',
    },
    faqs: [],
    content:
      '## Introduction\n\nWrite a helpful, original opening paragraph for parents, teachers, or young artists.\n\n## Step-by-Step Tips\n\n- Share practical, clear advice\n- Keep paragraphs short and readable\n\n### Recommended Printable\n\nUse the **Insert Sheet** picker above to embed an interactive coloring page card directly inside your guide.',
  };
}

export const AdminGuidesTab: React.FC<AdminGuidesTabProps> = ({
  guidesDoc,
  storefrontSheets,
  onUpdateGuidesDoc,
  onResetGuidesDoc,
  onOpenLiveGuide,
  onPreviewSheet,
  onShowToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | GuideStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | GuideCategory>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [sitemapModalOpen, setSitemapModalOpen] = useState(false);
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  // Editor state
  const [editingGuide, setEditingGuide] = useState<BlogGuide | null>(null);
  const [isNewGuide, setIsNewGuide] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [editorPaneMode, setEditorPaneMode] = useState<'split' | 'write' | 'preview'>('split');
  const [sheetPickerOpen, setSheetPickerOpen] = useState(false);
  const [sheetSearch, setSheetSearch] = useState('');
  const [copiedShortcode, setCopiedShortcode] = useState<string | null>(null);
  const [uploadingWebp, setUploadingWebp] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const hasCustomChanges = useMemo(() => hasCustomGuidesChanges(guidesDoc), [guidesDoc]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guidesDoc.guides.filter((g) => {
      if (statusFilter !== 'all' && g.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
      if (!q) return true;
      return `${g.title} ${g.slug} ${g.category} ${g.excerpt}`.toLowerCase().includes(q);
    });
  }, [guidesDoc.guides, searchQuery, statusFilter, categoryFilter]);

  const matchingSheets = useMemo(() => {
    const q = sheetSearch.trim().toLowerCase();
    if (!q) return storefrontSheets.slice(0, 10);
    return storefrontSheets
      .filter((s) =>
        `${getText(s.title, 'en' as Locale)} ${s.id} ${s.category} ${s.tags.join(' ')}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 12);
  }, [storefrontSheets, sheetSearch]);

  const startCreateGuide = () => {
    setEditingGuide(createEmptyGuide());
    setIsNewGuide(true);
    setSlugManuallyEdited(false);
    setFormError(null);
    setUploadError(null);
  };

  const startEditGuide = (guide: BlogGuide) => {
    setEditingGuide(structuredClone(guide));
    setIsNewGuide(false);
    setSlugManuallyEdited(true);
    setFormError(null);
    setUploadError(null);
  };

  const handleDeleteGuide = (id: string) => {
    const target = guidesDoc.guides.find((g) => g.id === id);
    onUpdateGuidesDoc({
      ...guidesDoc,
      updatedAt: new Date().toISOString(),
      guides: guidesDoc.guides.filter((g) => g.id !== id),
    });
    setConfirmDeleteId(null);
    if (target) {
      onShowToast(`Deleted guide "${target.title}"`);
    }
  };

  const handleToggleStatus = (id: string) => {
    const nextGuides = guidesDoc.guides.map((g) =>
      g.id === id
        ? {
            ...g,
            status: (g.status === 'Published' ? 'Draft' : 'Published') as GuideStatus,
            updatedAt: new Date().toISOString().split('T')[0],
          }
        : g
    );
    onUpdateGuidesDoc({
      ...guidesDoc,
      updatedAt: new Date().toISOString(),
      guides: nextGuides,
    });
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      onShowToast('Backup JSON file is too large (max 15 MB).');
      return;
    }
    try {
      const text = await file.text();
      const restored = parseImportedGuidesJson(text);
      onUpdateGuidesDoc(restored);
      onShowToast(`Restored ${restored.guides.length} guides from JSON backup`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Failed to parse JSON backup.');
    }
  };

  const handleFeaturedImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingGuide) return;
    setUploadingWebp(true);
    setUploadError(null);
    try {
      const result = await compressImageFileToWebP(file, 1200, 630, 0.82);
      setEditingGuide((prev) =>
        prev
          ? {
              ...prev,
              featuredImage: result.dataUrl,
              featuredImageAlt: prev.featuredImageAlt || prev.title || file.name.replace(/\.[^.]+$/, ''),
            }
          : prev
      );
      const kb = Math.max(1, Math.round(result.byteSize / 1024));
      onShowToast(`Compressed to WebP (${result.width}×${result.height}, ${kb} KB)`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not convert image to WebP.');
    } finally {
      setUploadingWebp(false);
    }
  };

  const insertTextAtCursor = (snippet: string) => {
    if (!editingGuide) return;
    const el = textareaRef.current;
    if (!el) {
      setEditingGuide((prev) =>
        prev ? { ...prev, content: `${prev.content}\n\n${snippet}` } : prev
      );
      return;
    }
    const start = el.selectionStart ?? editingGuide.content.length;
    const end = el.selectionEnd ?? start;
    const nextContent =
      editingGuide.content.slice(0, start) + snippet + editingGuide.content.slice(end);
    setEditingGuide((prev) =>
      prev
        ? {
            ...prev,
            content: nextContent,
            readingTimeMinutes: estimateReadingTimeMinutes(nextContent),
          }
        : prev
    );
    requestAnimationFrame(() => {
      el.focus();
      const caret = start + snippet.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const handleSaveEditor = (overrideStatus?: GuideStatus) => {
    if (!editingGuide) return;
    const cleanTitle = editingGuide.title.trim();
    const cleanSlug = slugifyGuide(editingGuide.slug || cleanTitle);

    if (!cleanTitle) {
      setFormError('Please enter a guide title.');
      return;
    }
    if (!cleanSlug) {
      setFormError('Please provide a valid URL slug.');
      return;
    }
    const duplicate = guidesDoc.guides.find(
      (g) => g.slug === cleanSlug && g.id !== editingGuide.id
    );
    if (duplicate) {
      setFormError(`The URL slug "/guides/${cleanSlug}" is already used by another guide.`);
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const cleanContent = editingGuide.content.trim();
    const cleanExcerpt =
      editingGuide.excerpt.trim() ||
      cleanContent
        .replace(/\[sheet:[^\]]+\]/gi, '')
        .replace(/[#>*_`]/g, '')
        .trim()
        .slice(0, 160);

    const cleanedFaqs: GuideFaqItem[] = (editingGuide.faqs || [])
      .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
      .filter((f) => f.question && f.answer);

    const finalGuide: BlogGuide = {
      ...editingGuide,
      title: cleanTitle,
      slug: cleanSlug,
      excerpt: cleanExcerpt,
      status: overrideStatus || editingGuide.status,
      updatedAt: today,
      publishedAt: editingGuide.publishedAt || today,
      readingTimeMinutes: estimateReadingTimeMinutes(cleanContent),
      featuredImageAlt: editingGuide.featuredImageAlt.trim() || cleanTitle,
      seo: {
        metaTitle: editingGuide.seo.metaTitle.trim() || `${cleanTitle} | Clorzilla`.slice(0, 60),
        metaDescription:
          editingGuide.seo.metaDescription.trim() || cleanExcerpt.slice(0, 155),
      },
      faqs: cleanedFaqs.length > 0 ? cleanedFaqs : undefined,
      content: cleanContent,
    };

    const nextGuides = isNewGuide
      ? [finalGuide, ...guidesDoc.guides]
      : guidesDoc.guides.map((g) => (g.id === finalGuide.id ? finalGuide : g));

    onUpdateGuidesDoc({
      ...guidesDoc,
      updatedAt: new Date().toISOString(),
      guides: nextGuides,
    });

    setEditingGuide(null);
    setIsNewGuide(false);
    setFormError(null);
    onShowToast(
      finalGuide.status === 'Published'
        ? `Published "${finalGuide.title}"`
        : `Saved draft "${finalGuide.title}"`
    );
  };

  // ==================== VIEW B: MARKDOWN & SEO POST EDITOR ====================
  if (editingGuide) {
    const metaTitleLen = editingGuide.seo.metaTitle.length;
    const metaDescLen = editingGuide.seo.metaDescription.length;
    const liveCoverSrc = resolveGuideFeaturedImage(
      editingGuide.featuredImage,
      editingGuide.title || 'Untitled Guide',
      editingGuide.category,
      editingGuide.excerpt
    );

    return (
      <div className="space-y-5">
        <input
          ref={imageInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          onChange={(e) => void handleFeaturedImageUpload(e)}
          className="hidden"
        />

        {/* Editor Sticky Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#111C2D] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setEditingGuide(null)}
              className="h-9 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#FAF8F5] dark:hover:bg-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Guides</span>
            </button>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#0F1E36] dark:text-white truncate">
                {isNewGuide ? 'Create New Guide' : `Editing: ${editingGuide.title || 'Untitled'}`}
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                ~{estimateReadingTimeMinutes(editingGuide.content)} min read · /guides/
                {editingGuide.slug || 'auto-slug'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSaveEditor('Draft')}
              className="h-9 px-3.5 rounded-xl border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#FAF8F5] dark:hover:bg-slate-800 text-xs font-extrabold cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleSaveEditor('Published')}
              className="h-9 px-4 rounded-xl bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save &amp; Publish</span>
            </button>
          </div>
        </div>

        {formError && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs font-bold text-[#E63946]">
            {formError}
          </div>
        )}

        {/* Main 12-Col Layout: 8-Col Content Studio + 4-Col SEO & Media Sidebar */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left: Title, Excerpt, Markdown Split Editor & FAQ Builder */}
          <div className="xl:col-span-8 space-y-5">
            <div className="bg-white dark:bg-[#111C2D] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                  Guide Title *
                </label>
                <input
                  type="text"
                  value={editingGuide.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditingGuide((prev) => {
                      if (!prev) return prev;
                      const nextSlug = slugManuallyEdited ? prev.slug : slugifyGuide(nextTitle);
                      return {
                        ...prev,
                        title: nextTitle,
                        slug: nextSlug,
                        seo: {
                          ...prev.seo,
                          metaTitle: prev.seo.metaTitle || `${nextTitle} | Clorzilla`.slice(0, 60),
                        },
                      };
                    });
                  }}
                  placeholder="e.g., A4 vs US Letter Printing Guide for Crisp Coloring Pages"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-sm font-bold text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#0F1E36] dark:text-slate-200 mb-1.5">
                  Short Excerpt (Listing Card Summary)
                </label>
                <textarea
                  rows={2}
                  value={editingGuide.excerpt}
                  onChange={(e) =>
                    setEditingGuide((prev) => (prev ? { ...prev, excerpt: e.target.value } : prev))
                  }
                  placeholder="1–2 clear sentences summarizing what parents, teachers, or kids will learn."
                  className="w-full p-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-sm text-[#1E293B] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                />
              </div>
            </div>

            {/* Split-Screen / Toggleable Markdown Editor with Live Preview */}
            <div className="bg-white dark:bg-[#111C2D] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden">
              {/* Editor Toolbar + Sheet Picker Helper */}
              <div className="px-4 py-2.5 bg-[#FAF8F5] dark:bg-slate-900/70 border-b border-[#E2E8F0] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { icon: Heading2, title: 'Insert H2 Heading', snippet: '\n## Section Heading\n\n' },
                    { icon: Heading3, title: 'Insert H3 Subheading', snippet: '\n### Subheading\n\n' },
                    { icon: Bold, title: 'Bold Text', snippet: '**bold text**' },
                    { icon: List, title: 'Bullet List', snippet: '\n- First point\n- Second point\n' },
                    { icon: Quote, title: 'Blockquote', snippet: '\n> Helpful tip or takeaway\n' },
                    { icon: Link2, title: 'Insert Link', snippet: '[Anchor Text](/en/top)' },
                  ].map((btn) => {
                    const Icon = btn.icon;
                    return (
                      <button
                        key={btn.title}
                        type="button"
                        title={btn.title}
                        onClick={() => insertTextAtCursor(btn.snippet)}
                        className="w-8 h-8 rounded-lg hover:bg-slate-200/80 dark:hover:bg-slate-800 flex items-center justify-center text-[#334155] dark:text-slate-200 cursor-pointer"
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}

                  <div className="w-px h-5 bg-[#CBD5E1] dark:bg-slate-700 mx-1" />

                  {/* Sheet Picker Helper Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setSheetPickerOpen((v) => !v)}
                      className={`h-8 px-2.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        sheetPickerOpen
                          ? 'bg-[#E63946] text-white'
                          : 'bg-[#E63946]/10 text-[#E63946] hover:bg-[#E63946]/20'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Insert [sheet:slug]</span>
                    </button>

                    {sheetPickerOpen && (
                      <div className="absolute left-0 mt-2 w-80 max-w-[calc(100vw-48px)] rounded-2xl bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 shadow-2xl p-3 z-30">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-extrabold text-[#0F1E36] dark:text-white">
                            Embed Coloring Sheet Card
                          </span>
                          <button
                            type="button"
                            onClick={() => setSheetPickerOpen(false)}
                            className="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="relative mb-2">
                          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="search"
                            value={sheetSearch}
                            onChange={(e) => setSheetSearch(e.target.value)}
                            placeholder="Search coloring pages..."
                            className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                          />
                        </div>

                        <div className="max-h-56 overflow-y-auto divide-y divide-[#F1F5F9] dark:divide-slate-800">
                          {matchingSheets.map((s) => {
                            const code = `[sheet:${s.id}]`;
                            const title = getText(s.title, 'en');
                            return (
                              <div
                                key={s.id}
                                className="py-2 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#0F1E36] dark:text-white truncate">
                                    {title}
                                  </div>
                                  <div className="text-[10px] font-mono text-[#64748B] truncate">
                                    {code}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      insertTextAtCursor(`\n\n${code}\n\n`);
                                      setSheetPickerOpen(false);
                                      onShowToast(`Inserted ${code}`);
                                    }}
                                    className="h-7 px-2 rounded-md bg-[#2A9D8F] hover:bg-[#228579] text-white text-[11px] font-bold cursor-pointer"
                                  >
                                    Insert
                                  </button>
                                  <button
                                    type="button"
                                    title="Copy shortcode"
                                    onClick={() => {
                                      void navigator.clipboard?.writeText(code);
                                      setCopiedShortcode(code);
                                      window.setTimeout(() => setCopiedShortcode(null), 1500);
                                    }}
                                    className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-[#475569] dark:text-slate-300 cursor-pointer"
                                  >
                                    {copiedShortcode === code ? (
                                      <Check className="w-3.5 h-3.5 text-[#2A9D8F]" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Split / Write / Preview Toggle */}
                <div className="flex items-center bg-white dark:bg-slate-800 rounded-lg p-0.5 border border-[#E2E8F0] dark:border-slate-700 text-[11px] font-bold">
                  {(
                    [
                      { id: 'write', label: 'Write', icon: Code2 },
                      { id: 'split', label: 'Split', icon: Columns2 },
                      { id: 'preview', label: 'Preview', icon: Eye },
                    ] as const
                  ).map((mode) => {
                    const Icon = mode.icon;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setEditorPaneMode(mode.id)}
                        className={`h-7 px-2.5 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          editorPaneMode === mode.id
                            ? 'bg-[#0F1E36] text-white'
                            : 'text-[#64748B] dark:text-slate-300 hover:text-[#0F1E36]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Markdown Input + Live Preview Panes */}
              <div
                className={`grid ${
                  editorPaneMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
                } divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8F0] dark:divide-slate-800`}
              >
                {(editorPaneMode === 'write' || editorPaneMode === 'split') && (
                  <div className="p-4">
                    <textarea
                      ref={textareaRef}
                      rows={18}
                      value={editingGuide.content}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingGuide((prev) =>
                          prev
                            ? {
                                ...prev,
                                content: val,
                                readingTimeMinutes: estimateReadingTimeMinutes(val),
                              }
                            : prev
                        );
                      }}
                      placeholder="Write your article in Markdown..."
                      className="w-full min-h-[420px] bg-transparent text-sm font-mono leading-relaxed text-[#1E293B] dark:text-slate-100 focus:outline-none resize-y"
                    />
                  </div>
                )}

                {(editorPaneMode === 'preview' || editorPaneMode === 'split') && (
                  <div className="p-5 bg-[#FDFCFB] dark:bg-slate-950/40 max-h-[540px] overflow-y-auto">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#2A9D8F] mb-3">
                      Live Rendered Preview
                    </div>
                    <GuideMarkdownRenderer
                      markdown={editingGuide.content}
                      sheets={storefrontSheets}
                      locale="en"
                      paperSize="letter"
                      onColorOnline={onPreviewSheet}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Optional FAQs Builder (Powers Automatic FAQPage JSON-LD) */}
            <div className="bg-white dark:bg-[#111C2D] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F1E36] dark:text-white">
                    Article FAQs (Optional · Adds FAQPage Schema)
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Add 1–3 concise Q&amp;As to qualify for rich FAQ snippets on Google Search.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingGuide((prev) =>
                      prev
                        ? {
                            ...prev,
                            faqs: [...(prev.faqs || []), { question: '', answer: '' }],
                          }
                        : prev
                    )
                  }
                  className="h-8 px-3 rounded-lg bg-[#FAF8F5] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 hover:border-[#2A9D8F] text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add FAQ</span>
                </button>
              </div>

              {(editingGuide.faqs || []).length > 0 && (
                <div className="space-y-3 pt-1">
                  {(editingGuide.faqs || []).map((faq, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingGuide((prev) => {
                              if (!prev) return prev;
                              const next = [...(prev.faqs || [])];
                              next[idx] = { ...next[idx], question: val };
                              return { ...prev, faqs: next };
                            });
                          }}
                          placeholder="Question..."
                          className="flex-1 h-9 px-3 rounded-lg bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingGuide((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    faqs: (prev.faqs || []).filter((_, i) => i !== idx),
                                  }
                                : prev
                            )
                          }
                          aria-label="Remove FAQ"
                          className="w-8 h-8 rounded-lg hover:bg-red-50 text-[#64748B] hover:text-[#E63946] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingGuide((prev) => {
                            if (!prev) return prev;
                            const next = [...(prev.faqs || [])];
                            next[idx] = { ...next[idx], answer: val };
                            return { ...prev, faqs: next };
                          });
                        }}
                        placeholder="Clear, direct answer..."
                        className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Dedicated SEO & Media Sidebar */}
          <aside className="xl:col-span-4 space-y-5">
            {/* Publishing Controls: Status & Category */}
            <div className="bg-white dark:bg-[#111C2D] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F1E36] dark:text-white">
                Publishing &amp; Taxonomy
              </h3>

              <div>
                <label className="block text-xs font-bold text-[#64748B] dark:text-slate-400 mb-1.5">
                  Status
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800">
                  {(['Draft', 'Published'] as GuideStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setEditingGuide((prev) => (prev ? { ...prev, status: st } : prev))
                      }
                      className={`h-9 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                        editingGuide.status === st
                          ? st === 'Published'
                            ? 'bg-[#2A9D8F] text-white'
                            : 'bg-[#0F1E36] text-white'
                          : 'text-[#64748B] dark:text-slate-400'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#64748B] dark:text-slate-400 mb-1.5">
                  Category
                </label>
                <select
                  value={editingGuide.category}
                  onChange={(e) =>
                    setEditingGuide((prev) =>
                      prev ? { ...prev, category: e.target.value as GuideCategory } : prev
                    )
                  }
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold text-[#0F1E36] dark:text-white cursor-pointer"
                >
                  {GUIDE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dedicated SEO Panel */}
            <div className="bg-white dark:bg-[#111C2D] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#2A9D8F]">
                SEO Settings
              </h3>

              {/* 1. Custom URL Slug */}
              <div>
                <label className="block text-xs font-bold text-[#0F1E36] dark:text-slate-200 mb-1">
                  1. Custom URL Slug
                </label>
                <div className="flex items-center rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 overflow-hidden">
                  <span className="px-2.5 text-[11px] font-mono text-[#64748B] border-r border-[#E2E8F0] dark:border-slate-700">
                    /guides/
                  </span>
                  <input
                    type="text"
                    value={editingGuide.slug}
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      setEditingGuide((prev) =>
                        prev ? { ...prev, slug: slugifyGuide(e.target.value) } : prev
                      );
                    }}
                    placeholder="custom-url-slug"
                    className="flex-1 h-9 px-2.5 bg-transparent text-xs font-mono font-bold text-[#0F1E36] dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* 2. Meta Title (60-char counter) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-[#0F1E36] dark:text-slate-200">
                    2. Meta Title
                  </label>
                  <span
                    className={`text-[11px] font-mono font-bold tabular-nums ${
                      metaTitleLen > 60
                        ? 'text-[#E63946]'
                        : metaTitleLen >= 35
                        ? 'text-[#2A9D8F]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {metaTitleLen}/60
                  </span>
                </div>
                <input
                  type="text"
                  value={editingGuide.seo.metaTitle}
                  onChange={(e) =>
                    setEditingGuide((prev) =>
                      prev
                        ? { ...prev, seo: { ...prev.seo, metaTitle: e.target.value } }
                        : prev
                    )
                  }
                  placeholder="SEO title shown in Google results..."
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-xs text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                />
              </div>

              {/* 3. Meta Description (155-char counter) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-[#0F1E36] dark:text-slate-200">
                    3. Meta Description
                  </label>
                  <span
                    className={`text-[11px] font-mono font-bold tabular-nums ${
                      metaDescLen > 155
                        ? 'text-[#E63946]'
                        : metaDescLen >= 110
                        ? 'text-[#2A9D8F]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {metaDescLen}/155
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={editingGuide.seo.metaDescription}
                  onChange={(e) =>
                    setEditingGuide((prev) =>
                      prev
                        ? { ...prev, seo: { ...prev.seo, metaDescription: e.target.value } }
                        : prev
                    )
                  }
                  placeholder="Compelling 1–2 sentence search snippet..."
                  className="w-full p-2.5 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-xs text-[#0F1E36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
                />
              </div>

              {/* Live SERP Preview */}
              <div className="p-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  Google Snippet Preview
                </div>
                <div className="text-xs text-[#15803D] dark:text-[#6FD8C8] font-mono truncate">
                  clorzilla.com/guides/{editingGuide.slug || 'your-slug'}
                </div>
                <div className="text-sm font-bold text-[#1D4ED8] dark:text-blue-400 leading-snug line-clamp-1">
                  {editingGuide.seo.metaTitle || editingGuide.title || 'Your Guide Title | Clorzilla'}
                </div>
                <div className="text-xs text-[#475569] dark:text-slate-400 line-clamp-2">
                  {editingGuide.seo.metaDescription ||
                    editingGuide.excerpt ||
                    'Your meta description appears here...'}
                </div>
              </div>
            </div>

            {/* Featured Image Upload with Client-Side WebP Compression */}
            <div className="bg-white dark:bg-[#111C2D] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F1E36] dark:text-white">
                  Featured Image (WebP)
                </h3>
                {editingGuide.featuredImage && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingGuide((prev) => (prev ? { ...prev, featuredImage: '' } : prev))
                    }
                    className="text-[11px] font-bold text-[#E63946] hover:underline cursor-pointer"
                  >
                    Use Auto Cover
                  </button>
                )}
              </div>

              <div className="aspect-[1200/630] rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-900">
                <img
                  src={liveCoverSrc}
                  alt={editingGuide.featuredImageAlt || editingGuide.title || 'Featured preview'}
                  className="w-full h-full object-cover"
                />
              </div>

              <button
                type="button"
                disabled={uploadingWebp}
                onClick={() => imageInputRef.current?.click()}
                className="w-full h-9 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-[#CBD5E1] dark:border-slate-700 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <ImageIcon className="w-4 h-4 text-[#2A9D8F]" />
                <span>
                  {uploadingWebp
                    ? 'Compressing to WebP...'
                    : 'Upload & Auto-Convert to WebP'}
                </span>
              </button>

              {uploadError && (
                <p className="text-[11px] font-bold text-[#E63946]">{uploadError}</p>
              )}

              <div>
                <label className="block text-xs font-bold text-[#64748B] dark:text-slate-400 mb-1">
                  Image Alt Text (Accessibility &amp; SEO)
                </label>
                <input
                  type="text"
                  value={editingGuide.featuredImageAlt}
                  onChange={(e) =>
                    setEditingGuide((prev) =>
                      prev ? { ...prev, featuredImageAlt: e.target.value } : prev
                    )
                  }
                  placeholder="Describe the image clearly..."
                  className="w-full h-9 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-xs text-[#0F1E36] dark:text-white"
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ==================== VIEW A: GUIDES DASHBOARD TABLE ====================
  const publishedCount = guidesDoc.guides.filter((g) => g.status === 'Published').length;
  const draftCount = guidesDoc.guides.length - publishedCount;
  const sitemapXmlSnippet = buildGuidesSitemapSnippet(
    guidesDoc,
    typeof window !== 'undefined' ? window.location.origin : 'https://clorzilla.com'
  );

  return (
    <div className="space-y-5">
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => void handleImportJsonFile(e)}
        className="hidden"
      />

      {/* Dashboard Header & 1-Click Backup / Restore Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#111C2D] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0F1E36] dark:text-white">
            Blog &amp; Guides Manager
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
            {publishedCount} Published · {draftCount} Drafts · Static-first JSON ready for
            Cloudflare Pages &amp; sitemap.xml
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadGuidesJson(guidesDoc)}
            className="h-9 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#2A9D8F]" />
            <span>Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="h-9 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#FFB703]" />
            <span>Restore JSON</span>
          </button>

          <button
            type="button"
            onClick={() => setSitemapModalOpen(true)}
            className="h-9 px-3 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#0F1E36] dark:text-slate-300" />
            <span>Sitemap URLs</span>
          </button>

          {hasCustomChanges && (
            confirmReset ? (
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800">
                <button
                  type="button"
                  onClick={() => {
                    onResetGuidesDoc();
                    setConfirmReset(false);
                    onShowToast('Reset guides to default bundled guides.json');
                  }}
                  className="h-7 px-2 rounded-lg bg-[#E63946] text-white text-[11px] font-bold cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="h-7 px-2 rounded-lg text-[11px] font-bold text-[#64748B] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="h-9 px-3 rounded-xl border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 text-[#64748B] hover:text-[#E63946] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={startCreateGuide}
            className="h-9 px-4 rounded-xl bg-[#E63946] hover:bg-[#D62839] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ New Guide</span>
          </button>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guides by title, slug, or category..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | GuideCategory)}
          aria-label="Filter by category"
          className="h-10 px-3 rounded-xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold cursor-pointer"
        >
          <option value="all">All Categories</option>
          {GUIDE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | GuideStatus)}
          aria-label="Filter by status"
          className="h-10 px-3 rounded-xl bg-white dark:bg-[#111C2D] border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold cursor-pointer"
        >
          <option value="all">All Statuses</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      {/* Guides Table */}
      <div className="bg-white dark:bg-[#111C2D] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] dark:border-slate-800 bg-[#FAF8F5] dark:bg-slate-900/60 text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-4">Title &amp; URL</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] dark:divide-slate-800 text-sm">
              {filteredGuides.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-[#64748B]">
                    No guides match your filters. Click <strong>+ New Guide</strong> to create one.
                  </td>
                </tr>
              ) : (
                filteredGuides.map((guide) => (
                  <tr
                    key={guide.id}
                    className="hover:bg-[#FAF8F5]/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="font-extrabold text-[#0F1E36] dark:text-white leading-snug">
                        {guide.title}
                      </div>
                      <div className="text-xs font-mono text-[#64748B] dark:text-slate-400 mt-0.5 truncate">
                        /guides/{guide.slug} · {guide.readingTimeMinutes} min read
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-xs font-bold text-[#334155] dark:text-slate-200">
                        {guide.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(guide.id)}
                        title="Click to toggle Draft / Published"
                        className={`px-2.5 py-1 rounded-full text-xs font-extrabold cursor-pointer transition-colors ${
                          guide.status === 'Published'
                            ? 'bg-[#2A9D8F]/15 text-[#1F7A6F] dark:text-[#6FD8C8]'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                        }`}
                      >
                        {guide.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-[#64748B] dark:text-slate-400">
                      {guide.updatedAt}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditGuide(guide)}
                          title="Edit Guide"
                          className="h-8 px-2.5 rounded-lg bg-[#FAF8F5] dark:bg-slate-800 hover:bg-[#0F1E36] hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenLiveGuide(guide.slug)}
                          title="Live Preview"
                          className="h-8 px-2.5 rounded-lg bg-[#FAF8F5] dark:bg-slate-800 hover:bg-[#2A9D8F] hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Preview</span>
                        </button>

                        {confirmDeleteId === guide.id ? (
                          <span className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteGuide(guide.id)}
                              className="h-8 px-2 rounded-lg bg-[#E63946] text-white text-xs font-bold cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-8 px-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-bold cursor-pointer"
                            >
                              No
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(guide.id)}
                            title="Delete Guide"
                            aria-label={`Delete ${guide.title}`}
                            className="w-8 h-8 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 text-[#64748B] hover:text-[#E63946] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sitemap XML Modal */}
      {sitemapModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Published Guides Sitemap URLs"
          className="fixed inset-0 z-50 bg-[#0F1E36]/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-[#0F1E36] dark:text-white">
                  Sitemap XML Entries ({publishedCount} Published Guides)
                </h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Also auto-generated into <code>public/sitemap.xml</code> whenever you run the
                  sitemap script after saving <code>src/data/guides.json</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSitemapModalOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-[#0F1E36] text-slate-100 text-xs font-mono overflow-x-auto max-h-72">
              {sitemapXmlSnippet}
            </pre>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(sitemapXmlSnippet);
                  setCopiedSitemap(true);
                  window.setTimeout(() => setCopiedSitemap(false), 1800);
                }}
                className="h-9 px-4 rounded-xl bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedSitemap ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedSitemap ? 'Copied XML!' : 'Copy Sitemap Entries'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSitemapModalOpen(false)}
                className="h-9 px-4 rounded-xl border border-[#CBD5E1] dark:border-slate-700 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
