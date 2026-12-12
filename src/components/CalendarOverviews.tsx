import { DropSlot } from './DragBubble';
import { useEventDrag, type Drop, type TaskTarget } from './useEventDrag';
import GridColumns from './GridColumns';
import { DayStrip, useGridZoom } from './CalendarGestures';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useContext, useState } from 'react';
import type { CalendarEvent } from '../domain/calendar';
import { monthCells, weekDates } from '../domain/views';
import { eventsByDate } from '../domain/previews';
import { EventChip, EventDots, MonthEventLabels } from './EventPreviews';
import { eventCount, longDate, shortDay } from '../utils/format';
import { styles, useUI } from './ui';

type Props = { onStep: (step: number) => void; selected: string; today: string; events: CalendarEvent[]; onSelect: (date: string) => void };

export function WeekOverview({ selected, today, events, onSelect, onStep }: Props) {
  const { colors, preferences, t } = useUI();
  return <View style={{ gap: 12 }}>
    <Text style={[styles.body, { color: colors.muted }]}>{t('weekHint')}</Text>
    <DayStrip onStep={onStep}>
      <View style={{ flexDirection: 'row' }}>{weekDates(selected).map(date =>
        <Text key={date} style={{ flex: 1, textAlign: 'center', color: colors.muted, lineHeight: 40 }}>{shortDay(date, preferences.language)}</Text>
      )}</View>
    </DayStrip>
    {weekDates(selected).map((date) => {
      const items = events.filter((event) => event.date === date);
      const isToday = date === today;
      return <Pressable key={date} accessibilityRole="button" accessibilityLabel={`${longDate(date, preferences)}, ${eventCount(items.length, preferences.language)}${isToday ? `, ${t('today')}` : ''}. ${t('openDay')}`}
        accessibilityState={{ selected: date === selected }} onPress={() => onSelect(date)}
        style={({ pressed }) => [styles.card, { borderColor: isToday ? colors.accent : colors.line, borderWidth: isToday ? 2 : 1, backgroundColor: date === selected ? colors.soft : colors.surface, opacity: pressed ? 0.7 : 1 }]}>
        <View style={[styles.row, { alignItems: 'flex-start', justifyContent: 'space-between' }]}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.label, { color: colors.ink }]}>{longDate(date, preferences)}</Text>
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

export function MonthOverview({ target, selected, today, events, onSelect, onStep, onDrop, onEdge }: Props & { target: React.Ref<TaskTarget>; onDrop: Drop; onEdge: (step: number) => void }) {
  const { colors, preferences, t } = useUI();
  const { width, fontScale } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
  const slot = useContext(DropSlot);
  const cells = monthCells(selected);
  const [availableHeight, setAvailableHeight] = useState(320);
  const availableWidth = measuredWidth ?? Math.min(width, 760) - 48;
  const [scale, setScale] = useState(1);
  const zoom = useGridZoom(scale, setScale);
  const { header, vertical, body, active } = zoom;
  const baseWidth = availableWidth;
  const gridWidth = baseWidth * scale;
  const rowHeight = Math.floor(availableHeight) / (cells.length / 7);
  const compact = rowHeight * scale < 45;
  const drag = useEventDrag({ target, onDrop, grid: { zoom, dates: cells.map(cell => cell.date), column: gridWidth / 7, row: rowHeight * scale, onEdge } });
  const rows = cells.length / 7;
  const grouped = eventsByDate(events);
  const showTitles = rowHeight * scale >= 48 * fontScale;
  return <View onLayout={event => setMeasuredWidth(event.nativeEvent.layout.width)} style={{ flex: 1, minHeight: 0 }}>
    <View style={{ height: 34 }}>
    <DayStrip onStep={onStep}>
      <ScrollView horizontal scrollEnabled={false} ref={header} showsHorizontalScrollIndicator={false} contentContainerStyle={{ width: gridWidth }}>
        <View style={{ flexDirection: 'row', width: gridWidth }}>{Array.from({ length: 7 }, (_, index) => <Text key={index} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: `${100 / 7}%`, textAlign: 'center', fontSize: 14, lineHeight: 32, fontWeight: '600', color: colors.muted }}>{shortDay(`2026-06-${String(index + 1).padStart(2, '0')}`, preferences.language)}</Text>)}</View>
      </ScrollView>
    </DayStrip>
    </View>
    <View {...drag.frame} style={{ flex: 1 }} onLayout={event => {
      setAvailableHeight(event.nativeEvent.layout.height);
      drag.frame.onLayout?.();
    }}>
      <ScrollView nestedScrollEnabled ref={vertical} scrollEnabled={scale === 1 && !active && !drag.dragging} scrollEventThrottle={16}
        onScroll={event => { zoom.syncY(event.nativeEvent.contentOffset.y); }}>
      <GridColumns ref={body} enabled={false} onOffset={zoom.sync}>
      <View style={{ width: gridWidth }}>
        {Array.from({ length: rows }, (_, row) => <View key={row} style={{ flexDirection: 'row' }}>
          {cells.slice(row * 7, row * 7 + 7).map((cell, col) => {
            const date = cell.date;
            if (!date) return <View key={`blank-${col}`} style={{ width: `${100 / 7}%` }} />;
            const active = date === selected;
            const isToday = date === today;
            const preview = slot?.date === date ? slot : null;
            const items = (grouped.get(date) ?? []).filter(item => item.id !== slot?.id);
            const count = items.length;
            return <Pressable key={date} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`${longDate(date, preferences)}, ${eventCount(count, preferences.language)}${isToday ? `, ${t('today')}` : ''}`}
              onTouchStart={e => drag.begin(e, items)} onPress={() => drag.allowTap() && zoom.allowTap() && onSelect(date)}
              style={({ pressed }) => ({ width: `${100 / 7}%`, height: rowHeight * scale, overflow: 'hidden', paddingVertical: showTitles ? 2 : 0, alignItems: 'center', justifyContent: showTitles ? 'flex-start' : 'center', gap: compact ? 0 : 2, borderRadius: 6, borderWidth: isToday ? 2 : 1, borderColor: isToday ? colors.accent : colors.background, backgroundColor: active ? colors.accent : cell.inMonth ? colors.surface : colors.soft, opacity: pressed ? 0.7 : 1 })}>
              <Text style={{ fontSize: compact ? 12 : 14, lineHeight: compact ? 17 : 20, fontWeight: active || isToday ? '700' : '500', color: active ? colors.onAccent : cell.inMonth ? colors.ink : colors.muted }}>{Number(date.slice(-2))}</Text>
              {preview ? <View testID="drop-slot" pointerEvents="none" style={{ width: '94%', borderRadius: 6,
                backgroundColor: preview.color, paddingHorizontal: 2, paddingVertical: compact ? 0 : 3 }}>
                <Text numberOfLines={1} style={{ color: '#10151A', fontSize: 11, fontWeight: '700' }}>{preview.title}</Text>
              </View> : compact ? <View style={{ height: 4, width: items[0]?.allDay ? 18 : 6, borderRadius: 2, backgroundColor: items[0]?.color ?? 'transparent' }} /> : showTitles ? <MonthEventLabels limit={Math.max(1, Math.floor((rowHeight * scale / fontScale - 28) / 18))} events={items} /> : <EventDots events={items} contrast={active} />}
            </Pressable>;
          })}
        </View>)}
      </View>
      </GridColumns>
      </ScrollView>
    </View>

  </View>;
}
