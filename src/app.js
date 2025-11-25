import page from 'https://cdn.jsdelivr.net/npm/page/page.mjs';
import { render } from 'https://cdn.jsdelivr.net/npm/lit-html@3/+esm';
import { initRouter } from './router.js';

const root = document.getElementById('app');

const ctx = {
  render: (content) => render(content, root),
};

initRouter(ctx, page);
page.start({ hashbang: true });

