import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useState } from 'react';
import type { CalendarEvent } from '../domain/calendar';
import { monthCells, weekDates } from '../domain/views';
import { eventsByDate } from '../domain/previews';
import { EventChip, EventDots, MonthEventLabels } from './EventPreviews';
import { eventCount, longDate, shortDay } from '../utils/format';
import { styles, useUI } from './ui';

type Props = { selected: string; today: string; events: CalendarEvent[]; onSelect: (date: string) => void };

export function WeekOverview({ selected, today, events, onSelect }: Props) {
  const { colors, preferences, t } = useUI();
  return <View style={{ gap: 12 }}>
    <Text style={[styles.body, { color: colors.muted }]}>{t('weekHint')}</Text>
    {weekDates(selected).map((date) => {
      const items = events.filter((event) => event.date === date);
      const isToday = date === today;
      return <Pressable key={date} accessibilityRole="button" accessibilityLabel={`${longDate(date, preferences.language)}, ${eventCount(items.length, preferences.language)}${isToday ? `, ${t('today')}` : ''}. ${t('openDay')}`}
        accessibilityState={{ selected: date === selected }} onPress={() => onSelect(date)}
        style={({ pressed }) => [styles.card, { borderColor: isToday ? colors.accent : colors.line, borderWidth: isToday ? 2 : 1, backgroundColor: date === selected ? colors.soft : colors.surface, opacity: pressed ? 0.7 : 1 }]}>
        <View style={[styles.row, { alignItems: 'flex-start', justifyContent: 'space-between' }]}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.label, { color: colors.ink }]}>{longDate(date, preferences.language)}</Text>
            {isToday && <Text style={[styles.small, { color: colors.accent, fontWeight: '700' }]}>{t('today')}</Text>}
          </View>
          <Text style={[styles.small, { color: colors.muted }]}>{eventCount(items.length, preferences.language)}</Text>
        </View>
        {items.length === 0 ? <Text style={[styles.body, { color: colors.muted }]}>{t('noEvents')}</Text> : items.slice(0, 2).map((event) => <EventChip key={event.id} event={event} />)}
        {items.length > 2 && <Text style={[styles.small, { color: colors.muted }]}>+{items.length - 2} {t(items.length === 3 ? 'moreEvent' : 'moreEvents')}</Text>}
      </Pressable>;
    })}
  </View>;
}

export function MonthOverview({ selected, today, events, onSelect }: Props) {
  const { colors, preferences, t } = useUI();
  const { width, fontScale } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
  const cells = monthCells(selected);
  // Fit all seven days on narrow phones; allow scrolling only when enlarged text needs it.
  const availableWidth = measuredWidth ?? Math.min(width, 760) - 48;
  const gridWidth = Math.max(252 * fontScale, availableWidth);
  const grouped = eventsByDate(events);
  const showTitles = gridWidth / 7 >= 76 && fontScale <= 1.25;
  return <View onLayout={(event) => setMeasuredWidth(event.nativeEvent.layout.width)} style={{ gap: 14 }}>
    <Text style={[styles.body, { color: colors.muted }]}>{t('monthHint')}</Text>
    {gridWidth > availableWidth && <Text style={[styles.small, { color: colors.muted }]}>{t('calendarScrollHint')}</Text>}
    <ScrollView horizontal contentContainerStyle={{ width: gridWidth }}>
      <View style={{ width: gridWidth, gap: 5 }}>
        <View style={{ flexDirection: 'row' }}>{Array.from({ length: 7 }, (_, index) => <Text key={index} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: `${100 / 7}%`, textAlign: 'center', fontSize: 14, lineHeight: 24, fontWeight: '600', color: colors.muted }}>{shortDay(`2026-06-${String(index + 1).padStart(2, '0')}`, preferences.language)}</Text>)}</View>
        {Array.from({ length: cells.length / 7 }, (_, row) => <View key={row} style={{ flexDirection: 'row' }}>
          {cells.slice(row * 7, row * 7 + 7).map((cell, col) => {
            const date = cell.date;
            if (!date) return <View key={`blank-${col}`} style={{ width: `${100 / 7}%` }} />;
            const active = date === selected;
            const isToday = date === today;
            const items = grouped.get(date) ?? [];
            const count = items.length;
            return <Pressable key={date} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`${longDate(date, preferences.language)}, ${eventCount(count, preferences.language)}${isToday ? `, ${t('today')}` : ''}`}
              onPress={() => onSelect(date)}
              style={({ pressed }) => ({ width: `${100 / 7}%`, minHeight: showTitles ? 112 : 66, paddingVertical: 9, alignItems: 'center', justifyContent: showTitles ? 'flex-start' : 'center', gap: 4, borderRadius: 14, borderWidth: isToday ? 2 : 1, borderColor: isToday ? colors.accent : colors.background, backgroundColor: active ? colors.accent : cell.inMonth ? colors.surface : colors.soft, opacity: pressed ? 0.7 : 1 })}>
              <Text style={{ fontSize: 18, lineHeight: 26, fontWeight: active || isToday ? '700' : '500', color: active ? colors.onAccent : cell.inMonth ? colors.ink : colors.muted }}>{Number(date.slice(-2))}</Text>
              {showTitles ? <MonthEventLabels events={items} contrast={active} /> : <EventDots events={items} contrast={active} />}
            </Pressable>;
          })}
        </View>)}
      </View>
    </ScrollView>
    <Text style={[styles.small, { color: colors.muted }]}>{t('calendarLegend')}</Text>
  </View>;
}
