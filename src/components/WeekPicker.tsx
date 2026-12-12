import { useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import type { CalendarEvent } from '../domain/calendar';
import { addMonths, monthCells, weekDates } from '../domain/views';
import { longDate, monthTitle, shortDay } from '../utils/format';
import Icon from './Icon';
import { IconButton, styles, useUI } from './ui';

export function WeekPicker({ grouped, selected, onSelect }: { grouped: Map<string, CalendarEvent[]>; selected: string; onSelect: (date: string) => void }) {
  const { colors, preferences, t } = useUI();
  const { height } = useWindowDimensions();
  const [month, setMonth] = useState<string | null>(null);
  const week = weekDates(selected);
  const months = [...new Set(week.map(day => day.slice(0, 7)))];
  const title = months.map(key => monthTitle(key + '-01', preferences.language).split(' ')[0]).join(' / ');
  const cellHeight = Math.min(40, Math.max(29, (height - 590) / 6));
  const close = () => setMonth(null);

  return <View style={{ width: '100%' }}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: !!month }}
      onPress={() => setMonth(month ? null : selected)}
      style={[styles.row, { minHeight: 44, justifyContent: 'center', gap: 6 }]}>
      <Text style={{ color: colors.ink, fontSize: 19, fontWeight: '700', flexShrink: 1 }}>{title}</Text>
      <Icon name={month ? 'up' : 'down'} size={18} color={colors.accent} />
    </Pressable>
    {month && <ScrollView nestedScrollEnabled style={{ maxHeight: Math.max(138, height - 525), flexGrow: 0 }}>
        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          <IconButton icon="previous" label={t('previousMonth')} onPress={() => setMonth(addMonths(month, -1))} />
          <Text style={[styles.label, { color: colors.ink }]}>{monthTitle(month, preferences.language)}</Text>
          <IconButton icon="next" label={t('nextMonth')} onPress={() => setMonth(addMonths(month, 1))} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {weekDates('2026-06-01').map(day => <Text key={day} style={{ width: '14.2857%', textAlign: 'center', color: colors.muted, fontSize: 12, paddingVertical: 6 }}>{shortDay(day, preferences.language)[0]}</Text>)}
          {monthCells(month).map(({ date, inMonth }, i) => <View key={i} style={{ width: '14.2857%', backgroundColor: date && week.includes(date) ? colors.soft : 'transparent' }}>
            {date && inMonth && <Pressable accessibilityRole="button" accessibilityLabel={longDate(date, preferences)} accessibilityState={{ selected: date === selected }}
              onPress={() => { onSelect(date); close(); }}
              style={{ minHeight: cellHeight, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: date === selected ? colors.highlight : 'transparent' }}>
              <Text style={{ color: date === selected ? colors.onHighlight : colors.ink, fontWeight: date === selected ? '700' : '400' }}>{Number(date.slice(-2))}</Text>
              {grouped.has(date) && <View style={{ position: 'absolute', bottom: 2, width: 4, height: 4, borderRadius: 2, backgroundColor: grouped.get(date)?.[0].color }} />}
            </Pressable>}
          </View>)}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} key={month.slice(0, 7)}
          contentContainerStyle={{ gap: 5, paddingVertical: 5 }}>
          {Array.from({ length: 12 }, (_, i) => addMonths(month, i - 1)).map(day => {
            const active = day === month;
            const label = monthTitle(day, preferences.language);
            return <Pressable key={day} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }}
              onPress={() => setMonth(day)} style={{ backgroundColor: active ? colors.highlight : colors.soft, borderRadius: 12, paddingHorizontal: 14, minHeight: 35, justifyContent: 'center' }}>
              <Text style={{ color: active ? colors.onHighlight : colors.ink, fontWeight: '600' }}>{label.split(' ')[0].slice(0, 4)}{day.slice(5, 7) === '01' ? ' ' + day.slice(0, 4) : ''}</Text>
            </Pressable>;
          })}
        </ScrollView>
      </ScrollView>}
  </View>;
}
