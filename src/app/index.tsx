import { DragLayer } from '../components/DragBubble';
import { TaskDrawer } from '../components/TaskDrawer';
import type { TaskTarget } from '../components/useEventDrag';
import Icon from '../components/Icon';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, Modal, ScrollView, Pressable, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { MonthOverview, WeekOverview } from '../components/CalendarOverviews';
import { DiscoveryCard } from '../components/DiscoveryCard';
import { EventCard } from '../components/EventCard';
import { EventDots } from '../components/EventPreviews';
import { WeekPicker } from '../components/WeekPicker';
import { WeekTimeGrid } from '../components/WeekTimeGrid';
import { Button, FloatingAdd, IconButton, Notice, Page, styles, useUI } from '../components/ui';
import { conflicts, upsertEvent, addDays, isDate, isTime, localDateKey } from '../domain/calendar';
import type { CalendarEvent } from '../domain/calendar';
import { searchEvents } from '../domain/planner';
import { exampleSchedule } from '../domain/examples';
import { eventsByDate } from '../domain/previews';
import { addMonths, isCalendarView, periodEvents } from '../domain/views';
import type { CalendarView } from '../domain/views';
import { useApp } from '../state/AppProvider';
import { dateHint, parseDateInput, displayDate, eventCount, longDate, monthTitle, shortDay } from '../utils/format';

export default function HomeScreen() {
  const params = useLocalSearchParams<{ date?: string; view?: string; preview?: string; focus?: string }>();
  const initialDate = params.date && isDate(params.date) ? params.date : undefined;
  const initialView = isCalendarView(params.view) ? params.view : 'day';
  const initialPreview = params.preview === '1';
  const focusStart = params.focus && isTime(params.focus) ? params.focus : undefined;
  return <DragLayer><CalendarScreen key={`${initialDate ?? 'today'}:${initialView}:${initialPreview}:${focusStart}`} initialDate={initialDate} initialView={initialView} initialPreview={initialPreview} focusStart={focusStart} /></DragLayer>;
}

function CalendarScreen({ initialDate, initialView, initialPreview, focusStart }: { initialDate?: string; initialView: CalendarView; initialPreview: boolean; focusStart?: string }) {
  const router = useRouter();
  const { data, busy, update } = useApp();
  const [proposed, setProposed] = useState<CalendarEvent[]>([]);
  const [demoMoves, setDemoMoves] = useState<CalendarEvent[]>([]);
  const [failedMove, setFailedMove] = useState(false);
  const { colors, preferences, t } = useUI();
  const { fontScale } = useWindowDimensions();
  const [today, setToday] = useState(localDateKey());
  const [selected, setSelected] = useState(initialDate ?? today);
  const [currentView, setView] = useState<CalendarView>(initialView);
  const target = useRef<TaskTarget>(null);
  const [drawer, setDrawer] = useState(false);
  const [placing, setPlacing] = useState(false);
  const view = placing && currentView !== 'month' ? 'week' : currentView;
  const [choosing, setChoosing] = useState(false);
  const [dateInput, setDateInput] = useState(selected);
  const [dateError, setDateError] = useState(false);
  const [showExamples, setShowExamples] = useState(initialPreview);
  const weekMode = placing ? 'grid' : preferences.weekMode ?? 'grid';
  const [modeError, setModeError] = useState(false);
  async function setWeekMode(mode: 'grid' | 'list') {
    setModeError(false);
    try { await update(snapshot => ({ ...snapshot, preferences: { ...snapshot.preferences, weekMode: mode } })); }
    catch { setModeError(true); }
  }
  const [weekZoom, setWeekZoom] = useState(1);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState(false);
  const month = view === 'month';
  const isWeekGrid = view === 'week' && weekMode === 'grid';
  useEffect(() => {
    const refresh = () => {
      const next = localDateKey();
      setSelected((current) => current === today ? next : current);
      setToday(next);
    };
    const listener = AppState.addEventListener('change', (state) => { if (state === 'active') refresh(); });
    const interval = setInterval(refresh, 60_000);
    return () => { listener.remove(); clearInterval(interval); };
  }, [today]);

  const isExample = showExamples && data.events.length === 0;
  const calendarEvents = isExample ? exampleSchedule(today, preferences.language).map(item => demoMoves.find(move => move.id === item.id) ?? item) : data.events;
  const period = periodEvents(calendarEvents, view, selected, today);
  const greetingName = preferences.displayName || (isExample ? 'Louis' : '');
  const visible = view === 'month' ? period.filter((event) => event.date === selected) : period;
  const relative = selected === today ? t('today') : selected === addDays(today, 1) ? t('tomorrow') : selected === addDays(today, 2) ? t('afterTomorrow') : longDate(selected, preferences);
  const periodTitle = view === 'month' ? monthTitle(selected, preferences.language) : relative;
  const previousLabel = view === 'week' ? 'previousWeek' : view === 'month' ? 'previousMonth' : 'previous';
  const nextLabel = view === 'week' ? 'nextWeek' : view === 'month' ? 'nextMonth' : 'next';
  const grouped = eventsByDate(calendarEvents);

  function offerMove(items: CalendarEvent[]) {
    setFailedMove(false);
    setProposed(items);
  }
  async function commitMove(item: CalendarEvent) {
    if (busy) return;
    try {
      if (isExample) setDemoMoves(previous => upsertEvent(previous, item));
      else await update(snapshot => ({ ...snapshot, events: upsertEvent(snapshot.events, item) }));
      setSelected(item.date);
      setProposed([]);
    } catch { setFailedMove(true); }
  }
  function stepWeek(step: number) { setSelected(date => addDays(date, step * 7)); }
  function move(direction: number) {
    setSelected(view === 'month' ? addMonths(selected, direction) : addDays(selected, direction * (view === 'week' ? 7 : 1)));
  }
  function openDay(date: string) { setSelected(date); setView('day'); setChoosing(false); }
  function addEvent() { router.push({ pathname: '/event', params: { date: view === 'agenda' ? today : selected, view } }); }
  function chooseDate() { setDateInput(displayDate(selected, preferences)); setDateError(false); setChoosing(!choosing); }
  function openEvent(event: CalendarEvent) {
    router.push({ pathname: '/event', params: isExample ? { example: event.id, date: event.date, view } : { id: event.id, view } });
  }

  if (searching) {
    const results = searchEvents(calendarEvents, query, pending, preferences);
    return <Page>
      <Button secondary label={'‹  ' + t('back')} onPress={() => setSearching(false)} />
      <TextInput autoFocus accessibilityLabel={t('search')} placeholder={t('searchHint')} placeholderTextColor={colors.muted}
        value={query} onChangeText={setQuery} style={[styles.field, { color: colors.ink, backgroundColor: colors.surface, borderColor: colors.line }]} />
      <Button label={t('pending')} secondary={!pending} onPress={() => setPending(!pending)} />
      {!results.length && <Notice>{t('noResults')}</Notice>}
      {results.map(event => <View key={event.id} style={{ gap: 6 }}>
        <Text style={[styles.label, { color: colors.ink }]}>{longDate(event.date, preferences)}</Text>
        <EventCard event={event} example={isExample} last onPress={() => openEvent(event)} />
      </View>)}
    </Page>;
  }

  return <><Page floating={<FloatingAdd onPress={addEvent} />} scrollable={(!isWeekGrid && !month) || choosing} wide={isWeekGrid || month}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4 }}>
      <IconButton icon="settings" label={t('settings')} onPress={() => router.push('/settings')} />
      <View style={{ flex: 1, alignItems: 'center', gap: 1 }}>
        <Text numberOfLines={1} accessibilityRole="header" style={{ color: colors.ink, fontSize: 19, lineHeight: 24, fontWeight: '600', textAlign: 'center', letterSpacing: -0.4 }}>{greetingName ? `${t('hello')} ${greetingName},` : t('greeting')}</Text>
        <Text numberOfLines={1} style={{ color: colors.ink, fontSize: 13, lineHeight: 20, textAlign: 'center' }}>{t(isExample && view !== 'day' ? 'examplesCalendar' : 'greetingSubtitle')}</Text>
      </View>
      <IconButton icon="search" label={t('search')} onPress={() => setSearching(true)} />
      <IconButton icon="agenda" label={t('agenda')} onPress={() => { setView('agenda'); setChoosing(false); }} />
      <IconButton icon="tasks" label={preferences.language === 'fr' ? 'Mes tâches' : 'My tasks'} onPress={() => { setChoosing(false); setDrawer(true); }} />
    </View>
    {view === 'day' && <DiscoveryCard today={today} />}
    <View style={[styles.row, { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.line, borderRadius: 15, padding: 4, gap: 3 }]}>
      {(['day', 'week', 'month', 'agenda'] as const).map((mode) => <Pressable key={mode} accessibilityRole="tab" accessibilityState={{ selected: mode === view }} onPress={() => { setView(mode); setChoosing(false); }}
        style={{ flexGrow: 1, flexBasis: fontScale > 1.2 ? '45%' : '20%', minHeight: 42, justifyContent: 'center', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 5, borderRadius: 11, backgroundColor: mode === view ? colors.soft : 'transparent' }}>
        <Text style={{ color: mode === view ? colors.ink : colors.muted, fontSize: 13, lineHeight: 20, fontWeight: mode === view ? '700' : '500' }}>{t(mode)}</Text>
      </Pressable>)}
    </View>
    {view !== 'agenda' ? <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
        {view === 'day' ? <>
          <Pressable accessibilityRole="button" accessibilityLabel={t(isExample ? 'hideExample' : 'today')} onPress={() => { if (isExample) setShowExamples(false); else setSelected(today); }} style={{ flex: 1, minHeight: 46, justifyContent: 'center', gap: 3 }}>
            <Text numberOfLines={1} accessibilityRole="header" style={{ color: colors.ink, fontSize: 19, lineHeight: 24, fontWeight: '700', letterSpacing: -0.4 }}>{relative}</Text>
            <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 17 }}>{isExample ? `${t('exampleLabel')}  ×` : `${displayDate(selected, preferences)} · ${eventCount(visible.length, preferences.language)}`}</Text>
          </Pressable>
          <IconButton icon="previous" label={t(previousLabel)} onPress={() => move(-1)} />
          <IconButton icon="next" label={t(nextLabel)} onPress={() => move(1)} />
          <IconButton icon="calendar" label={t('chooseDate')} onPress={chooseDate} />
        </> : view === 'week' ? <WeekPicker grouped={grouped} selected={selected} onSelect={setSelected} /> : <>
          {month && <IconButton icon="today" label={t('thisMonth')} onPress={() => setSelected(today)} />}
          <IconButton icon="previous" label={t(previousLabel)} onPress={() => move(-1)} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text accessibilityRole="header" style={[styles.label, { color: colors.ink, textAlign: 'center' }]}>{periodTitle}</Text>
            <Text style={[styles.small, { color: colors.muted, textAlign: 'center' }]}>{eventCount(period.length, preferences.language)}</Text>
          </View>
          <IconButton icon="next" label={t(nextLabel)} onPress={() => move(1)} />
          {month && <IconButton icon="calendar" label={t('chooseDate')} onPress={chooseDate} />}
        </>}
      </View>
      {view === 'day' && <View style={{ flexDirection: 'row', gap: 9 }}>
        {Array.from({ length: 5 }, (_, index) => addDays(selected, index - 2)).map((date) => {
          const active = date === selected;
          const items = grouped.get(date) ?? [];
          const count = items.length;
          return <Pressable key={date} accessibilityRole="button" accessibilityLabel={`${longDate(date, preferences)}, ${eventCount(count, preferences.language)}`} accessibilityState={{ selected: active }} onPress={() => setSelected(date)}
            style={{ flex: 1, minHeight: 66, paddingVertical: 7, borderRadius: 15, gap: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? colors.highlight : colors.surface, borderWidth: 1, borderColor: active ? colors.onHighlight : colors.line }}>
            <Text style={{ fontSize: 12, lineHeight: 18, color: active ? colors.onHighlight : colors.muted }}>{shortDay(date, preferences.language)}</Text>
            <Text style={{ fontSize: 21, lineHeight: 28, fontWeight: active ? '600' : '400', color: active ? colors.onHighlight : colors.ink }}>{Number(date.slice(-2))}</Text>
            <EventDots events={items} />
          </Pressable>;
        })}
      </View>}
      {modeError && <Notice error>{t('saveError')}</Notice>}
      {view === 'week' && <View style={[styles.row, { justifyContent: 'space-between', gap: 2 }]}>
        <View style={[styles.row, { gap: 2, padding: 3, borderRadius: 13, backgroundColor: colors.soft }]}>
          {(['grid', 'list'] as const).map((mode) => <Pressable key={mode} accessibilityRole="button" accessibilityLabel={t(mode === 'grid' ? 'timeGrid' : 'listView')} accessibilityState={{ selected: mode === weekMode }} disabled={busy} onPress={() => void setWeekMode(mode)} style={{ minHeight: 40, paddingHorizontal: 12, borderRadius: 10, justifyContent: 'center', backgroundColor: mode === weekMode ? colors.surface : 'transparent' }}>
            <Text style={{ color: colors.ink, fontSize: 12, lineHeight: 19, fontWeight: '600' }}>{t(mode === 'grid' ? 'timeGrid' : 'listView')}</Text>
          </Pressable>)}
        </View>
        <View style={[styles.row, { gap: 0 }]}>
          {isWeekGrid && <IconButton icon={weekZoom > 1 ? 'contract' : 'expand'} label={t(weekZoom > 1 ? 'fitWeek' : 'zoomWeek')} onPress={() => setWeekZoom(weekZoom > 1 ? 1 : 3)} />}
          <IconButton icon="today" label={t('thisWeek')} onPress={() => setSelected(today)} />
          <IconButton icon="calendar" label={t('chooseDate')} onPress={chooseDate} />
        </View>
      </View>}
      {choosing && <View style={{ gap: 12 }}>
        <Text style={[styles.label, { color: colors.ink }]}>{t('date')} · {dateHint(preferences)}</Text>
        <TextInput accessibilityLabel={`${t('date')} ${dateHint(preferences)}`} value={dateInput} onChangeText={setDateInput} placeholder={displayDate('2026-12-31', preferences)} maxLength={10} placeholderTextColor={colors.muted} autoCapitalize="none" style={[styles.field, { color: colors.ink, backgroundColor: colors.surface, borderColor: colors.line }]} />
        {dateError && <Notice error>{t('invalidDate')}</Notice>}
        <Button label={t('showDate')} onPress={() => { const date = parseDateInput(dateInput, preferences); if (!isDate(date)) { setDateError(true); return; } setSelected(date); setChoosing(false); }} />
      </View>}
    </> : <View style={{ gap: 5 }}><Text accessibilityRole="header" style={{ color: colors.ink, fontSize: 24, lineHeight: 32, fontWeight: '600' }}>{t('agenda')}</Text><Text style={[styles.small, { color: colors.muted }]}>{t('upcoming')}</Text></View>}
    {month && !choosing && <>
      <MonthOverview target={target} onDrop={offerMove} onEdge={move} onStep={stepWeek} selected={selected} today={today} events={calendarEvents} onSelect={openDay} />
    </>}
    {month ? null : view === 'week' ? weekMode === 'grid' ? <WeekTimeGrid target={target} onDrop={offerMove} onStep={stepWeek} key={fontScale} selected={selected} events={period} scale={weekZoom} setScale={setWeekZoom} example={isExample} focusStart={focusStart} height={choosing ? 500 : undefined} onSelect={openDay} onEvent={openEvent} onCreate={(date, start) => router.push({ pathname: '/event', params: { date, start, view: 'week' } })} /> : <WeekOverview onStep={stepWeek} selected={selected} today={today} events={period} onSelect={openDay} /> : visible.length === 0 ? <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line, paddingVertical: 28, gap: 14 }]}>
      <Icon name="calendar" size={32} color={colors.muted} />
      <Text accessibilityRole="header" style={{ fontSize: 23, lineHeight: 30, fontWeight: '600', color: colors.ink }}>{t(view === 'agenda' ? 'emptyAgenda' : 'empty')}</Text>
      <Text style={[styles.body, { color: colors.muted }]}>{t(view === 'agenda' ? 'emptyAgendaBody' : 'emptyBody')}</Text>
      {view === 'day' && <Button label={t('showExample')} onPress={() => setShowExamples(true)} />}
    </View> : <View style={{ gap: 11 }}>{visible.map((event, index) => <View key={event.id} style={{ gap: 12 }}>
      {view === 'agenda' && (index === 0 || visible[index - 1].date !== event.date) && <Text accessibilityRole="header" style={[styles.label, { color: colors.ink, marginTop: 8 }]}>{longDate(event.date, preferences)}</Text>}
      <EventCard event={event} example={isExample} last={index === visible.length - 1 || (view === 'agenda' && visible[index + 1].date !== event.date)}
        onPress={() => openEvent(event)} />
    </View>)}</View>}
    {proposed.length > 0 && <Modal transparent animationType="fade" onRequestClose={() => !busy && setProposed([])}>
      <View style={{ flex: 1, backgroundColor: '#0009', justifyContent: 'center', padding: 22 }}>
        <ScrollView style={{ flexGrow: 0, backgroundColor: colors.surface, borderRadius: 22 }} contentContainerStyle={{ padding: 20, gap: 14 }}>
          <Text style={[styles.label, { color: colors.ink }]}>{preferences.language === 'fr' ? 'Déplacer vers le' : 'Move to'} {displayDate(proposed[0].date, preferences)}</Text>
          {proposed.map(item => <View key={item.id} style={{ gap: 6 }}>
            {!!conflicts(calendarEvents, item, item.id).length && <Notice error>{t('conflictBody')}</Notice>}
            <Button disabled={busy} label={item.title + ' · ' + (item.allDay ? t('allDay') : item.start + '–' + item.end)} onPress={() => void commitMove(item)} />
          </View>)}
          {failedMove && <Notice error>{t('saveError')}</Notice>}
          <Button secondary disabled={busy} label={t('cancel')} onPress={() => setProposed([])} />
        </ScrollView>
      </View>
    </Modal>}
    {isExample && !isWeekGrid && !month && <Text style={[styles.small, { color: colors.muted }]}>{t('exampleHint')}</Text>}
    {!isWeekGrid && !month && <Text style={{ fontSize: 11, lineHeight: 18, color: colors.muted, textAlign: 'center', marginTop: 6 }}>LifeFlow · {t('localOnly')}</Text>}
  </Page>
  {drawer && <TaskDrawer canDrag={currentView === 'week' || currentView === 'month'} target={target} date={selected} dragging={setPlacing} close={date => {
    setDrawer(false); setPlacing(false);
    if (date) {
      setSelected(date);
      if (currentView === 'agenda' && date < today) setView('day');
    }
  }} />}
  </>;
}
