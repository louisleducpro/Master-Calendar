import { dateObject } from '../domain/calendar.ts';
import type { Preferences } from '../domain/calendar.ts';

export function displayDate(key: string, preferences: Preferences): string {
  return preferences.dateFormat === 'iso' ? key : key.split('-').reverse().join('/');
}
export function parseDateInput(text: string, preferences: Preferences): string {
  if (preferences.dateFormat === 'iso') return text;
  return /^\d{2}\/\d{2}\/\d{4}$/.test(text) ? text.split('/').reverse().join('-') : '';
}
export function dateHint(preferences: Preferences): string {
  if (preferences.dateFormat === 'iso') return preferences.language === 'fr' ? 'AAAA-MM-JJ' : 'YYYY-MM-DD';
  return preferences.language === 'fr' ? 'JJ/MM/AAAA' : 'DD/MM/YYYY';
}
export function longDate(key: string, preferences: Preferences): string {
  return shortDay(key, preferences.language) + ' ' + displayDate(key, preferences);
}
export function shortDay(key: string, language: Preferences['language']): string {
  const text = new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'short' }).format(dateObject(key)).replace(/\./g, '').slice(0, 3);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function monthTitle(key: string, language: Preferences['language']): string {
  const text = new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric' }).format(dateObject(key));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function eventCount(count: number, language: Preferences['language']): string {
  return language === 'fr' ? `${count} rendez-vous` : `${count} ${count === 1 ? 'event' : 'events'}`;
}
