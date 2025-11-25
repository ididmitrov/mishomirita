const STORAGE_KEY = 'pokedex.custom';

const seedData = [
  {
    id: 'c-24',
    name: 'Voltkit',
    sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/172.png',
    type: 'electric',
    height: 2,
    weight: 6,
    baseExperience: 'N/A',
    abilities: ['static charge'],
    stats: [
      { name: 'Power', value: 42 },
      { name: 'Speed', value: 55 },
    ],
    ownerId: null,
    isCustom: true,
  },
];

let cache = load();

export function getCustomPokemon() {
  return [...cache];
}

export function getPokemonById(id) {
  return cache.find((pokemon) => pokemon.id === id) ?? null;
}

export function addPokemon(pokemon) {
  const entry = {
    id: pokemon.id ?? crypto.randomUUID?.() ?? `c-${Date.now()}`,
    name: pokemon.name,
    sprite: pokemon.sprite,
    type: pokemon.type,
    height: pokemon.height ?? 0,
    weight: pokemon.weight ?? 0,
    baseExperience: pokemon.baseExperience ?? 'custom',
    abilities: pokemon.abilities ?? [],
    stats: pokemon.stats ?? [],
    isCustom: true,
    ownerId: pokemon.ownerId ?? null,
  };

  cache = [...cache, entry];
  persist();
  return entry;
}

export function updatePokemon(id, partial) {
  cache = cache.map((pokemon) => (pokemon.id === id ? { ...pokemon, ...partial } : pokemon));
  persist();
  return cache.find((pokemon) => pokemon.id === id);
}

export function deletePokemon(id) {
  cache = cache.filter((pokemon) => pokemon.id !== id);
  persist();
}

function load() {
  if (typeof localStorage === 'undefined') {
    return [...seedData];
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [...seedData];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...seedData];
  } catch (error) {
    console.warn('Failed to parse local dex store. Falling back to seed data.', error);
    return [...seedData];
  }
}

function persist() {
  if (typeof localStorage === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.warn('Failed to persist custom pokedex entry.', error);
  }
}

