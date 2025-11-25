import { html } from 'https://cdn.jsdelivr.net/npm/lit-html@3/+esm';
import { getPokemonById, updatePokemon } from '../data/localDex.js';

const editTemplate = (state, handlers) => html`
  <div class="form-wrapper">
    <button class="pill-button outline" @click=${handlers.cancel}>← Назад</button>
    <header>
      <p class="section-title">Редакция</p>
      <h1>Обнови ${state.form.name || 'custom Pokémon'}</h1>
      <p>Този запис е част от локалния Pokédex и може да бъде променян.</p>
    </header>

    ${state.error ? html`<p class="form-error">${state.error}</p>` : null}

    <form @submit=${handlers.submit} novalidate>
      <label>
        <span>Име*</span>
        <input
          type="text"
          name="name"
          .value=${state.form.name}
          @input=${handlers.handleChange}
          required
        />
      </label>

      <label>
        <span>Тип*</span>
        <input
          type="text"
          name="type"
          .value=${state.form.type}
          @input=${handlers.handleChange}
          required
        />
      </label>

      <label>
        <span>Sprite URL</span>
        <input
          type="url"
          name="sprite"
          .value=${state.form.sprite}
          @input=${handlers.handleChange}
        />
      </label>

      <div class="form-grid">
        <label>
          <span>Височина (dm)</span>
          <input
            type="number"
            min="0"
            name="height"
            .value=${state.form.height}
            @input=${handlers.handleChange}
          />
        </label>
        <label>
          <span>Тегло (hg)</span>
          <input
            type="number"
            min="0"
            name="weight"
            .value=${state.form.weight}
            @input=${handlers.handleChange}
          />
        </label>
      </div>

      <label>
        <span>Описание / умения</span>
        <textarea
          name="abilities"
          rows="3"
          .value=${state.form.abilities}
          @input=${handlers.handleChange}
        ></textarea>
      </label>

      <button type="submit" class="pill-button primary" ?disabled=${state.submitting}>
        ${state.submitting ? 'Записваме…' : 'Запази промените'}
      </button>
    </form>
  </div>
`;

export function editView(context) {
  if (!context.user) {
    context.render(
      html`<div class="empty-state">
        Трябва да влезеш, за да редактираш custom покемон.
        <br />
        <button class="pill-button outline" @click=${() => context.page.show('/login')}>Вход</button>
      </div>`,
    );
    return;
  }

  const target = getPokemonById(context.params.id);

  if (!target) {
    context.render(
      html`<div class="empty-state">Не намерихме този custom покемон. <br /><button
          class="pill-button outline"
          @click=${() => context.page.show('/')}
        >
          Назад
        </button></div>`,
    );
    return;
  }

  if (target.ownerId && target.ownerId !== context.user.id) {
    context.render(
      html`<div class="empty-state">
        Нямаш права да редактираш този покемон.
        <br />
        <button class="pill-button outline" @click=${() => context.page.show(`/pokemon/${target.id}`)}>
          Обратно
        </button>
      </div>`,
    );
    return;
  }

  const state = {
    submitting: false,
    error: '',
    form: mapToForm(target),
  };

  const handlers = {
    cancel: () => context.page.show(`/pokemon/${context.params.id}`),
    handleChange: (event) => {
      state.form = { ...state.form, [event.target.name]: event.target.value };
      state.error = '';
      context.render(editTemplate(state, handlers));
    },
    submit: (event) => {
      event.preventDefault();

      if (!state.form.name.trim() || !state.form.type.trim()) {
        state.error = 'Името и типът са задължителни.';
        context.render(editTemplate(state, handlers));
        return;
      }

      state.submitting = true;
      context.render(editTemplate(state, handlers));

      updatePokemon(context.params.id, {
        name: state.form.name.trim(),
        type: state.form.type.trim().toLowerCase(),
        sprite: state.form.sprite.trim(),
        height: Number(state.form.height) || 0,
        weight: Number(state.form.weight) || 0,
        abilities: state.form.abilities
          .split(',')
          .map((ability) => ability.trim())
          .filter(Boolean),
      });

      state.submitting = false;
      context.page.show(`/pokemon/${context.params.id}`);
    },
  };

  context.render(editTemplate(state, handlers));
}

function mapToForm(pokemon) {
  return {
    name: pokemon.name,
    type: pokemon.type,
    sprite: pokemon.sprite,
    height: pokemon.height,
    weight: pokemon.weight,
    abilities: (pokemon.abilities ?? []).join(', '),
  };
}

