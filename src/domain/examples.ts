import type { CalendarEvent, Language } from './calendar.ts';
import { addDays } from './calendar.ts';

// Read-only illustrations. Nothing is saved until the user explicitly submits a form.
export function exampleEvents(date: string, language: Language): CalendarEvent[] {
  const fr = language === 'fr';
  return [
    { title: fr ? 'Réunion d’équipe' : 'Team meeting', start: '08:30', end: '09:30', location: fr ? 'Salle Atlas' : 'Atlas room', color: '#538BD4' },
    { title: fr ? 'Projet Innovate' : 'Project Innovate', start: '11:00', end: '12:00', location: fr ? 'En visioconférence' : 'Video call', color: '#F18E44' },
    { title: fr ? 'Déjeuner avec Camille' : 'Lunch with Camille', start: '12:30', end: '13:30', location: 'Bistrot Le Jardin', color: '#54AA80' },
    { title: fr ? 'Appel client' : 'Client call', start: '15:00', end: '16:30', location: fr ? 'En ligne' : 'Online', color: '#AD70D5' },
    { title: fr ? 'Aller chercher Arthur' : 'Pick up Arthur', start: '18:00', end: '18:30', location: fr ? 'École Clairefontaine' : 'Clairefontaine school', color: '#E8C04F' },
  ].map((event, index) => ({ ...event, date, id: `example-${index}`, origin: 'personal' }));
}

export function exampleSchedule(today: string, language: Language): CalendarEvent[] {
  const base = exampleEvents(today, language);
  const offsets = [1, 1, 3, 5, 9];
  const future = base.map((event, index) => ({ ...event, id: `example-future-${index}`, date: addDays(today, offsets[index]) }));
  return [...base, overlapExample(today, language), ...future];
}

export function exampleTemplate(id: string | undefined, date: string, language: Language): CalendarEvent | undefined {
  if (id === 'example-overlap') return overlapExample(date, language);
  if (!id || !/^example-(?:future-)?[0-4]$/.test(id)) return undefined;
  return exampleEvents(date, language)[Number(id.slice(-1))];
}

function overlapExample(date: string, language: Language): CalendarEvent {
  return { id: 'example-overlap', date, title: language === 'fr' ? 'Préparation du projet' : 'Project preparation', start: '14:00', end: '15:30', location: language === 'fr' ? 'Bureau' : 'Office', color: '#538BD4', origin: 'personal' };
}
