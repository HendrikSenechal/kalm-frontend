import * as api from '../api/index.js';

const nameOf = (text) => text.trim().toLowerCase();

/** The id of the area with that name. A new one comes last in the order; without a name there's none. */
export async function areaIdFor(name) {
  if (!name.trim()) return null;
  const { settings } = await api.get('users/me');
  const known = settings.areas.find((area) => nameOf(area.name) === nameOf(name));
  if (known) return known.id;
  const area = { id: crypto.randomUUID(), name: name.trim() };
  await api.put('users/me/settings', { ...settings, areas: [...settings.areas, area] });
  return area.id;
}
