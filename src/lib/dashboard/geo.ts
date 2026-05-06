/**
 * Client-side geocoding helpers (MapTiler Geocoding API) +
 * deterministic US fallback coords for demos / offline misses.
 */

export function hashToUnit(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export function fallbackLatLng(seed: string): { lat: number; lng: number } {
  const u1 = hashToUnit(seed);
  const u2 = hashToUnit(`${seed}::b`);
  const lat = 25.2 + u1 * (48.8 - 25.2);
  const lng = -124.7 + u2 * (-66.9 - -124.7);
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
}

export async function geocodeWithMapTiler(query: string, apiKey: string) {
  const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${encodeURIComponent(apiKey)}&limit=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocode failed (${res.status})`);
  const json = (await res.json()) as {
    features?: Array<{ center?: [number, number] }>;
  };
  const center = json.features?.[0]?.center;
  if (!center) return null;
  return { lng: center[0], lat: center[1] };
}
