const USERS_KEY = 'pokedex.users';
const SESSION_KEY = 'pokedex.session';

let users = loadUsers();
let currentUser = loadSession();
const listeners = new Set();

export function register({ username, email, password }) {
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedUsername = username.trim();

  if (!trimmedUsername || !trimmedEmail || !password) {
    throw new Error('Всички полета са задължителни.');
  }

  if (users.some((user) => user.email === trimmedEmail)) {
    throw new Error('Вече съществува регистрация с този имейл.');
  }

  const newUser = {
    id: crypto.randomUUID?.() ?? `u-${Date.now()}`,
    username: trimmedUsername,
    email: trimmedEmail,
    password, // Demo only. Не използваме hashing в този прототип.
    createdAt: Date.now(),
  };

  users = [...users, newUser];
  persistUsers();
  setSession(newUser);
  return newUser;
}

export function login({ email, password }) {
  const trimmedEmail = email.trim().toLowerCase();
  const user = users.find((entry) => entry.email === trimmedEmail && entry.password === password);

  if (!user) {
    throw new Error('Невалидни данни за вход.');
  }

  setSession(user);
  return user;
}

export function logout() {
  currentUser = null;
  persistSession();
  notify();
}

export function getCurrentUser() {
  return currentUser;
}

export function onAuthChange(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function setSession(user) {
  currentUser = {
    id: user.id,
    username: user.username,
    email: user.email,
  };
  persistSession();
  notify();
}

function loadUsers() {
  if (typeof localStorage === 'undefined') {
    return [];
  }

  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Неуспешно зареждане на потребители.', error);
    return [];
  }
}

function persistUsers() {
  if (typeof localStorage === 'undefined') {
    return;
  }

  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loadSession() {
  if (typeof localStorage === 'undefined') {
    return null;
  }

  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn('Неуспешно зареждане на сесия.', error);
    return null;
  }
}

function persistSession() {
  if (typeof localStorage === 'undefined') {
    return;
  }

  if (!currentUser) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
}

function notify() {
  listeners.forEach((listener) => listener(currentUser));
}

