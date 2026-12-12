import { Pressable, Text, View } from 'react-native';
import type { CalendarEvent } from '../domain/calendar';
import { previewEvents } from '../domain/previews';
import { mixColor, useUI } from './ui';

// The enclosing day button announces the exact count and full date.
export function EventDots({ events, limit = 2, contrast = false }: { events: CalendarEvent[]; limit?: number; contrast?: boolean }) {
  const { colors } = useUI();
  const { visible, remaining } = previewEvents(events, limit);
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 16 }}>
    {visible.map((event) => <View key={event.id} style={{ width: event.allDay ? 12 : 5, height: 5, borderRadius: 3, backgroundColor: event.color, borderWidth: 0.5, borderColor: contrast ? colors.onAccent : event.color }} />)}
    {remaining > 0 && <Text style={{ fontSize: 9, lineHeight: 14, color: contrast ? colors.onAccent : colors.muted, fontWeight: '600' }}>+{remaining}</Text>}
  </View>;
}

export function EventChip({ event, onPress }: { event: CalendarEvent; onPress?: () => void }) {
  const { colors, dark, t } = useUI();
  const content = <>
    <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: event.color }} />
    <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 19 }}>{event.allDay ? t('allDay') : event.start}</Text>
    <Text numberOfLines={1} style={{ color: colors.ink, flex: 1, fontSize: 14, lineHeight: 21, fontWeight: '500' }}>{event.title}</Text>
  </>;
  const style = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, paddingHorizontal: 12, paddingVertical: 10, minHeight: 44, borderRadius: 13, borderWidth: 1, borderColor: mixColor(event.color, colors.background, 0.35), backgroundColor: mixColor(event.color, dark ? '#191A20' : '#FFFFFF', dark ? 0.20 : 0.10) };
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={`${t('editEvent')}: ${event.title}, ${event.start}–${event.end}${event.location ? `, ${event.location}` : ''}`} onPress={onPress} style={({ pressed }) => [style, { opacity: pressed ? 0.7 : 1 }]}>{content}</Pressable> : <View style={style}>{content}</View>;
}

export function MonthEventLabels({ events, limit }: { events: CalendarEvent[]; limit: number }) {
  const { colors, dark } = useUI();
  const { visible, remaining } = previewEvents(events, limit);
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: '100%', gap: 2, paddingHorizontal: 1 }}>
    {visible.map((event, index) => <View key={event.id} style={{ flexDirection: 'row', borderRadius: 4, paddingHorizontal: 2, backgroundColor: mixColor(event.color, dark ? '#141720' : '#FFFFFF', dark ? 0.58 : 0.42) }}>
      <Text numberOfLines={1} ellipsizeMode="clip" style={{ flex: 1, fontSize: 11, lineHeight: 16, fontWeight: '600', color: colors.ink }}>{event.title}</Text>
      {remaining > 0 && index === visible.length - 1 && <Text style={{ fontSize: 10, lineHeight: 16, color: colors.ink }}>+{remaining}</Text>}
    </View>)}
  </View>;
}
