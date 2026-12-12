import { MapLink } from '../components/MapLink';
import { categories, categoryLabel, categoryDefaults } from '../domain/categories';
import { dateHint, displayDate, parseDateInput } from '../utils/format';
import { TimeWheel } from '../components/TimeWheel';
import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Button, Heading, Notice, Page, styles, useUI } from '../components/ui';
import { conflictingDates, googleTemplate, frequencies, nextSlot, occurrences } from '../domain/planner';
import type { Frequency } from '../domain/planner';
import { isDate, isTime, localDateKey, upsertEvent, validateDraft } from '../domain/calendar';
import type { EventDraft } from '../domain/calendar';
import { isCalendarView } from '../domain/views';
import { exampleTemplate } from '../domain/examples';
import { minuteTime, timeMinutes } from '../domain/timeline';
import type { TranslationKey } from '../i18n/translations';
import { useApp } from '../state/AppProvider';

export default function EventScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; date?: string; view?: string; example?: string; start?: string }>();
  const returnView = isCalendarView(params.view) ? params.view : 'day';
  const { data, update, busy } = useApp();
  const { t, colors, preferences } = useUI();
  const palette = categories(data);
  const existing = data.events.find((event) => event.id === params.id);
  const [eventId] = useState(() => existing?.id ?? randomUUID());
  const [draft, setDraft] = useState<EventDraft>(() => {
    if (existing) return existing;
    const date = params.date && isDate(params.date) ? params.date : localDateKey();
    const template = exampleTemplate(params.example, date, data.preferences.language);
    const start = params.start && isTime(params.start) && params.start < '23:59' ? params.start : '09:00';
    return { title: '', date, start, end: minuteTime(timeMinutes(start) + 60), location: '', ...template, ...categoryDefaults(preferences) };
  });
  const [dateText, setDateText] = useState(() => displayDate(draft.date, preferences));
  const [error, setError] = useState<TranslationKey | null>(null);
  const [confirmation, setConfirmation] = useState<'conflict' | 'delete' | null>(null);
  const [frequency, setFrequency] = useState<Frequency>('once');
  const [count, setCount] = useState('4');
  const copies = occurrences(draft, frequency, count);
  const slot = nextSlot(data.events, draft, eventId);
  const actionInFlight = useRef(false);
  const back = () => { if (router.canGoBack()) router.back(); else router.replace('/'); };

  async function persist(allowConflict = false) {
    if (actionInFlight.current || busy) return;
    const problem = validateDraft(draft);
    if (problem) { setError(problem); return; }
    if (!copies.length) { setError('invalidSeries'); return; }
    if (!allowConflict && conflictingDates(data.events, copies, eventId).length) { setError(null); setConfirmation('conflict'); return; }
    actionInFlight.current = true;
    setError(null);
    try {
      const items = copies.map((copy, i) => ({ ...copy, id: i ? randomUUID() : eventId, origin: 'personal' as const }));
      await update((snapshot) => ({
        ...snapshot, events: items.reduce((events, item) => upsertEvent(events, item), snapshot.events),
      }));
      router.replace({ pathname: '/', params: { date: draft.date, view: returnView, focus: draft.allDay ? undefined : draft.start } });
    } catch { setError('saveError'); setConfirmation(null); }
    finally { actionInFlight.current = false; }
  }

  async function remove() {
    if (actionInFlight.current || busy) return;
    actionInFlight.current = true;
    try {
      await update((snapshot) => ({ ...snapshot, events: snapshot.events.filter((event) => event.id !== eventId) }));
      router.replace({ pathname: '/', params: { date: existing?.date ?? localDateKey(), view: returnView, focus: existing?.allDay ? undefined : existing?.start } });
    } catch { setError('saveError'); setConfirmation(null); }
    finally { actionInFlight.current = false; }
  }

  function field(key: 'title' | 'date' | 'start' | 'end' | 'location' | 'notes' | 'category', hint?: string) {
    return <View style={{ gap: 8 }}>
      <Text style={[styles.label, { color: colors.ink }]}>{t(key)}</Text>
      {hint && <Text style={[styles.small, { color: colors.muted }]}>{hint}</Text>}
      <TextInput accessibilityLabel={`${t(key)}${hint ? `, ${hint}` : ''}`} multiline={key === 'notes'} value={key === 'date' ? dateText : draft[key] ?? ''} editable={!busy && !confirmation}
        onChangeText={value => {
          if (key === 'date') setDateText(value);
          setDraft(current => ({ ...current, [key]: key === 'date' ? parseDateInput(value, preferences) : value }));
          setError(null);
        }}
        placeholder={key === 'notes' || key === 'category' ? t(key) : key === 'title' ? t('titlePlaceholder') : key === 'location' ? t('locationPlaceholder') : key === 'date' ? displayDate('2026-12-31', preferences) : '09:00'}
        placeholderTextColor={colors.muted} autoCapitalize={key === 'title' || key === 'location' ? 'sentences' : 'none'} autoCorrect={false}
        maxLength={key === 'notes' ? 2000 : key === 'category' ? 50 : key === 'title' || key === 'location' ? 200 : key === 'date' ? 10 : 5}
        style={[styles.field, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.surface }]} />
    </View>;
  }

  if (params.id && !existing) return <Page><Heading>{t('eventMissing')}</Heading><Button label={t('back')} onPress={back} /></Page>;

  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><Page>
    <View style={{ alignSelf: 'flex-start' }}><Button secondary disabled={busy} label={`‹  ${t('back')}`} onPress={back} /></View>
    <Heading>{t(existing ? 'editEvent' : 'newEvent')}</Heading>
    <Text style={[styles.label, { color: colors.ink }]}>{t('kind')}</Text>
    <View style={styles.row}>{(['appointment', 'todo', 'done'] as const).map(kind =>
      <Button key={kind} disabled={busy || !!confirmation} label={t(kind)} secondary={(draft.task ?? 'appointment') !== kind}
        onPress={() => setDraft({ ...draft, task: kind === 'appointment' ? undefined : kind })} />
    )}</View>
    {field('title')}
    {field('date', dateHint(preferences))}
    <Button label={t('allDay')} selected={!!draft.allDay} secondary={!draft.allDay} disabled={busy || !!confirmation}
      onPress={() => { setDraft({ ...draft, allDay: !draft.allDay }); setError(null); }} />
    {!draft.allDay && <View style={[styles.row, { alignItems: 'flex-start' }]}>
      {(['start', 'end'] as const).map(key => <TimeWheel key={key} label={t(key)} value={draft[key]}
        disabled={busy || !!confirmation} onChange={value => {
          const duration = timeMinutes(draft.end) - timeMinutes(draft.start);
          const end = key === 'start' && duration > 0 ? minuteTime(timeMinutes(value) + duration) : draft.end;
          setDraft({ ...draft, end, [key]: value });
          setError(null);
        }} />)}
    </View>}
    {slot && frequency === 'once' && <Button secondary disabled={busy || !!confirmation}
      label={t('freeSlot') + ' · ' + slot.start + ' – ' + slot.end} onPress={() => setDraft({ ...draft, ...slot })} />}
    {!existing && <>
      <Text style={[styles.label, { color: colors.ink }]}>{t('repeat')}</Text>
      <View style={styles.row}>{frequencies.map(option =>
        <Button key={option} disabled={busy || !!confirmation} secondary={frequency !== option} label={t(option)}
          onPress={() => { setFrequency(option); setError(null); }} />
      )}</View>
      {frequency !== 'once' && <>
        <Text style={[styles.small, { color: colors.muted }]}>{t('countHint')}</Text>
        <TextInput accessibilityLabel={t('countHint')} value={count} editable={!busy && !confirmation}
          onChangeText={value => { setCount(value); setError(null); }} keyboardType="number-pad" maxLength={2}
          style={[styles.field, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.surface }]} />
        {!!copies.length && <Text style={{ color: colors.ink }}>{t('lastDate')} · {displayDate(copies[copies.length - 1].date, preferences)}</Text>}
      </>}
    </>}
    {field('location')}
    <MapLink key={draft.location} address={draft.location} />
    <Text style={[styles.label, { color: colors.ink }]}>{t('category')}</Text>
    <View style={styles.row}>{[...palette].map(([key, color]) =>
      <Pressable key={key} accessibilityRole="button" disabled={busy || !!confirmation}
        accessibilityState={{ selected: draft.category === key }}
        onPress={() => setDraft({ ...draft, category: key, color })}
        style={{ padding: 11, borderRadius: 18, borderWidth: 1, borderColor: draft.category === key ? color : colors.line, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
        <Text style={{ color: colors.ink }}>{draft.category === key ? '✓ ' : ''}{categoryLabel(key, preferences.language)}</Text>
      </Pressable>)}</View>
    {field('notes')}
    {error && <Notice error>{t(error)}</Notice>}
    {confirmation ? <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <Text accessibilityRole="header" style={[styles.label, { color: colors.ink }]}>{t(confirmation === 'delete' ? 'deleteQuestion' : 'conflictTitle')}</Text>
      <Text style={[styles.body, { color: colors.muted }]}>{t(confirmation === 'delete' ? 'deleteBody' : 'conflictBody')}</Text>
      {confirmation === 'conflict' && <Text style={{ color: colors.ink }}>{conflictingDates(data.events, copies, eventId).map(date => displayDate(date, preferences)).join(', ')}</Text>}
      <Button disabled={busy} label={t(confirmation === 'delete' ? 'remove' : 'confirmConflict')} onPress={() => { if (confirmation === 'delete') void remove(); else void persist(true); }} />
      <Button secondary disabled={busy} label={t('cancel')} onPress={() => setConfirmation(null)} />
    </View> : <>
      <Button disabled={busy} label={t(busy ? 'saving' : 'save')} onPress={() => void persist()} />
      <Button secondary disabled={busy} label={t('cancel')} onPress={back} />
      {existing && !existing.task && <>
        <Text style={[styles.small, { color: colors.muted }]}>{t('googleHint')}</Text>
        <Button secondary disabled={busy} label={t('googleCopy')} onPress={() => {
          void Linking.openURL(googleTemplate(existing)).catch(() => setError('googleError'));
        }} />
      </>}
      {existing && <Button secondary danger disabled={busy} label={t('remove')} onPress={() => { setError(null); setConfirmation('delete'); }} />}
    </>}
  </Page></KeyboardAvoidingView>;
}
