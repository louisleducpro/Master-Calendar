import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Pressable, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { MonthOverview, WeekOverview } from '../components/CalendarOverviews';
import { DiscoveryCard } from '../components/DiscoveryCard';
import { EventCard } from '../components/EventCard';
import { EventDots } from '../components/EventPreviews';
import { WeekTimeGrid } from '../components/WeekTimeGrid';
import { Button, FloatingAdd, IconButton, Notice, Page, styles, useUI } from '../components/ui';
import { addDays, isDate, isTime, localDateKey } from '../domain/calendar';
import type { CalendarEvent } from '../domain/calendar';
import { exampleSchedule } from '../domain/examples';
import { eventsByDate } from '../domain/previews';
import { addMonths, isCalendarView, periodEvents, weekDates } from '../domain/views';
import type { CalendarView } from '../domain/views';
import { useApp } from '../state/AppProvider';
import { displayDate, eventCount, longDate, monthTitle, shortDay } from '../utils/format';

export default function HomeScreen() {
  const params = useLocalSearchParams<{ date?: string; view?: string; preview?: string; focus?: string }>();
  const initialDate = params.date && isDate(params.date) ? params.date : undefined;
  const initialView = isCalendarView(params.view) ? params.view : 'day';
  const initialPreview = params.preview === '1';
  const focusStart = params.focus && isTime(params.focus) ? params.focus : undefined;
  return <CalendarScreen key={`${initialDate ?? 'today'}:${initialView}:${initialPreview}:${focusStart}`} initialDate={initialDate} initialView={initialView} initialPreview={initialPreview} focusStart={focusStart} />;
}

function CalendarScreen({ initialDate, initialView, initialPreview, focusStart }: { initialDate?: string; initialView: CalendarView; initialPreview: boolean; focusStart?: string }) {
  const router = useRouter();
  const { data } = useApp();
  const { colors, preferences, t } = useUI();
  const { fontScale } = useWindowDimensions();
  const [today, setToday] = useState(localDateKey());
  const [selected, setSelected] = useState(initialDate ?? today);
  const [view, setView] = useState<CalendarView>(initialView);
  const [choosing, setChoosing] = useState(false);
  const [dateInput, setDateInput] = useState(selected);
  const [dateError, setDateError] = useState(false);
  const [showExamples, setShowExamples] = useState(initialPreview);
  const [weekMode, setWeekMode] = useState<'grid' | 'list'>('grid');
  const [weekZoom, setWeekZoom] = useState(false);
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
  const calendarEvents = isExample ? exampleSchedule(today, preferences.language) : data.events;
  const period = periodEvents(calendarEvents, view, selected, today);
  const greetingName = preferences.displayName || (isExample ? 'Louis' : '');
  const visible = view === 'month' ? period.filter((event) => event.date === selected) : period;
  const week = weekDates(selected);
  const relative = selected === today ? t('today') : selected === addDays(today, 1) ? t('tomorrow') : selected === addDays(today, 2) ? t('afterTomorrow') : longDate(selected, preferences.language);
  const periodTitle = view === 'month' ? monthTitle(selected, preferences.language) : view === 'week' ? `${displayDate(week[0], preferences)} – ${displayDate(week[week.length - 1], preferences)}` : relative;
  const previousLabel = view === 'week' ? 'previousWeek' : view === 'month' ? 'previousMonth' : 'previous';
  const nextLabel = view === 'week' ? 'nextWeek' : view === 'month' ? 'nextMonth' : 'next';
  const grouped = eventsByDate(calendarEvents);

  function move(direction: number) {
    setSelected(view === 'month' ? addMonths(selected, direction) : addDays(selected, direction * (view === 'week' ? 7 : 1)));
  }
  function openDay(date: string) { setSelected(date); setView('day'); setChoosing(false); }
  function addEvent() { router.push({ pathname: '/event', params: { date: view === 'agenda' ? today : selected, view } }); }
  function chooseDate() { setDateInput(selected); setDateError(false); setChoosing(!choosing); }
  function openEvent(event: CalendarEvent) {
    router.push({ pathname: '/event', params: isExample ? { example: event.id, date: event.date, view } : { id: event.id, view } });
  }

  return <Page floating={<FloatingAdd onPress={addEvent} />} scrollable={!isWeekGrid || choosing} wide={isWeekGrid}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4 }}>
      <IconButton icon="menu-outline" label={t('settings')} onPress={() => router.push('/settings')} />
      <View style={{ flex: 1, alignItems: 'center', gap: 1 }}>
        <Text accessibilityRole="header" style={{ color: colors.ink, fontSize: 21, lineHeight: 28, fontWeight: '600', textAlign: 'center', letterSpacing: -0.4 }}>{greetingName ? `${t('hello')} ${greetingName},` : t('greeting')}</Text>
        <Text style={{ color: colors.ink, fontSize: 13, lineHeight: 20, textAlign: 'center' }}>{t(isExample && view !== 'day' ? 'examplesCalendar' : 'greetingSubtitle')}</Text>
      </View>
      <IconButton icon="clipboard-outline" label={t('agenda')} onPress={() => { setView('agenda'); setChoosing(false); }} />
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
            <Text accessibilityRole="header" style={{ color: colors.ink, fontSize: 21, lineHeight: 28, fontWeight: '700', letterSpacing: -0.4 }}>{relative}</Text>
            <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 17 }}>{isExample ? `${t('exampleLabel')}  ×` : `${displayDate(selected, preferences)} · ${eventCount(visible.length, preferences.language)}`}</Text>
          </Pressable>
          <IconButton icon="chevron-back" label={t(previousLabel)} onPress={() => move(-1)} />
          <IconButton icon="chevron-forward" label={t(nextLabel)} onPress={() => move(1)} />
          <IconButton icon="calendar-outline" label={t('chooseDate')} onPress={chooseDate} />
        </> : <>
          <IconButton icon="chevron-back" label={t(previousLabel)} onPress={() => move(-1)} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text accessibilityRole="header" style={[styles.label, { color: colors.ink, textAlign: 'center' }]}>{periodTitle}</Text>
            <Text style={[styles.small, { color: colors.muted, textAlign: 'center' }]}>{eventCount(period.length, preferences.language)}</Text>
          </View>
          <IconButton icon="chevron-forward" label={t(nextLabel)} onPress={() => move(1)} />
        </>}
      </View>
      {view === 'day' && <View style={{ flexDirection: 'row', gap: 9 }}>
        {Array.from({ length: 5 }, (_, index) => addDays(selected, index - 2)).map((date) => {
          const active = date === selected;
          const items = grouped.get(date) ?? [];
          const count = items.length;
          return <Pressable key={date} accessibilityRole="button" accessibilityLabel={`${longDate(date, preferences.language)}, ${eventCount(count, preferences.language)}`} accessibilityState={{ selected: active }} onPress={() => setSelected(date)}
            style={{ flex: 1, minHeight: 66, paddingVertical: 7, borderRadius: 15, gap: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? colors.highlight : colors.surface, borderWidth: 1, borderColor: active ? colors.onHighlight : colors.line }}>
            <Text style={{ fontSize: 12, lineHeight: 18, color: active ? colors.onHighlight : colors.muted }}>{shortDay(date, preferences.language)}</Text>
            <Text style={{ fontSize: 21, lineHeight: 28, fontWeight: active ? '600' : '400', color: active ? colors.onHighlight : colors.ink }}>{Number(date.slice(-2))}</Text>
            <EventDots events={items} />
          </Pressable>;
        })}
      </View>}
      {view === 'week' && <View style={[styles.row, { justifyContent: 'space-between', gap: 2 }]}>
        <View style={[styles.row, { gap: 2, padding: 3, borderRadius: 13, backgroundColor: colors.soft }]}>
          {(['grid', 'list'] as const).map((mode) => <Pressable key={mode} accessibilityRole="button" accessibilityLabel={t(mode === 'grid' ? 'timeGrid' : 'listView')} accessibilityState={{ selected: mode === weekMode }} onPress={() => setWeekMode(mode)} style={{ minHeight: 40, paddingHorizontal: 12, borderRadius: 10, justifyContent: 'center', backgroundColor: mode === weekMode ? colors.surface : 'transparent' }}>
            <Text style={{ color: colors.ink, fontSize: 12, lineHeight: 19, fontWeight: '600' }}>{t(mode === 'grid' ? 'timeGrid' : 'listView')}</Text>
          </Pressable>)}
        </View>
        <View style={[styles.row, { gap: 0 }]}>
          {isWeekGrid && <IconButton icon={weekZoom ? 'contract-outline' : 'expand-outline'} label={t(weekZoom ? 'fitWeek' : 'zoomWeek')} onPress={() => setWeekZoom(!weekZoom)} />}
          <IconButton icon="today-outline" label={t('thisWeek')} onPress={() => setSelected(today)} />
          <IconButton icon="calendar-outline" label={t('chooseDate')} onPress={chooseDate} />
        </View>
      </View>}
      {view === 'month' && <View style={styles.row}>
        <Button secondary label={t('thisMonth')} onPress={() => setSelected(today)} />
        <IconButton filled icon="calendar-outline" label={t('chooseDate')} onPress={chooseDate} />
      </View>}
      {choosing && <View style={{ gap: 12 }}>
        <Text style={[styles.label, { color: colors.ink }]}>{t('date')} · {t('dateHint')}</Text>
        <TextInput accessibilityLabel={`${t('date')} ${t('dateHint')}`} value={dateInput} onChangeText={setDateInput} placeholder="2026-12-12" placeholderTextColor={colors.muted} autoCapitalize="none" style={[styles.field, { color: colors.ink, backgroundColor: colors.surface, borderColor: colors.line }]} />
        {dateError && <Notice error>{t('invalidDate')}</Notice>}
        <Button label={t('showDate')} onPress={() => { if (!isDate(dateInput)) { setDateError(true); return; } setSelected(dateInput); setChoosing(false); }} />
      </View>}
    </> : <View style={{ gap: 5 }}><Text accessibilityRole="header" style={{ color: colors.ink, fontSize: 24, lineHeight: 32, fontWeight: '600' }}>{t('agenda')}</Text><Text style={[styles.small, { color: colors.muted }]}>{t('upcoming')}</Text></View>}
    {view === 'month' && <>
      <MonthOverview selected={selected} today={today} events={calendarEvents} onSelect={setSelected} />
      <View style={{ gap: 6 }}>
        <Text style={[styles.small, { color: colors.muted }]}>{t('selectedDay')}</Text>
        <Text accessibilityRole="header" style={[styles.label, { color: colors.ink }]}>{longDate(selected, preferences.language)}</Text>
        <View style={{ alignSelf: 'flex-start' }}><Button secondary label={t('openDay')} onPress={() => setView('day')} /></View>
      </View>
    </>}
    {view === 'week' ? weekMode === 'grid' ? <WeekTimeGrid key={`${week[0]}:${weekZoom}:${fontScale}`} selected={selected} events={period} zoomed={weekZoom} example={isExample} focusStart={focusStart} height={choosing ? 500 : undefined} onSelect={openDay} onEvent={openEvent} onCreate={(date, start) => router.push({ pathname: '/event', params: { date, start, view: 'week' } })} /> : <WeekOverview selected={selected} today={today} events={period} onSelect={openDay} /> : visible.length === 0 ? <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line, paddingVertical: 28, gap: 14 }]}>
      <Ionicons name="calendar-outline" size={32} color={colors.muted} />
      <Text accessibilityRole="header" style={{ fontSize: 23, lineHeight: 30, fontWeight: '600', color: colors.ink }}>{t(view === 'agenda' ? 'emptyAgenda' : 'empty')}</Text>
      <Text style={[styles.body, { color: colors.muted }]}>{t(view === 'agenda' ? 'emptyAgendaBody' : 'emptyBody')}</Text>
      {view === 'day' && <Button label={t('showExample')} onPress={() => setShowExamples(true)} />}
    </View> : <View style={{ gap: 11 }}>{visible.map((event, index) => <View key={event.id} style={{ gap: 12 }}>
      {view === 'agenda' && (index === 0 || visible[index - 1].date !== event.date) && <Text accessibilityRole="header" style={[styles.label, { color: colors.ink, marginTop: 8 }]}>{longDate(event.date, preferences.language)}</Text>}
      <EventCard event={event} example={isExample} last={index === visible.length - 1 || (view === 'agenda' && visible[index + 1].date !== event.date)}
        onPress={() => openEvent(event)} />
    </View>)}</View>}
    {isExample && !isWeekGrid && <Text style={[styles.small, { color: colors.muted }]}>{t('exampleHint')}</Text>}
    {!isWeekGrid && <Text style={{ fontSize: 11, lineHeight: 18, color: colors.muted, textAlign: 'center', marginTop: 6 }}>LifeFlow · {t('localOnly')}</Text>}
  </Page>;
}
