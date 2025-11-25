import { html } from 'https://cdn.jsdelivr.net/npm/lit-html@3/+esm';
import { register } from '../data/authService.js';

const registerTemplate = (state, handlers) => html`
  <div class="form-wrapper">
    <button class="pill-button outline" @click=${handlers.goHome}>← Начало</button>
    <header>
      <p class="section-title">Регистрация</p>
      <h1>Създай профил</h1>
      <p>След регистрация ще можеш да добавяш, редактираш и триеш свои покемони.</p>
    </header>

    ${state.error ? html`<p class="form-error">${state.error}</p>` : null}

    <form @submit=${handlers.submit} novalidate>
      <label>
        <span>Потребителско име</span>
        <input type="text" name="username" .value=${state.form.username} @input=${handlers.handleChange} />
      </label>

      <label>
        <span>Имейл</span>
        <input type="email" name="email" .value=${state.form.email} @input=${handlers.handleChange} />
      </label>

      <label>
        <span>Парола</span>
        <input type="password" name="password" .value=${state.form.password} @input=${handlers.handleChange} />
      </label>

      <label>
        <span>Потвърди парола</span>
        <input type="password" name="confirm" .value=${state.form.confirm} @input=${handlers.handleChange} />
      </label>

      <button type="submit" class="pill-button primary" ?disabled=${state.submitting}>
        ${state.submitting ? 'Създаваме…' : 'Регистрирай ме'}
      </button>

      <p>
        Вече имаш профил?
        <a href="/login" @click=${handlers.goLogin}>Вход</a>
      </p>
    </form>
  </div>
`;

export function registerView(context) {
  if (context.user) {
    context.page.show('/');
    return;
  }

  const state = {
    submitting: false,
    error: '',
    form: {
      username: '',
      email: '',
      password: '',
      confirm: '',
    },
  };

  const handlers = {
    goHome: (event) => {
      event?.preventDefault?.();
      context.page.show('/');
    },
    goLogin: (event) => {
      event.preventDefault();
      context.page.show('/login');
    },
    handleChange: (event) => {
      state.form = { ...state.form, [event.target.name]: event.target.value };
      if (state.error) {
        state.error = '';
        context.render(registerTemplate(state, handlers));
      }
    },
    submit: (event) => {
      event.preventDefault();
      state.error = '';

      const { username, email, password, confirm } = state.form;
      if (!username.trim() || !email.trim() || !password || !confirm) {
        state.error = 'Всички полета са задължителни.';
        context.render(registerTemplate(state, handlers));
        return;
      }

      if (password !== confirm) {
        state.error = 'Паролите не съвпадат.';
        context.render(registerTemplate(state, handlers));
        return;
      }

      state.submitting = true;
      context.render(registerTemplate(state, handlers));

      try {
        register({ username, email, password });
        context.page.show('/');
      } catch (error) {
        state.submitting = false;
        state.error = error.message;
        context.render(registerTemplate(state, handlers));
      }
    },
  };

  context.render(registerTemplate(state, handlers));
}

