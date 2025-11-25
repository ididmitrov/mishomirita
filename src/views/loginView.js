import { html } from 'https://cdn.jsdelivr.net/npm/lit-html@3/+esm';
import { login } from '../data/authService.js';

const loginTemplate = (state, handlers) => html`
  <div class="form-wrapper">
    <button class="pill-button outline" @click=${handlers.goHome}>← Начало</button>
    <header>
      <p class="section-title">Вход</p>
      <h1>Добре дошли отново</h1>
      <p>Въведете имейл и парола, за да управлявате вашите custom покемони.</p>
    </header>

    ${state.error ? html`<p class="form-error">${state.error}</p>` : null}

    <form @submit=${handlers.submit} novalidate>
      <label>
        <span>Имейл</span>
        <input type="email" name="email" .value=${state.form.email} @input=${handlers.handleChange} />
      </label>

      <label>
        <span>Парола</span>
        <input type="password" name="password" .value=${state.form.password} @input=${handlers.handleChange} />
      </label>

      <button type="submit" class="pill-button primary" ?disabled=${state.submitting}>
        ${state.submitting ? 'Влизаме…' : 'Вход'}
      </button>

      <p>
        Нямаш профил?
        <a href="/register" @click=${handlers.goRegister}>Регистрация</a>
      </p>
    </form>
  </div>
`;

export function loginView(context) {
  if (context.user) {
    context.page.show('/');
    return;
  }

  const state = {
    submitting: false,
    error: '',
    form: {
      email: '',
      password: '',
    },
  };

  const handlers = {
    goHome: (event) => {
      event?.preventDefault?.();
      context.page.show('/');
    },
    goRegister: (event) => {
      event.preventDefault();
      context.page.show('/register');
    },
    handleChange: (event) => {
      state.form = { ...state.form, [event.target.name]: event.target.value };
      if (state.error) {
        state.error = '';
        context.render(loginTemplate(state, handlers));
      }
    },
    submit: (event) => {
      event.preventDefault();
      state.error = '';

      if (!state.form.email.trim() || !state.form.password) {
        state.error = 'Попълни имейл и парола.';
        context.render(loginTemplate(state, handlers));
        return;
      }

      state.submitting = true;
      context.render(loginTemplate(state, handlers));

      try {
        login({ email: state.form.email, password: state.form.password });
        context.page.show('/');
      } catch (error) {
        state.submitting = false;
        state.error = error.message;
        context.render(loginTemplate(state, handlers));
      }
    },
  };

  context.render(loginTemplate(state, handlers));
}

