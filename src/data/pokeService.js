const API_URL = 'https://pokeapi.co/api/v2/pokemon';
const DEFAULT_LIMIT = 1500;

let allPokemonCache = [];
let loadingPromise = null;

async function request(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`PokéAPI error: ${response.status}`);
  }

  return response.json();
}

export async function loadAllPokemon() {
  if (allPokemonCache.length) {
    return allPokemonCache;
  }

  if (!loadingPromise) {
    loadingPromise = bootstrapAllPokemon();
  }

  allPokemonCache = await loadingPromise;
  return allPokemonCache;
}

export async function getPokemonById(idOrName) {
  const identifier = String(idOrName).toLowerCase();
  if (allPokemonCache.length) {
    const match = allPokemonCache.find(
      (pokemon) => String(pokemon.id) === identifier || pokemon.slug === identifier,
    );
    if (match) {
      return match;
    }
  }

  const payload = await request(`${API_URL}/${identifier}`);
  const mapped = mapPokemon(payload);
  allPokemonCache = upsertCache(allPokemonCache, mapped);
  return mapped;
}

async function bootstrapAllPokemon() {
  const collection = await request(`${API_URL}?limit=${DEFAULT_LIMIT}&offset=0`);

  const detailedEntries = await Promise.all(
    collection.results.map(async (entry) => {
      const details = await request(entry.url);
      return mapPokemon(details);
    }),
  );

  return detailedEntries;
}

function upsertCache(cache, pokemon) {
  const existingIndex = cache.findIndex((entry) => entry.id === pokemon.id);
  if (existingIndex === -1) {
    return [...cache, pokemon];
  }

  const copy = [...cache];
  copy[existingIndex] = pokemon;
  return copy;
}

function mapPokemon(payload) {
  return {
    id: payload.id,
    name: capitalize(payload.name),
    slug: payload.name,
    sprite: payload.sprites.other['official-artwork'].front_default ?? payload.sprites.front_default,
    type: payload.types[0]?.type.name ?? 'unknown',
    types: payload.types.map((entry) => entry.type.name),
    height: payload.height,
    weight: payload.weight,
    baseExperience: payload.base_experience,
    abilities: payload.abilities.map((ability) => ability.ability.name),
    stats: payload.stats.map((stat) => ({
      name: stat.stat.name,
      value: stat.base_stat,
    })),
    isCustom: false,
    ownerId: null,
  };
}

function capitalize(value = '') {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

