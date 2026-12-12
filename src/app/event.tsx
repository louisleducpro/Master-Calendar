import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Button, Heading, Notice, Page, styles, useUI } from '../components/ui';
import { conflicts, EVENT_COLORS, isDate, isTime, localDateKey, upsertEvent, validateDraft } from '../domain/calendar';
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
  const { t, colors } = useUI();
  const existing = data.events.find((event) => event.id === params.id);
  const [eventId] = useState(() => existing?.id ?? randomUUID());
  const [draft, setDraft] = useState<EventDraft>(() => {
    if (existing) return existing;
    const date = params.date && isDate(params.date) ? params.date : localDateKey();
    const template = exampleTemplate(params.example, date, data.preferences.language);
    const start = params.start && isTime(params.start) && params.start < '23:59' ? params.start : '09:00';
    return template ?? { title: '', date, start, end: minuteTime(timeMinutes(start) + 60), location: '', color: EVENT_COLORS[0] };
  });
  const [error, setError] = useState<TranslationKey | null>(null);
  const [confirmation, setConfirmation] = useState<'conflict' | 'delete' | null>(null);
  const actionInFlight = useRef(false);
  const back = () => { if (router.canGoBack()) router.back(); else router.replace('/'); };

  async function persist(allowConflict = false) {
    if (actionInFlight.current || busy) return;
    const problem = validateDraft(draft);
    if (problem) { setError(problem); return; }
    if (!allowConflict && conflicts(data.events, draft, eventId).length) { setError(null); setConfirmation('conflict'); return; }
    actionInFlight.current = true;
    setError(null);
    try {
      await update((snapshot) => ({ ...snapshot, events: upsertEvent(snapshot.events, { ...draft, id: eventId, origin: 'personal' }) }));
      router.replace({ pathname: '/', params: { date: draft.date, view: returnView, focus: draft.start } });
    } catch { setError('saveError'); setConfirmation(null); }
    finally { actionInFlight.current = false; }
  }

  async function remove() {
    if (actionInFlight.current || busy) return;
    actionInFlight.current = true;
    try {
      await update((snapshot) => ({ ...snapshot, events: snapshot.events.filter((event) => event.id !== eventId) }));
      router.replace({ pathname: '/', params: { date: existing?.date ?? localDateKey(), view: returnView, focus: existing?.start } });
    } catch { setError('saveError'); setConfirmation(null); }
    finally { actionInFlight.current = false; }
  }

  function field(key: 'title' | 'date' | 'start' | 'end' | 'location', hint?: string) {
    return <View style={{ gap: 8 }}>
      <Text style={[styles.label, { color: colors.ink }]}>{t(key)}</Text>
      {hint && <Text style={[styles.small, { color: colors.muted }]}>{hint}</Text>}
      <TextInput accessibilityLabel={`${t(key)}${hint ? `, ${hint}` : ''}`} value={draft[key]} editable={!busy && !confirmation}
        onChangeText={(value) => { setDraft((current) => ({ ...current, [key]: value })); setError(null); }}
        placeholder={key === 'title' ? t('titlePlaceholder') : key === 'location' ? t('locationPlaceholder') : key === 'date' ? '2026-12-12' : '09:00'}
        placeholderTextColor={colors.muted} autoCapitalize={key === 'title' || key === 'location' ? 'sentences' : 'none'} autoCorrect={false}
        maxLength={key === 'title' || key === 'location' ? 200 : key === 'date' ? 10 : 5}
        style={[styles.field, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.surface }]} />
    </View>;
  }

  if (params.id && !existing) return <Page><Heading>{t('eventMissing')}</Heading><Button label={t('back')} onPress={back} /></Page>;

  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><Page>
    <View style={{ alignSelf: 'flex-start' }}><Button secondary disabled={busy} label={`‹  ${t('back')}`} onPress={back} /></View>
    <Heading>{t(existing ? 'editEvent' : 'newEvent')}</Heading>
    {field('title')}
    {field('date', t('dateHint'))}
    <View style={[styles.row, { alignItems: 'flex-start' }]}>
      <View style={{ flexGrow: 1, flexBasis: 160 }}>{field('start', t('timeHint'))}</View>
      <View style={{ flexGrow: 1, flexBasis: 160 }}>{field('end', t('timeHint'))}</View>
    </View>
    {field('location')}
    <Text style={[styles.label, { color: colors.ink }]}>{t('color')}</Text>
    <View style={styles.row}>{(EVENT_COLORS.slice(0, 5).includes(draft.color as typeof EVENT_COLORS[number]) ? EVENT_COLORS.slice(0, 5) : [...EVENT_COLORS.slice(0, 5), draft.color]).map((color, index) => <Pressable key={color} disabled={busy || !!confirmation} accessibilityRole="radio" accessibilityLabel={t((['blue', 'orange', 'green', 'violet', 'yellow', 'currentColor'] as const)[index])} accessibilityState={{ checked: draft.color === color }}
      onPress={() => setDraft((current) => ({ ...current, color }))}
      style={{ minWidth: 58, minHeight: 58, borderRadius: 18, backgroundColor: color, alignItems: 'center', justifyContent: 'center', borderWidth: draft.color === color ? 3 : 0, borderColor: colors.ink }}>
      <Text style={{ fontSize: 24, color: '#FFFFFF' }}>{draft.color === color ? '✓' : ''}</Text>
    </Pressable>)}</View>
    {error && <Notice error>{t(error)}</Notice>}
    {confirmation ? <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <Text accessibilityRole="header" style={[styles.label, { color: colors.ink }]}>{t(confirmation === 'delete' ? 'deleteQuestion' : 'conflictTitle')}</Text>
      <Text style={[styles.body, { color: colors.muted }]}>{t(confirmation === 'delete' ? 'deleteBody' : 'conflictBody')}</Text>
      <Button disabled={busy} label={t(confirmation === 'delete' ? 'remove' : 'confirmConflict')} onPress={() => { if (confirmation === 'delete') void remove(); else void persist(true); }} />
      <Button secondary disabled={busy} label={t('cancel')} onPress={() => setConfirmation(null)} />
    </View> : <>
      <Button disabled={busy} label={t(busy ? 'saving' : 'save')} onPress={() => void persist()} />
      <Button secondary disabled={busy} label={t('cancel')} onPress={back} />
      {existing && <Button secondary danger disabled={busy} label={t('remove')} onPress={() => { setError(null); setConfirmation('delete'); }} />}
    </>}
  </Page></KeyboardAvoidingView>;
}
