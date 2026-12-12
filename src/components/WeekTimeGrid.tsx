import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import type { CalendarEvent } from '../domain/calendar';
import { conflicts, localDateKey } from '../domain/calendar';
import { eventsByDate } from '../domain/previews';
import { DAY_MINUTES, layoutDayEvents, minuteTime, timeMinutes } from '../domain/timeline';
import { weekDates } from '../domain/views';
import { eventCount, longDate, shortDay } from '../utils/format';
import { Button, Heading, IconButton, mixColor, styles, useUI } from './ui';

type Props = {
  selected: string;
  events: CalendarEvent[];
  zoomed: boolean;
  example: boolean;
  height?: number;
  focusStart?: string;
  onSelect: (date: string) => void;
  onEvent: (event: CalendarEvent) => void;
  onCreate: (date: string, start: string) => void;
};

export function WeekTimeGrid({ selected, events, zoomed, example, height, focusStart, onSelect, onEvent, onCreate }: Props) {
  const { colors, dark, preferences, t } = useUI();
  const { fontScale } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(340);
  const [bodyWidth, setBodyWidth] = useState<number | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [detail, setDetail] = useState<CalendarEvent | null>(null);
  const vertical = useRef<ScrollView>(null);
  const header = useRef<ScrollView>(null);
  const body = useRef<ScrollView>(null);
  const positioned = useRef(false);
  const days = weekDates(selected);
  const grouped = eventsByDate(events);
  const gutter = 44;
  const contentWidth = bodyWidth ?? availableWidth - gutter;
  const dayWidth = zoomed ? Math.max(168 * fontScale, contentWidth / 3) : contentWidth / 7;
  const selectedIndex = days.indexOf(selected);
  const horizontalTarget = zoomed ? Math.max(0, (selectedIndex + 0.5) * dayWidth - contentWidth / 2) : 0;
  const hourHeight = 46 * Math.max(1, fontScale);
  const perMinute = hourHeight / 60;
  const gridHeight = DAY_MINUTES * perMinute;
  const today = localDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const hours = Array.from({ length: 24 }, (_, hour) => hour);

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = setInterval(refresh, 30_000);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') refresh(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);

  useEffect(() => {
    if (bodyWidth === null) return;
    body.current?.scrollTo({ x: horizontalTarget, animated: false });
    header.current?.scrollTo({ x: horizontalTarget, animated: false });
  }, [bodyWidth, horizontalTarget]);

  function placeInitialTime() {
    if (positioned.current) return;
    positioned.current = true;
    const firstEvent = events.length ? Math.min(...events.map((event) => timeMinutes(event.start))) : 9 * 60;
    const minute = focusStart ? timeMinutes(focusStart) - 60 : days.includes(today) ? nowMinutes - 120 : firstEvent - 60;
    vertical.current?.scrollTo({ y: Math.max(0, Math.min(20 * 60, minute)) * perMinute, animated: false });
  }

  function placeInitialDay() {
    if (bodyWidth === null) return;
    body.current?.scrollTo({ x: horizontalTarget, animated: false });
    header.current?.scrollTo({ x: horizontalTarget, animated: false });
  }

  return <View onLayout={(event) => setAvailableWidth(event.nativeEvent.layout.width)} style={{ flex: height ? 0 : 1, height, minHeight: 220, gap: 5 }}>
    <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.line, paddingBottom: 8 }}>
      <View style={{ width: gutter }} />
      <ScrollView horizontal scrollEnabled={false} ref={header} showsHorizontalScrollIndicator={false} style={{ width: contentWidth, flexGrow: 0, flexShrink: 1 }}>
        <View style={{ flexDirection: 'row', width: dayWidth * 7 }}>
          {days.map((date) => <Pressable key={date} accessibilityRole="button" accessibilityLabel={`${longDate(date, preferences.language)}, ${eventCount((grouped.get(date) ?? []).length, preferences.language)}. ${t('openDay')}`} onPress={() => onSelect(date)} style={{ width: dayWidth, minHeight: 58, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Text style={{ color: date === today ? '#ACC8F4' : colors.muted, fontSize: 11, lineHeight: 16, fontWeight: '600' }}>{shortDay(date, preferences.language)}</Text>
            <View style={{ minWidth: 31, minHeight: 31, borderRadius: 18, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: date === today ? '#ACC8F4' : date === selected ? colors.highlight : 'transparent' }}>
              <Text style={{ color: date === today ? '#182335' : colors.ink, fontSize: 20, lineHeight: 27, fontWeight: '500' }}>{Number(date.slice(-2))}</Text>
            </View>
          </Pressable>)}
        </View>
      </ScrollView>
    </View>
    <ScrollView ref={vertical} nestedScrollEnabled onContentSizeChange={placeInitialTime} keyboardShouldPersistTaps="handled" style={{ flex: 1 }}>
      <View style={{ height: gridHeight + 8, flexDirection: 'row' }}>
        <View style={{ width: gutter, height: gridHeight }}>
          {hours.map((hour) => <Text key={hour} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: Math.max(0, hour * hourHeight - 7), left: 0, color: colors.muted, fontSize: 10, lineHeight: 15 }}>{`${String(hour).padStart(2, '0')}:00`}</Text>)}
        </View>
        <ScrollView ref={body} horizontal nestedScrollEnabled scrollEnabled={zoomed} onLayout={(event) => setBodyWidth(event.nativeEvent.layout.width)} onContentSizeChange={placeInitialDay} showsHorizontalScrollIndicator={zoomed}
          onScroll={(event) => header.current?.scrollTo({ x: event.nativeEvent.contentOffset.x, animated: false })} scrollEventThrottle={16} style={{ flex: 1 }}>
          <View style={{ width: dayWidth * 7, height: gridHeight, flexDirection: 'row' }}>
            {days.map((date) => {
              const dayEvents = grouped.get(date) ?? [];
              const layout = layoutDayEvents(dayEvents, Math.ceil(18 / perMinute));
              return <View key={date} style={{ width: dayWidth, height: gridHeight }}>
                {hours.map((hour) => <Pressable key={hour} accessibilityRole="button" accessibilityLabel={`${t('addAtTime')}, ${longDate(date, preferences.language)}, ${minuteTime(hour * 60)}`} onPress={() => onCreate(date, minuteTime(hour * 60))}
                  style={({ pressed }) => ({ position: 'absolute', top: hour * hourHeight + 2, left: 2, right: 2, height: hourHeight - 4, borderRadius: 7, backgroundColor: pressed ? colors.highlight : dark ? '#101217' : '#E9EDF3', borderWidth: 0.5, borderColor: dark ? '#252831' : '#DDE1E8' })} />)}
                {layout.map(({ event, start, end, lane, lanes }) => {
                  const blockWidth = Math.max(7, dayWidth / lanes - 4);
                  const blockHeight = Math.max(18, (end - start) * perMinute - 2);
                  const background = mixColor(event.color, dark ? '#131820' : '#FFFFFF', dark ? 0.73 : 0.42);
                  const rgb = [1, 3, 5].map((offset) => parseInt(background.slice(offset, offset + 2), 16));
                  const textColor = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000 > 145 ? '#12171F' : '#FFFFFF';
                  const overlaps = conflicts(dayEvents, event, event.id).length > 0;
                  return <Pressable key={event.id} accessibilityRole="button" accessibilityLabel={`${t('eventDetails')}: ${event.title}, ${longDate(date, preferences.language)}, ${event.start}–${event.end}${overlaps ? `, ${t('overlap')}` : ''}`}
                    onPress={() => setDetail(event)} style={({ pressed }) => ({ position: 'absolute', top: Math.min(start * perMinute, gridHeight - blockHeight), left: lane * dayWidth / lanes + 2, width: blockWidth, height: blockHeight, minHeight: 18, borderRadius: 7, padding: blockWidth >= 35 ? 4 : 1, borderWidth: 1, borderColor: event.color, backgroundColor: background, opacity: pressed ? 0.65 : 1, overflow: 'hidden' })}>
                    {blockWidth >= 27 && <Text numberOfLines={Math.max(1, Math.floor((blockHeight - (blockWidth >= 72 ? 20 : 8)) / 14))} style={{ color: textColor, fontSize: blockWidth >= 72 ? 12 : 10, lineHeight: 14, fontWeight: '600' }}>{event.title}</Text>}
                    {blockWidth >= 72 && blockHeight >= 42 && <Text numberOfLines={1} style={{ color: textColor, fontSize: 10, lineHeight: 15, marginTop: 2 }}>{event.start}–{event.end}</Text>}
                    {blockWidth < 27 && <View style={{ width: 3, height: 12, borderRadius: 2, backgroundColor: textColor, marginTop: 4, alignSelf: 'center' }} />}
                  </Pressable>;
                })}
                {date === today && <View pointerEvents="none" accessible accessibilityLabel={`${t('currentTime')} ${minuteTime(nowMinutes)}`} style={{ position: 'absolute', top: nowMinutes * perMinute, left: 0, right: 0, borderTopWidth: 2, borderColor: '#ACC8F4', zIndex: 10 }}>
                  <View style={{ position: 'absolute', top: -5, left: -3, width: 8, height: 8, borderRadius: 4, backgroundColor: '#ACC8F4' }} />
                </View>}
              </View>;
            })}
          </View>
        </ScrollView>
      </View>
    </ScrollView>
    <Text style={{ color: colors.muted, fontSize: 10, lineHeight: 15 }}>{t('gridHint')}</Text>
    <Modal transparent animationType="fade" visible={detail !== null} onRequestClose={() => setDetail(null)}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 22, backgroundColor: '#00000099' }}>
        <Pressable accessible={false} onPress={() => setDetail(null)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        {detail && <View accessibilityViewIsModal onAccessibilityEscape={() => setDetail(null)} style={{ width: '100%', maxWidth: 440, maxHeight: '90%', alignSelf: 'center', padding: 22, borderRadius: 24, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface }}><ScrollView contentContainerStyle={{ gap: 16 }}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}><Text style={[styles.small, { color: colors.muted }]}>{t('eventDetails')}</Text><IconButton icon="close" label={t('close')} onPress={() => setDetail(null)} /></View>
          <View style={{ width: 42, height: 5, borderRadius: 3, backgroundColor: detail.color }} />
          <Heading>{detail.title}</Heading>
          <Text style={[styles.body, { color: colors.ink }]}>{longDate(detail.date, preferences.language)}</Text>
          <Text style={[styles.body, { color: colors.ink }]}>{detail.start} — {detail.end}</Text>
          {!!detail.location && <View style={styles.row}><Ionicons name="location-outline" size={18} color={colors.muted} /><Text style={[styles.body, { color: colors.muted, flex: 1 }]}>{detail.location}</Text></View>}
          {conflicts(events, detail, detail.id).length > 0 && <Text style={[styles.small, { color: colors.danger }]}>{t('overlap')}</Text>}
          {example && <Text style={[styles.small, { color: colors.muted }]}>{t('exampleHint')}</Text>}
          <Button label={t(example ? 'makeFromExample' : 'editEvent')} onPress={() => { setDetail(null); onEvent(detail); }} />
        </ScrollView></View>}
      </View>
    </Modal>
  </View>;
}
