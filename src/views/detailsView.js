import { html } from 'https://cdn.jsdelivr.net/npm/lit-html@3/+esm';
import { getPokemonById } from '../data/pokeService.js';
import { getCustomPokemon, getPokemonById as getLocalPokemon, deletePokemon } from '../data/localDex.js';

const detailsTemplate = (state, handlers) => html`
  <div class="details">
    <button class="pill-button outline" @click=${handlers.goBack}>← Всички покемони</button>

    ${state.loading
      ? html`<div class="empty-state">Зареждаме данни за покемон…</div>`
      : state.error
          ? html`<div class="empty-state">${state.error}</div>`
          : html`
              <header class="details__hero">
                <img src=${state.pokemon.sprite} alt=${state.pokemon.name} />
                <div>
                  <p class="section-title">Pokémon #${state.pokemon.id}</p>
                  <h1>${state.pokemon.name}</h1>
                  <div class="type-pill-wrap">
                    ${state.pokemon.types.map((type) => html`<span class="pill">${type}</span>`)}
                  </div>
                </div>
              </header>

              <section class="details__info">
                <article>
                  <h3>Параметри</h3>
                  <ul>
                    <li><strong>Височина:</strong> ${state.pokemon.height / 10} m</li>
                    <li><strong>Тегло:</strong> ${state.pokemon.weight / 10} kg</li>
                    <li><strong>Опит:</strong> ${state.pokemon.baseExperience}</li>
                  </ul>
                </article>

                <article>
                  <h3>Способности</h3>
                  <ul>
                    ${state.pokemon.abilities.map(
                      (ability) => html`<li>${ability}</li>`,
                    )}
                  </ul>
                </article>

                <article>
                  <h3>Статистики</h3>
                  <ul>
                    ${state.pokemon.stats.map(
                      (stat) => html`<li><strong>${stat.name}:</strong> ${stat.value}</li>`,
                    )}
                  </ul>
                </article>
              </section>

              ${state.pokemon.isCustom && state.user && state.pokemon.ownerId === state.user.id
                ? html`
                    <div class="details__actions">
                      <button class="pill-button outline" @click=${handlers.edit}>Редактирай</button>
                      <button class="pill-button danger" @click=${handlers.remove}>Изтрий</button>
                    </div>
                  `
                : null}
            `}
  </div>
`;

export function detailsView(context) {
  const state = {
    loading: true,
    error: '',
    pokemon: null,
    user: context.user,
  };

  const handlers = {
    goBack: () => context.page.show('/'),
    edit: () => {
      if (!state.pokemon?.isCustom || !state.user || state.pokemon.ownerId !== state.user.id) {
        return;
      }
      context.page.show(`/pokemon/${context.params.id}/edit`);
    },
    remove: () => {
      if (
        !state.pokemon?.isCustom ||
        !state.user ||
        state.pokemon.ownerId !== state.user.id
      ) {
        return;
      }

      const confirmDelete = window.confirm('Сигурни ли сте, че искате да изтриете този покемон?');
      if (!confirmDelete) {
        return;
      }

      deletePokemon(state.pokemon.id);
      context.page.show('/');
    },
  };

  context.render(detailsTemplate(state, handlers));

  resolvePokemon(context.params.id)
    .then((pokemon) => {
      state.loading = false;
      state.pokemon = pokemon;
      context.render(detailsTemplate(state, handlers));
    })
    .catch(() => {
      state.loading = false;
      state.error = 'Не успяхме да заредим този покемон.';
      context.render(detailsTemplate(state, handlers));
    });
}

function resolvePokemon(id) {
  if (isCustomId(id)) {
    const match = getLocalPokemon(id) ?? getCustomPokemon().find((pokemon) => pokemon.id === id);
    if (!match) {
      return Promise.reject(new Error('Not found'));
    }

    return Promise.resolve(normalizeCustomPokemon(match));
  }

  return getPokemonById(id);
}

function isCustomId(id) {
  return Number.isNaN(Number(id));
}

function normalizeCustomPokemon(pokemon) {
  return {
    id: pokemon.id,
    name: pokemon.name,
    sprite: pokemon.sprite,
    types: [pokemon.type],
    height: pokemon.height,
    weight: pokemon.weight,
    baseExperience: pokemon.baseExperience ?? 'N/A',
    abilities: pokemon.abilities ?? ['Custom ability'],
    stats: pokemon.stats ?? [
      { name: 'Power', value: pokemon.power ?? '—' },
      { name: 'Agility', value: pokemon.agility ?? '—' },
    ],
    isCustom: true,
    ownerId: pokemon.ownerId ?? null,
  };
}

