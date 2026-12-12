import { EVENT_COLORS } from './calendar.ts';
import type { Language, Snapshot } from './calendar.ts';

const defaults = [
  ['Travail', 'Work'], ['Sport', 'Sport'], ['Santé', 'Health'],
  ['Personnel', 'Personal'], ['Anniversaires', 'Birthdays'], ['Famille', 'Family'],
  ['Maison', 'Home'], ['Études', 'Study'], ['Loisirs', 'Leisure'],
];
export function categoryLabel(name: string, language: Language) {
  return defaults.find(([key]) => key === name)?.[language === 'fr' ? 0 : 1] ?? name;
}

export function categories(data: Snapshot) {
  const values = new Map(defaults.map(([name], i) => [name, EVENT_COLORS[i] as string]));
  for (const event of data.events) {
    if (event.category && !values.has(event.category)) values.set(event.category, event.color);
  }
  for (const [name, color] of Object.entries(data.preferences.categoryColors ?? {})) values.set(name, color);
  return values;
}

export function recolor(data: Snapshot, name: string, color: string): Snapshot {
  return {
    ...data,
    preferences: { ...data.preferences, categoryColors: { ...data.preferences.categoryColors, [name]: color } },
    events: data.events.map(e => e.category === name ? { ...e, color } : e),
  };
}

export const defaultCategory = 'Personnel';

export function categoryDefaults(preferences: Snapshot['preferences']) {
  return { category: defaultCategory, color: preferences.categoryColors?.[defaultCategory] ?? EVENT_COLORS[3] };
}

export function applyCategories(data: Snapshot): Snapshot {
  const palette = categories(data);
  return { ...data, events: data.events.map(event => {
    const category = event.category || defaultCategory;
    const color = palette.get(category)!;
    return event.category === category && event.color === color ? event : { ...event, category, color };
  }) };
}
