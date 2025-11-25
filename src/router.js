import { homeView } from './views/homeView.js';
import { detailsView } from './views/detailsView.js';
import { createView } from './views/createView.js';
import { editView } from './views/editView.js';
import { loginView } from './views/loginView.js';
import { registerView } from './views/registerView.js';
import { getCurrentUser } from './data/authService.js';

export function initRouter(ctx, page) {
  page('*', (context, next) => {
    context.render = ctx.render;
    context.page = page;
    context.user = getCurrentUser();
    next();
  });

  page('/', (context) => homeView(context));
  page('/pokemon/:id', (context) => detailsView(context));
  page('/create', (context) => createView(context));
  page('/pokemon/:id/edit', (context) => editView(context));
  page('/login', (context) => loginView(context));
  page('/register', (context) => registerView(context));
}

