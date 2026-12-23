/**
 * Bíblia Húngara Traduzida · Com as Notas de Károli Gáspár (1590)
 * Lógica da Aplicação SPA — Offline First, Foco na Tradução Formal Português-BR (ACF)
 */

const App = {
  activeTab: 'indice',
  selectedTestament: 'all', // 'all' | 'AT' | 'NT'
  bookSearchQuery: '',
  nameSearchQuery: '',
  chapterPickerBookId: null,

  async init() {
    await Store.init();
    this.bindEvents();
    this.updateViewModeButton();

    const hash = window.location.hash.replace('#', '') || 'indice';
    this.switchTab(hash, false);
  },

  bindEvents() {
    // Abas de navegação inferior
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.switchTab(tab);
      });
    });

    // Logo no Header leva para índice
    document.getElementById('header-brand-link')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.switchTab('indice');
    });

    // Alternar modo de visualização (Português / Bilingue / Húngaro)
    document.getElementById('btn-mode-toggle')?.addEventListener('click', () => {
      Store.toggleViewMode();
      this.updateViewModeButton();
      if (this.activeTab === 'leitura') {
        this.renderReading();
      }
    });

    // Ajuste de fonte no header
    document.getElementById('btn-font-toggle')?.addEventListener('click', () => {
      Store.cycleFontSize();
    });

    // Fechar modal
    document.getElementById('btn-close-modal')?.addEventListener('click', () => {
      this.closeModal();
    });

    document.getElementById('note-modal-overlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'note-modal-overlay') {
        this.closeModal();
      }
    });

    // Escuta mudanças de hash na URL
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && hash !== this.activeTab) {
        this.switchTab(hash, false);
      }
    });
  },

  updateViewModeButton() {
    const lbl = document.getElementById('label-view-mode');
    if (lbl) {
      lbl.innerText = Store.getViewModeLabel();
    }
  },

  switchTab(tab, updateHash = true) {
    if (!['indice', 'leitura', 'nomes', 'busca', 'sobre'].includes(tab)) {
      tab = 'indice';
    }
    this.activeTab = tab;
    Store.activeTab = tab;

    if (updateHash) {
      window.location.hash = tab;
    }

    document.querySelectorAll('.nav-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (tab === 'indice') this.renderIndex();
    else if (tab === 'leitura') this.renderReading();
    else if (tab === 'nomes') this.renderNames();
    else if (tab === 'busca') this.renderSearch();
    else if (tab === 'sobre') this.renderAbout();
  },

  /* ==========================================================================
     TELA 1: ÍNDICE DE LIVROS
     ========================================================================== */
  renderIndex() {
    const main = document.getElementById('main-content');
    const catalog = Store.catalog;
    if (!catalog) {
      main.innerHTML = `<div style="text-align:center; padding: 60px 20px;">Carregando livros...</div>`;
      return;
    }

    let filteredBooks = catalog.books;
    if (this.selectedTestament !== 'all') {
      filteredBooks = filteredBooks.filter(b => b.testament === this.selectedTestament);
    }
    if (this.bookSearchQuery.trim()) {
      const q = this.bookSearchQuery.toLowerCase().trim();
      filteredBooks = filteredBooks.filter(b =>
        b.name.toLowerCase().includes(q) ||
        b.nameHu.toLowerCase().includes(q) ||
        b.abbrev.toLowerCase().includes(q)
      );
    }

    let html = `
      <section class="index-hero">
        <div class="hero-tag">EDIÇÃO HISTÓRICA REFORMADA DE 1590</div>
        <h1 class="hero-title">Bíblia Húngara Traduzida</h1>
        <p class="hero-desc">O texto da célebre Vizsolyi Biblia de Károli Gáspár traduzido para o português (estilo formal ACF), mantendo o aparato integral de todas as 82.325 notas e referências cruzadas.</p>
        <div class="hero-stats">
          <div class="stat-item">
            <span class="stat-val">66</span>
            <span class="stat-lbl">Livros</span>
          </div>
          <div class="stat-item">
            <span class="stat-val">31.171</span>
            <span class="stat-lbl">Versículos</span>
          </div>
          <div class="stat-item">
            <span class="stat-val">82.325</span>
            <span class="stat-lbl">Notas Cruzadas</span>
          </div>
        </div>
      </section>

      <!-- Barra de Pesquisa de Livros -->
      <div class="book-search-box">
        <span class="material-symbols-outlined book-search-icon">search</span>
        <input type="text" class="book-search-input" id="input-book-search"
          placeholder="Pesquisar livro em português ou húngaro (ex: Mateus, Máté, Gênesis, Romanos)..."
          value="${this.escapeHtml(this.bookSearchQuery)}" />
      </div>

      <!-- Filtros de Testamento -->
      <div class="testament-tabs">
        <button class="testament-btn ${this.selectedTestament === 'all' ? 'active' : ''}" data-t="all">Todos os Livros (66)</button>
        <button class="testament-btn ${this.selectedTestament === 'AT' ? 'active' : ''}" data-t="AT">Antigo Testamento (39)</button>
        <button class="testament-btn ${this.selectedTestament === 'NT' ? 'active' : ''}" data-t="NT">Novo Testamento (27)</button>
      </div>

      <!-- Grade de Livros -->
      <div class="books-grid">
    `;

    for (const b of filteredBooks) {
      html += `
        <div class="book-card" data-id="${b.id}">
          <div class="book-card-header">
            <span class="book-name-pt">${b.name}</span>
            <span class="book-abbrev">${b.abbrev.toUpperCase()}</span>
          </div>
          <div class="book-name-hu">${b.nameHu} (Húngaro)</div>
          <div class="book-meta">
            <span>${b.totalChapters} ${b.totalChapters === 1 ? 'capítulo' : 'capítulos'}</span>
            <span>${b.versesCount} versos · ${b.notesCount} notas</span>
          </div>
        </div>
      `;
    }

    html += `</div>`;
    main.innerHTML = html;

    const inputSearch = document.getElementById('input-book-search');
    if (inputSearch) {
      inputSearch.addEventListener('input', (e) => {
        this.bookSearchQuery = e.target.value;
        this.renderIndex();
      });
    }

    document.querySelectorAll('.testament-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.selectedTestament = btn.dataset.t;
        this.renderIndex();
      });
    });

    document.querySelectorAll('.book-card').forEach(card => {
      card.addEventListener('click', () => {
        const bookId = card.dataset.id;
        this.openChapterPicker(bookId);
      });
    });
  },

  /* ==========================================================================
     SELETOR DE CAPÍTULOS (MODAL)
     ========================================================================== */
  openChapterPicker(bookId) {
    const bookSummary = Store.getBookSummary(bookId);
    if (!bookSummary) return;

    this.chapterPickerBookId = bookId;
    const modalEyebrow = document.getElementById('modal-eyebrow');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    modalEyebrow.innerText = 'SELECIONE O CAPÍTULO';
    modalTitle.innerText = `${bookSummary.name} (${bookSummary.nameHu})`;

    let html = `<div class="chapters-picker-grid">`;
    for (let c = 1; c <= bookSummary.totalChapters; c++) {
      const isCurrent = (bookId === Store.currentBookId && c === Store.currentChapter);
      html += `
        <button class="chapter-picker-btn ${isCurrent ? 'active' : ''}" data-ch="${c}">${c}</button>
      `;
    }
    html += `</div>`;

    modalBody.innerHTML = html;
    this.openModal();

    modalBody.querySelectorAll('.chapter-picker-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const ch = parseInt(btn.dataset.ch, 10);
        this.closeModal();
        Store.setCurrentBook(bookId, ch);
        this.switchTab('leitura');
      });
    });
  },

  /* ==========================================================================
     TELA 2: LEITURA BÍBLICA
     ========================================================================== */
  async renderReading() {
    const main = document.getElementById('main-content');
    main.innerHTML = `<div style="text-align:center; padding: 60px 20px;">Carregando capítulo...</div>`;

    const book = await Store.loadBook(Store.currentBookId);
    if (!book) {
      main.innerHTML = `<div style="text-align:center; padding: 60px 20px;">Livro não encontrado.</div>`;
      return;
    }

    const ch = Store.currentChapter;
    const verses = book.chapters[ch] || [];
    const prevDisabled = (ch <= 1) ? 'disabled' : '';
    const nextDisabled = (ch >= book.totalChapters) ? 'disabled' : '';

    let html = `
      <!-- Toolbar Superior de Navegação -->
      <div class="reader-toolbar">
        <button class="nav-arrow-btn" id="btn-prev-chap" ${prevDisabled} title="Capítulo Anterior">
          <span class="material-symbols-outlined">chevron_left</span>
        </button>

        <div class="reader-chapter-pill" id="btn-chapter-picker">
          <span class="reader-book-title">${book.name}</span>
          <span class="reader-ch-num">${ch}</span>
          <span class="material-symbols-outlined" style="font-size: 16px;">arrow_drop_down</span>
        </div>

        <button class="nav-arrow-btn" id="btn-next-chap" ${nextDisabled} title="Próximo Capítulo">
          <span class="material-symbols-outlined">chevron_right</span>
        </button>
      </div>

      <!-- Título Editorial do Capítulo -->
      <div class="chapter-header">
        <span class="chapter-badge">BÍBLIA HÚNGARA TRADUZIDA (ACF)</span>
        <h1 class="chapter-title-pt">${book.name} ${ch}</h1>
        <p class="chapter-title-hu">Texto Original Húngaro: ${book.nameHu} ${ch}. Fejezet · Károli Gáspár (1590)</p>
      </div>

      <!-- Lista de Versículos -->
      <div class="verses-container">
    `;

    for (const v of verses) {
      const hasNotes = v.notes && v.notes.length > 0;
      const notesCount = hasNotes ? v.notes.length : 0;

      html += `
        <article class="verse-item" id="verse-${v.n}" data-v="${v.n}">
          <div>
            <span class="verse-num-badge">${v.n}</span>
      `;

      // 1. Modo Português (Texto bíblico formal principal)
      if (Store.viewMode === 'portuguese' || Store.viewMode === 'bilingual') {
        html += `<span class="verse-text-pt">${this.escapeHtml(v.t_pt)}</span>`;
      }

      // 2. Modo Bilingue (adiciona o original húngaro logo abaixo com destaque sutil)
      if (Store.viewMode === 'bilingual') {
        html += `
          <div class="verse-text-hu-sub">
            <span class="badge-hu-pill">HÚNGARO 1590</span>
            <span>${this.escapeHtml(v.t_hu)}</span>
          </div>
        `;
      }

      // 3. Modo Somente Húngaro
      if (Store.viewMode === 'hungarian') {
        html += `<span class="verse-text-pt">${this.escapeHtml(v.t_hu)}</span>`;
      }

      html += `</div>`;

      // Badge com as notas da Bíblia Húngara mantidas
      if (hasNotes) {
        html += `
          <button class="verse-notes-badge" data-v="${v.n}">
            <span class="material-symbols-outlined" style="font-size: 14px;">bookmark</span>
            <span>${notesCount} ${notesCount === 1 ? 'nota de referência' : 'notas da Bíblia Húngara'}</span>
          </button>
        `;
      }

      html += `</article>`;
    }

    html += `</div>`;
    main.innerHTML = html;

    // Navegação de capítulos
    document.getElementById('btn-prev-chap')?.addEventListener('click', () => {
      if (ch > 1) {
        Store.setCurrentChapter(ch - 1);
        this.renderReading();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.getElementById('btn-next-chap')?.addEventListener('click', () => {
      if (ch < book.totalChapters) {
        Store.setCurrentChapter(ch + 1);
        this.renderReading();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.getElementById('btn-chapter-picker')?.addEventListener('click', () => {
      this.openChapterPicker(Store.currentBookId);
    });

    // Abrir notas ao clicar no badge
    main.querySelectorAll('.verse-notes-badge').forEach(badge => {
      badge.addEventListener('click', () => {
        const vNum = parseInt(badge.dataset.v, 10);
        this.openNotesModal(book, ch, vNum);
      });
    });
  },

  /* ==========================================================================
     MODAL DE NOTAS DA BÍBLIA HÚNGARA (JEGYZETEK)
     ========================================================================== */
  async openNotesModal(book, ch, verseNum) {
    const verses = book.chapters[ch] || [];
    const vObj = verses.find(v => v.n === verseNum);
    if (!vObj || !vObj.notes) return;

    const modalEyebrow = document.getElementById('modal-eyebrow');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    modalEyebrow.innerText = 'APARATO DE NOTAS DA BÍBLIA HÚNGARA (1590)';
    modalTitle.innerText = `${book.name} ${ch}:${verseNum}`;

    let html = `
      <div style="margin-bottom: 14px; padding: 12px; background: var(--color-surface-container); border-radius: 8px;">
        <div style="font-family: var(--font-serif-display); font-size: 16px; font-weight: 600; color: var(--color-on-surface); margin-bottom: 6px;">
          ${this.escapeHtml(vObj.t_pt)}
        </div>
        <div style="font-size: 13px; color: var(--color-on-surface-variant); font-style: italic;">
          Original de Károli Gáspár: ${this.escapeHtml(vObj.t_hu)}
        </div>
      </div>
      <div style="font-size: 12px; font-weight: 700; color: var(--color-gold-accent); text-transform: uppercase; margin-bottom: 8px;">
        ${vObj.notes.length} ${vObj.notes.length === 1 ? 'Passagem Relacionada nas Notas' : 'Passagens Relacionadas nas Notas'}:
      </div>
    `;

    for (let i = 0; i < vObj.notes.length; i++) {
      const note = vObj.notes[i];
      const target = note.target;

      html += `
        <div class="note-ref-card">
          <div class="note-ref-header">
            <div>
              <span class="note-ref-badge-pt">${this.escapeHtml(note.refPt || note.refHu)}</span>
              <span class="note-ref-orig-hu">[Nota original: ${this.escapeHtml(note.refHu)}]</span>
            </div>
      `;

      if (target) {
        html += `
          <button class="note-jump-btn" data-book="${target.bookId}" data-ch="${target.ch}" data-v="${target.v}">
            <span>Ir para ${target.bookPt} ${target.ch}:${target.v}</span>
            <span class="material-symbols-outlined" style="font-size: 13px;">open_in_new</span>
          </button>
        `;
      }

      html += `</div>`;

      // Exibe o texto em português ACF do versículo referenciado diretamente no card!
      if (target && target.textPt) {
        html += `
          <div class="note-preview-text">
            "${this.escapeHtml(target.textPt)}"
          </div>
        `;
      }

      html += `</div>`;
    }

    modalBody.innerHTML = html;
    this.openModal();

    modalBody.querySelectorAll('.note-jump-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetBookId = btn.dataset.book;
        const targetCh = parseInt(btn.dataset.ch, 10);
        const targetV = parseInt(btn.dataset.v, 10);

        this.closeModal();
        Store.setCurrentBook(targetBookId, targetCh);
        this.switchTab('leitura');

        setTimeout(() => {
          const el = document.getElementById(`verse-${targetV}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.style.backgroundColor = 'var(--color-primary-container)';
            setTimeout(() => {
              el.style.backgroundColor = '';
            }, 2500);
          }
        }, 300);
      });
    });
  },

  /* ==========================================================================
     TELA 3: CONCORDÂNCIA DE NOMES BÍBLICOS (NÉVMUTATÓ)
     ========================================================================== */
  async renderNames() {
    const main = document.getElementById('main-content');
    main.innerHTML = `<div style="text-align:center; padding: 60px 20px;">Carregando Concordância de Nomes...</div>`;

    const names = await Store.loadNamesIndex();
    if (!names || names.length === 0) {
      main.innerHTML = `<div style="text-align:center; padding: 60px 20px;">Nenhum verbete carregado.</div>`;
      return;
    }

    let filtered = names;
    if (this.nameSearchQuery.trim()) {
      const q = this.nameSearchQuery.toLowerCase().trim();
      filtered = filtered.filter(n =>
        (n.name && n.name.toLowerCase().includes(q)) ||
        (n.namePt && n.namePt.toLowerCase().includes(q)) ||
        (n.displayName && n.displayName.toLowerCase().includes(q))
      );
    }

    let html = `
      <section class="names-hero">
        <div class="index-hero" style="margin-bottom: 14px;">
          <div class="hero-tag">CONCORDÂNCIA HISTÓRICA DA BÍBLIA HÚNGARA (1590)</div>
          <h1 class="hero-title">Concordância de Nomes</h1>
          <p class="hero-desc">O índice onomástico original (Névmutató) de 500 nomes bíblicos preservado com todas as suas ocorrências na Escritura Sagrada.</p>
        </div>

        <div class="book-search-box">
          <span class="material-symbols-outlined book-search-icon">person_search</span>
          <input type="text" class="book-search-input" id="input-name-search"
            placeholder="Pesquisar personagem ou lugar bíblico (ex: Ábrahám, Dávid, Mózes, Jézus, Pál)..."
            value="${this.escapeHtml(this.nameSearchQuery)}" />
        </div>
      </section>

      <div class="names-list">
    `;

    for (let i = 0; i < filtered.length; i++) {
      const item = filtered[i];
      html += `
        <div class="name-entry-card" data-idx="${i}">
          <div class="name-entry-header">
            <span class="name-entry-title">${this.escapeHtml(item.displayName || item.name)}</span>
            <span class="name-entry-count">${item.occurrences} ocorrências</span>
          </div>
          <div class="name-details" id="name-detail-${i}" style="display: none;">
            <div style="font-size: 12px; color: var(--color-on-surface-variant); margin-bottom: 6px;">
              Clique em uma passagem para ler o texto:
            </div>
      `;

      for (const r of item.references) {
        for (const v of r.verses) {
          html += `
            <span class="name-ref-item" data-book="${r.bookId}" data-ch="${r.ch}" data-v="${v}">
              ${r.bookPt} ${r.ch}:${v}
            </span>
          `;
        }
      }

      html += `</div></div>`;
    }

    html += `</div>`;
    main.innerHTML = html;

    const inputName = document.getElementById('input-name-search');
    if (inputName) {
      inputName.addEventListener('input', (e) => {
        this.nameSearchQuery = e.target.value;
        this.renderNames();
      });
    }

    main.querySelectorAll('.name-entry-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('name-ref-item')) {
          const bId = e.target.dataset.book;
          const ch = parseInt(e.target.dataset.ch, 10);
          const v = parseInt(e.target.dataset.v, 10);
          Store.setCurrentBook(bId, ch);
          this.switchTab('leitura');
          setTimeout(() => {
            const el = document.getElementById(`verse-${v}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 300);
          return;
        }

        const idx = card.dataset.idx;
        const det = document.getElementById(`name-detail-${idx}`);
        if (det) {
          det.style.display = det.style.display === 'none' ? 'block' : 'none';
        }
      });
    });
  },

  /* ==========================================================================
     TELA 4: BUSCA
     ========================================================================== */
  renderSearch() {
    const main = document.getElementById('main-content');

    let html = `
      <section class="search-container">
        <div class="index-hero" style="margin-bottom: 10px;">
          <div class="hero-tag">PESQUISA INTEGRADA OFFLINE</div>
          <h1 class="hero-title">Busca nas Escrituras</h1>
          <p class="hero-desc">Pesquise termos na tradução formal em português (ACF) ou no texto húngaro original.</p>
        </div>

        <div class="search-input-box">
          <input type="text" class="search-field" id="input-global-search"
            placeholder="Digite palavra ou frase (ex: amor, luz, fé, graça, justiça)..." />
          <button class="search-btn" id="btn-run-search">
            <span class="material-symbols-outlined">search</span>
            <span>Buscar</span>
          </button>
        </div>

        <div id="search-results-box" class="search-results-list">
          <div style="text-align: center; color: var(--color-on-surface-variant); padding: 40px 0; font-style: italic;">
            Digite um termo acima para buscar nos versículos do livro atual e nas notas.
          </div>
        </div>
      </section>
    `;

    main.innerHTML = html;

    const runSearch = async () => {
      const q = document.getElementById('input-global-search').value.toLowerCase().trim();
      const resultsBox = document.getElementById('search-results-box');
      if (!q || q.length < 2) {
        resultsBox.innerHTML = `<div style="text-align: center; padding: 20px;">Por favor, digite ao menos 2 letras.</div>`;
        return;
      }

      resultsBox.innerHTML = `<div style="text-align: center; padding: 20px;">Pesquisando...</div>`;

      const curBook = await Store.loadBook(Store.currentBookId);
      const results = [];

      if (curBook && curBook.chapters) {
        for (const [chNum, vList] of Object.entries(curBook.chapters)) {
          for (const v of vList) {
            const matchPt = v.t_pt && v.t_pt.toLowerCase().includes(q);
            const matchHu = v.t_hu && v.t_hu.toLowerCase().includes(q);
            if (matchPt || matchHu) {
              results.push({
                bookId: curBook.id,
                bookPt: curBook.name,
                bookHu: curBook.nameHu,
                ch: parseInt(chNum, 10),
                v: v.n,
                textPt: v.t_pt,
                textHu: v.t_hu
              });
            }
          }
        }
      }

      if (results.length === 0) {
        resultsBox.innerHTML = `<div style="text-align: center; padding: 30px; color: var(--color-on-surface-variant);">Nenhum resultado encontrado em ${curBook.name} para "<strong>${this.escapeHtml(q)}</strong>".</div>`;
        return;
      }

      let resHtml = `<div style="font-size: 13px; font-weight: 700; color: var(--color-primary-light); margin-bottom: 8px;">Encontradas ${results.length} ocorrências em ${curBook.name}:</div>`;

      for (const r of results) {
        resHtml += `
          <div class="search-result-card" data-book="${r.bookId}" data-ch="${r.ch}" data-v="${r.v}">
            <div class="search-result-ref">${r.bookPt} ${r.ch}:${r.v}</div>
            <div class="search-result-text" style="font-family: var(--font-serif-display); font-size: 15px; margin-bottom: 4px;">${this.highlightMatch(r.textPt, q)}</div>
            <div class="search-result-text" style="font-size: 12px; color: var(--color-on-surface-variant); font-style: italic;">Original Húngaro: ${this.highlightMatch(r.textHu, q)}</div>
          </div>
        `;
      }

      resultsBox.innerHTML = resHtml;

      resultsBox.querySelectorAll('.search-result-card').forEach(card => {
        card.addEventListener('click', () => {
          const bId = card.dataset.book;
          const ch = parseInt(card.dataset.ch, 10);
          const v = parseInt(card.dataset.v, 10);
          Store.setCurrentBook(bId, ch);
          this.switchTab('leitura');
          setTimeout(() => {
            const el = document.getElementById(`verse-${v}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 300);
        });
      });
    };

    document.getElementById('btn-run-search')?.addEventListener('click', runSearch);
    document.getElementById('input-global-search')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runSearch();
    });
  },

  /* ==========================================================================
     TELA 5: SOBRE
     ========================================================================== */
  renderAbout() {
    const main = document.getElementById('main-content');
    const isDark = Store.themeMode === 'dark';

    let html = `
      <section style="max-width: 720px; margin: 0 auto;">
        <img src="img/karoli_seal.png" alt="Selo da Bíblia Húngara" class="about-hero-seal" />

        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="font-family: var(--font-serif-display); font-size: 28px; font-weight: 700; color: var(--color-on-surface);">Bíblia Húngara Traduzida</h1>
          <p style="font-size: 15px; color: var(--color-primary-light); font-weight: 600;">Com as Notas e Referências de Károli Gáspár (1590)</p>
          <p style="font-size: 13px; color: var(--color-on-surface-variant); margin-top: 4px;">Tradução Formal em Português-BR (ACF) · 100% Livre e Gratuito</p>
        </div>

        <div class="about-section">
          <h2 class="about-section-title">
            <span class="material-symbols-outlined">menu_book</span>
            <span>A Tradução para Português-BR (Estilo Formal ACF)</span>
          </h2>
          <p class="about-p">
            O texto bíblico deste aplicativo está integralmente traduzido para o <strong>português do Brasil</strong> em estilo clássico formal, seguindo o padrão da <strong>Almeida Corrigida Fiel (ACF)</strong>, a qual compartilha da mesma base textual histórica (o Texto Massorético hebraico no Antigo Testamento e o <em>Textus Receptus</em> grego no Novo Testamento) que fundamentou a célebre tradução magiar de 1590.
          </p>
          <p class="about-p">
            Todos os 66 livros e os 31.171 versículos foram harmonizados e alinhados, permitindo uma leitura primorosa em língua portuguesa com a máxima fidelidade exegética.
          </p>
        </div>

        <div class="about-section">
          <h2 class="about-section-title">
            <span class="material-symbols-outlined">bookmarks</span>
            <span>O Aparato Integral das 82.325 Notas</span>
          </h2>
          <p class="about-p">
            O diferencial sublime desta obra reside na preservação absoluta das <strong>82.325 notas e referências cruzadas</strong> originais da Bíblia Húngara de 1590.
          </p>
          <p class="about-p">
            Cada nota foi convertida com seus destinos canônicos em português, permitindo ao leitor visualizar o texto do versículo relacionado imediatamente na tela de notas ou navegar diretamente para qualquer passagem correlata através de um simples toque.
          </p>
        </div>

        <div class="about-section">
          <h2 class="about-section-title">
            <span class="material-symbols-outlined">history_edu</span>
            <span>Károli Gáspár e a Bíblia de Vizsoly</span>
          </h2>
          <p class="about-p">
            <strong>Károli Gáspár</strong> (c. 1529 – 1591) foi o grande pastor e teólogo reformado que chefiou a tradução da primeira Bíblia completa para o húngaro, impressa em Vizsoly pelo tipógrafo Bálint Mantskovit entre 1589 e 1590. Seu trabalho monumental salvaguardou e unificou a língua húngara durante os anos de invasão e crise na Europa Central.
          </p>
          <div class="about-quote">
            "Károli Gáspár gönci református prédikátor fordította le először magyar nyelvre a teljes Bibliát 1590-ben."
          </div>
        </div>

        <div class="about-section">
          <h2 class="about-section-title">
            <span class="material-symbols-outlined">settings</span>
            <span>Opções de Leitura e Aparência</span>
          </h2>
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px dashed var(--color-outline-variant);">
            <span>Tema Visual</span>
            <button class="testament-btn" id="btn-toggle-theme">
              ${isDark ? '🌙 Modo Escuro (Ativo)' : '☀️ Modo Pergaminho Claro'}
            </button>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0;">
            <span>Tamanho do Texto Bíblico</span>
            <button class="testament-btn" id="btn-about-font">
              Ajustar Fonte (AA)
            </button>
          </div>
        </div>

        <div style="text-align: center; padding: 20px 0; font-size: 12px; color: var(--color-on-surface-variant);">
          <p>Bíblia Húngara Traduzida com Notas · Károli Gáspár (1590) & ACF</p>
          <p style="margin-top: 4px;">100% Livre e Gratuito · Sem Monetização · Uso Educacional e Eclesiástico</p>
          <p style="margin-top: 4px; font-style: italic;">Soli Deo Gloria</p>
        </div>
      </section>
    `;

    main.innerHTML = html;

    document.getElementById('btn-toggle-theme')?.addEventListener('click', () => {
      Store.toggleTheme();
      this.renderAbout();
    });

    document.getElementById('btn-about-font')?.addEventListener('click', () => {
      Store.cycleFontSize();
    });
  },

  /* ==========================================================================
     CONTROLE DO MODAL
     ========================================================================== */
  openModal() {
    const overlay = document.getElementById('note-modal-overlay');
    if (overlay) overlay.style.display = 'flex';
  },

  closeModal() {
    const overlay = document.getElementById('note-modal-overlay');
    if (overlay) overlay.style.display = 'none';
  },

  handleHardwareBack() {
    const overlay = document.getElementById('note-modal-overlay');
    if (overlay && overlay.style.display !== 'none') {
      this.closeModal();
      return true;
    }
    if (this.activeTab !== 'indice') {
      this.switchTab('indice');
      return true;
    }
    return false;
  },

  /* ==========================================================================
     UTILITÁRIOS
     ========================================================================== */
  escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },

  highlightMatch(text, query) {
    if (!text || !query) return this.escapeHtml(text);
    const escaped = this.escapeHtml(text);
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return escaped.replace(regex, '<mark style="background:#fce08b; color:#182f23; border-radius:2px; padding:0 2px;">$1</mark>');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

(typeof window !== 'undefined' ? window : globalThis).App = App;
