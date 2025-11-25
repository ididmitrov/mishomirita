import { html } from 'https://cdn.jsdelivr.net/npm/lit-html@3/+esm';
import { addPokemon } from '../data/localDex.js';

const createTemplate = (state, handlers) => html`
  <div class="form-wrapper">
    <button class="pill-button outline" @click=${handlers.cancel}>← Назад</button>
    <header>
      <p class="section-title">Custom Pokémon</p>
      <h1>Създай свой Pokédex запис</h1>
      <p>Попълни формата по-долу. Всички записи ще бъдат маркирани като “custom”.</p>
    </header>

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
          placeholder="fire, water…"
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
          placeholder="https://…"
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
          placeholder="Раздели с запетая"
        ></textarea>
      </label>

      ${state.error ? html`<p class="form-error">${state.error}</p>` : null}

      <button type="submit" class="pill-button primary" ?disabled=${state.submitting}>
        ${state.submitting ? 'Записваме…' : 'Създай покемон'}
      </button>
    </form>
  </div>
`;

export function createView(context) {
  if (!context.user) {
    context.render(
      html`
        <div class="form-wrapper">
          <header>
            <p class="section-title">Само за регистрирани потребители</p>
            <h1>Влез или се регистрирай</h1>
            <p>За да създадеш custom покемон, трябва да имаш профил.</p>
          </header>
          <div class="card-actions">
            <button class="pill-button primary" @click=${() => context.page.show('/login')}>Вход</button>
            <button class="pill-button outline" @click=${() => context.page.show('/register')}>
              Регистрация
            </button>
          </div>
        </div>
      `,
    );
    return;
  }
  const state = {
    submitting: false,
    error: '',
    form: {
      name: '',
      type: '',
      sprite: '',
      height: '',
      weight: '',
      abilities: '',
    },
  };

  const handlers = {
    cancel: () => context.page.show('/'),
    handleChange: (event) => {
      state.form = { ...state.form, [event.target.name]: event.target.value };
      if (state.error) {
        state.error = '';
      }
      context.render(createTemplate(state, handlers));
    },
    submit: (event) => {
      event.preventDefault();
      state.error = '';

      if (!state.form.name.trim() || !state.form.type.trim()) {
        state.error = 'Попълни задължителните полета.';
        context.render(createTemplate(state, handlers));
        return;
      }

      state.submitting = true;
      context.render(createTemplate(state, handlers));

      const payload = {
        name: state.form.name.trim(),
        type: state.form.type.trim().toLowerCase(),
        sprite:
          state.form.sprite.trim() ||
          'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/0.png',
        height: Number(state.form.height) || 0,
        weight: Number(state.form.weight) || 0,
        abilities: state.form.abilities
          .split(',')
          .map((entry) => entry.trim())
          .filter(Boolean),
      };

      const entry = addPokemon({
        ...payload,
        baseExperience: 'custom',
        ownerId: context.user.id,
      });
      state.submitting = false;
      context.page.show(`/pokemon/${entry.id}`);
    },
  };

  context.render(createTemplate(state, handlers));
}

