import { html } from 'https://cdn.jsdelivr.net/npm/lit-html@3/+esm';
import { loadAllPokemon } from '../data/pokeService.js';
import { getCustomPokemon } from '../data/localDex.js';
import { logout } from '../data/authService.js';

const homeTemplate = (state, handlers) => html`
  <header>
    <div class="hero-text">
      <h1>PokéDex</h1>
      <p>PokéAPI данни + локален CRUD слой</p>
      <div class="hero-actions">
        <button class="pill-button primary" @click=${handlers.openCreate}>Добави покемон</button>
      </div>
    </div>
    ${renderAuthControls(state.user, handlers)}
  </header>

  <section>
    ${renderFilters(state, handlers)}
    <div class="section-header">
      <p class="section-title">All Pokémon</p>
      ${state.loading
        ? null
        : html`<span class="section-meta">Общо ${state.totalItems}</span>`}
    </div>
    ${state.loading
      ? html`<div class="empty-state">Зареждаме всички покемони от PokéAPI…</div>`
      : html`
          ${state.pageItems.length
            ? html`
                ${renderPokemonGrid(state.pageItems, handlers)}
                ${renderPagination(state, handlers)}
              `
            : html`<div class="empty-state">Няма съвпадения за текущите филтри.</div>`}
        `}
  </section>

  <section>
    <p class="section-title">Custom entries</p>
    ${state.custom.length
      ? state.filteredCustom.length
        ? renderPokemonGrid(state.filteredCustom, handlers, true)
        : html`<div class="empty-state">Няма custom покемони, които да отговарят на филтъра.</div>`
      : html`<div class="empty-state">Още няма създадени покемони. Очаквайте CRUD модул.</div>`}
  </section>
`;

const renderPokemonGrid = (items, handlers, isCustomSection = false) => html`
  <div class="grid">
    ${items.map(
      (pokemon) => html`
        <article class="card">
          <img src=${pokemon.sprite} alt=${pokemon.name} loading="lazy" />
          <h3>${pokemon.name}</h3>
          <span class="pill">${pokemon.isCustom || isCustomSection ? 'custom' : pokemon.type}</span>
          <div class="card-actions">
            <button class="pill-button outline" @click=${() => handlers.openDetails(pokemon.id)}>
              Детайли
            </button>
          </div>
        </article>
      `,
    )}
  </div>
`;

const renderPagination = (state, handlers) => html`
  <div class="pagination">
    <button
      class="pill-button"
      ?disabled=${state.currentPage === 1}
      @click=${() => handlers.setPage(state.currentPage - 1)}
    >
      ⟵ Предишна
    </button>
    <span>Страница ${state.currentPage} / ${state.totalPages}</span>
    <button
      class="pill-button"
      ?disabled=${state.currentPage === state.totalPages}
      @click=${() => handlers.setPage(state.currentPage + 1)}
    >
      Следваща ⟶
    </button>
  </div>
`;

export function homeView(context) {
  const pageSize = 15;
  let fullCollection = [];
  let filteredAll = [];

  const state = {
    loading: true,
    pageItems: [],
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    pageSize,
    custom: getCustomPokemon(),
    filteredCustom: [],
    user: context.user,
    searchTerm: '',
    typeFilter: '',
    typeOptions: [],
  };

  state.filteredCustom = state.custom;

  const applyFilters = () => {
    const combined = [...fullCollection, ...state.custom];
    filteredAll = filterItems(combined, state.searchTerm, state.typeFilter);
    state.totalItems = filteredAll.length;
    state.totalPages = Math.max(1, Math.ceil((state.totalItems || 1) / state.pageSize));
    state.currentPage = Math.min(state.currentPage, state.totalPages);
    state.pageItems = paginate(filteredAll, state.currentPage, state.pageSize);
    state.filteredCustom = filterItems(state.custom, state.searchTerm, state.typeFilter);
  };

  const handlers = {
    setPage: (page) => {
      state.currentPage = Math.min(Math.max(page, 1), state.totalPages || 1);
      state.pageItems = paginate(filteredAll, state.currentPage, state.pageSize);
      context.render(homeTemplate(state, handlers));
    },
    openDetails: (id) => {
      context.page.show(`/pokemon/${id}`);
    },
    openCreate: () => {
      context.page.show('/create');
    },
    login: () => context.page.show('/login'),
    register: () => context.page.show('/register'),
    logout: () => {
      logout();
      state.user = null;
      context.render(homeTemplate(state, handlers));
    },
    search: (event) => {
      state.searchTerm = event.target.value;
      state.currentPage = 1;
      applyFilters();
      context.render(homeTemplate(state, handlers));
    },
    selectType: (event) => {
      state.typeFilter = event.target.value;
      state.currentPage = 1;
      applyFilters();
      context.render(homeTemplate(state, handlers));
    },
    resetFilters: () => {
      state.searchTerm = '';
      state.typeFilter = '';
      state.currentPage = 1;
      applyFilters();
      context.render(homeTemplate(state, handlers));
    },
  };

  applyFilters();
  context.render(homeTemplate(state, handlers));

  loadAllPokemon()
    .then((collection) => {
      fullCollection = collection;
      state.loading = false;
      state.typeOptions = collectTypeOptions([...collection, ...state.custom]);
      state.currentPage = 1;
      applyFilters();
      context.render(homeTemplate(state, handlers));
    })
    .catch(() => {
      state.loading = false;
      fullCollection = [];
      filteredAll = [];
      state.totalItems = 0;
      state.totalPages = 1;
      state.pageItems = [];
      context.render(homeTemplate(state, handlers));
    });
}

function paginate(items, page, pageSize) {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

function filterItems(items, searchTerm, typeFilter) {
  const needle = searchTerm.trim().toLowerCase();
  const type = typeFilter.trim();

  return items.filter((pokemon) => {
    if (type === 'custom') {
      return (!needle || pokemon.name.toLowerCase().includes(needle)) && pokemon.isCustom;
    }
    const types = pokemon.types ?? (pokemon.type ? [pokemon.type] : []);
    const matchesName = !needle || pokemon.name.toLowerCase().includes(needle);
    const matchesType = !type || types.some((entry) => entry.toLowerCase() === type.toLowerCase());
    return matchesName && matchesType;
  });
}

function collectTypeOptions(items) {
  const set = new Set();
  items.forEach((pokemon) => {
    const types = pokemon.types ?? (pokemon.type ? [pokemon.type] : []);
    types.forEach((type) => set.add(type));
  });
  return Array.from(set).sort();
}

function renderAuthControls(user, handlers) {
  if (user) {
    return html`
      <div class="auth-badge">
        <div>
          <p>Здравей,</p>
          <strong>${user.username}</strong>
        </div>
        <button class="pill-button outline" @click=${handlers.logout}>Изход</button>
      </div>
    `;
  }

  return html`
    <div class="auth-badge">
      <button class="pill-button outline" @click=${handlers.login}>Вход</button>
      <button class="pill-button primary" @click=${handlers.register}>Регистрация</button>
    </div>
  `;
}

function renderFilters(state, handlers) {
  const hasFilters = Boolean(state.searchTerm || state.typeFilter);
  return html`
    <form class="filters" @submit=${(event) => event.preventDefault()}>
      <label class="field">
        <span>Търсене по име</span>
        <input
          type="search"
          placeholder="bulbasaur..."
          .value=${state.searchTerm}
          @input=${handlers.search}
        />
      </label>
      <label class="field">
        <span>Филтър по тип</span>
        <select .value=${state.typeFilter} @change=${handlers.selectType}>
          <option value="">Всички</option>
          <option value="custom">Custom записи</option>
          ${state.typeOptions.map(
            (type) => html`
              <option value=${type}>${type}</option>
            `,
          )}
        </select>
      </label>
      ${hasFilters
        ? html`
            <button type="button" class="pill-button outline" @click=${handlers.resetFilters}>
              Изчисти
            </button>
          `
        : null}
    </form>
  `;
}

