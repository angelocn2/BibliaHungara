/**
 * Bíblia Húngara Traduzida · Com as Notas de Károli Gáspár (1590)
 * Gerenciador de Dados e Estado Local — 100% Offline First & Sem Monetização
 */

const Store = {
  catalog: null,
  booksMap: new Map(), // id -> book summary
  loadedBooks: new Map(), // id -> full book object
  namesIndex: null,
  currentBookId: 'mat', // Padrão: Evangelho de Mateus
  currentChapter: 1,
  activeTab: 'indice', // 'indice' | 'leitura' | 'nomes' | 'busca' | 'sobre'
  viewMode: 'portuguese', // 'portuguese' | 'bilingual' | 'hungarian'
  fontSizeOffset: 0, // -1, 0, 1, 2
  themeMode: 'light', // 'light' | 'dark'
  bookmarks: new Set(),

  async init() {
    // 1. Carregar preferências do localStorage
    try {
      const savedBookId = localStorage.getItem('bh_book_id');
      if (savedBookId) this.currentBookId = savedBookId;

      const savedChapter = localStorage.getItem('bh_chapter');
      if (savedChapter) this.currentChapter = parseInt(savedChapter, 10) || 1;

      const savedViewMode = localStorage.getItem('bh_view_mode');
      if (savedViewMode) this.viewMode = savedViewMode;

      const savedFont = localStorage.getItem('bh_font_size');
      if (savedFont !== null) this.fontSizeOffset = parseInt(savedFont, 10) || 0;

      const savedTheme = localStorage.getItem('bh_theme');
      if (savedTheme) this.themeMode = savedTheme;

      const savedBookmarks = localStorage.getItem('bh_bookmarks');
      if (savedBookmarks) {
        this.bookmarks = new Set(JSON.parse(savedBookmarks));
      }
    } catch (e) {
      console.warn('LocalStorage indisponível:', e);
    }

    this.applyTheme();
    this.applyFontSize();

    // 2. Fetch resiliente para WebViewAssetLoader
    const tryFetch = async (primary, fallback) => {
      try {
        const r = await fetch(primary);
        if (r.ok) return await r.json();
      } catch (e) {}
      if (fallback) {
        const r2 = await fetch(fallback);
        if (r2.ok) return await r2.json();
      }
      throw new Error(`Falha ao buscar: ${primary}`);
    };

    // 3. Carregar Catálogo Mestre dos 66 Livros
    try {
      this.catalog = await tryFetch('data/catalog.json', '../data/catalog.json');
      if (this.catalog && this.catalog.books) {
        for (const b of this.catalog.books) {
          this.booksMap.set(b.id, b);
        }
      }
    } catch (e) {
      console.error('Erro ao carregar catálogo:', e);
    }

    // 4. Carregar livro inicial
    await this.loadBook(this.currentBookId);
  },

  async loadBook(bookId) {
    if (!bookId) bookId = 'mat';
    if (this.loadedBooks.has(bookId)) {
      return this.loadedBooks.get(bookId);
    }

    const tryFetch = async (primary, fallback) => {
      try {
        const r = await fetch(primary);
        if (r.ok) return await r.json();
      } catch (e) {}
      if (fallback) {
        const r2 = await fetch(fallback);
        if (r2.ok) return await r2.json();
      }
      return null;
    };

    try {
      const bookData = await tryFetch(
        `data/books/${bookId}.json`,
        `../data/books/${bookId}.json`
      );
      if (bookData) {
        this.loadedBooks.set(bookId, bookData);
        return bookData;
      }
    } catch (e) {
      console.error(`Erro ao carregar livro ${bookId}:`, e);
    }
    return null;
  },

  async loadNamesIndex() {
    if (this.namesIndex) return this.namesIndex;
    try {
      const r = await fetch('data/names_index.json');
      if (r.ok) {
        this.namesIndex = await r.json();
        return this.namesIndex;
      }
    } catch (e) {
      console.error('Erro ao carregar índice de nomes:', e);
    }
    return [];
  },

  getCurrentBook() {
    return this.loadedBooks.get(this.currentBookId) || null;
  },

  getBookSummary(id) {
    return this.booksMap.get(id) || null;
  },

  setCurrentBook(bookId, chapter = 1) {
    this.currentBookId = bookId;
    this.currentChapter = chapter;
    try {
      localStorage.setItem('bh_book_id', bookId);
      localStorage.setItem('bh_chapter', chapter.toString());
    } catch (e) {}
  },

  setCurrentChapter(ch) {
    this.currentChapter = ch;
    try {
      localStorage.setItem('bh_chapter', ch.toString());
    } catch (e) {}
  },

  toggleViewMode() {
    // Cicla: portuguese -> bilingual -> hungarian -> portuguese
    if (this.viewMode === 'portuguese') {
      this.viewMode = 'bilingual';
    } else if (this.viewMode === 'bilingual') {
      this.viewMode = 'hungarian';
    } else {
      this.viewMode = 'portuguese';
    }
    try {
      localStorage.setItem('bh_view_mode', this.viewMode);
    } catch (e) {}
    return this.viewMode;
  },

  getViewModeLabel() {
    if (this.viewMode === 'portuguese') return 'Português';
    if (this.viewMode === 'bilingual') return 'Bilingue';
    return 'Húngaro';
  },

  toggleTheme() {
    this.themeMode = this.themeMode === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem('bh_theme', this.themeMode);
    } catch (e) {}
    this.applyTheme();
    return this.themeMode;
  },

  applyTheme() {
    if (this.themeMode === 'dark') {
      document.body.classList.add('theme-dark');
    } else {
      document.body.classList.remove('theme-dark');
    }
  },

  toggleBookmark(ref) {
    if (this.bookmarks.has(ref)) {
      this.bookmarks.delete(ref);
    } else {
      this.bookmarks.add(ref);
    }
    try {
      localStorage.setItem('bh_bookmarks', JSON.stringify([...this.bookmarks]));
    } catch (e) {}
    return this.bookmarks.has(ref);
  },

  isBookmarked(ref) {
    return this.bookmarks.has(ref);
  },

  cycleFontSize() {
    this.fontSizeOffset = (this.fontSizeOffset + 1) % 3; // 0, 1, 2
    try {
      localStorage.setItem('bh_font_size', this.fontSizeOffset.toString());
    } catch (e) {}
    this.applyFontSize();
  },

  applyFontSize() {
    const root = document.documentElement;
    let mainSize = 19;
    let mainLine = 31;
    let subSize = 15;
    let subLine = 24;

    if (this.fontSizeOffset === 1) {
      mainSize = 22;
      mainLine = 35;
      subSize = 17;
      subLine = 27;
    } else if (this.fontSizeOffset === 2) {
      mainSize = 25;
      mainLine = 39;
      subSize = 19;
      subLine = 30;
    }

    root.style.setProperty('--primary-scripture-size', `${mainSize}px`);
    root.style.setProperty('--primary-scripture-line', `${mainLine}px`);
    root.style.setProperty('--secondary-scripture-size', `${subSize}px`);
    root.style.setProperty('--secondary-scripture-line', `${subLine}px`);
  }
};

(typeof window !== 'undefined' ? window : globalThis).Store = Store;
