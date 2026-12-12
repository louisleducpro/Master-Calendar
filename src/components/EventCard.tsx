import { categoryLabel } from '../domain/categories';
import Icon from './Icon';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text, View } from 'react-native';
import { conflicts } from '../domain/calendar';
import type { CalendarEvent } from '../domain/calendar';
import { useApp } from '../state/AppProvider';
import { mixColor, useUI } from './ui';

export function EventCard({ event, onPress, last = false, example = false }: { event: CalendarEvent; onPress: () => void; last?: boolean; example?: boolean }) {
  const { data } = useApp();
  const { colors, dark, t } = useUI();
  const overlap = !example && conflicts(data.events, event, event.id).length > 0;
  const cardColors: [string, string] = [
    mixColor(event.color, dark ? '#191A20' : '#FFFFFF', dark ? 0.27 : 0.13),
    mixColor(event.color, dark ? '#191A20' : '#FFFFFF', dark ? 0.16 : 0.07),
  ];
  return <View style={{ flexDirection: 'row', gap: 11, alignItems: 'stretch' }}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 18, alignItems: 'center' }}>
      {!last && <View style={{ position: 'absolute', top: 23, bottom: -14, width: 1, backgroundColor: colors.line }} />}
      <View style={{ marginTop: 15, width: 12, height: 12, borderRadius: 6, backgroundColor: event.color, borderWidth: 2, borderColor: mixColor(event.color, colors.background, 0.5) }} />
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={`${t(example ? 'makeFromExample' : 'editEvent')}: ${event.title}, ${event.allDay ? t('allDay') : event.start + '–' + event.end}${event.location ? `, ${event.location}` : ''}${overlap ? `, ${t('overlap')}` : ''}`}
      onPress={onPress} style={({ pressed }) => ({ flex: 1, borderRadius: 15, overflow: 'hidden', opacity: pressed ? 0.7 : 1 })}>
      <LinearGradient colors={cardColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ borderRadius: 15, borderWidth: 1, borderColor: mixColor(event.color, colors.background, 0.32), paddingVertical: 11, paddingLeft: 19, paddingRight: 12, minHeight: 86, flexDirection: 'row', gap: 10 }}>
        <View style={{ position: 'absolute', left: 7, top: 10, bottom: 10, width: 4, borderRadius: 3, backgroundColor: event.color }} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17, fontWeight: '500' }}>{event.allDay ? t('allDay') : event.start + ' — ' + event.end}</Text>
          <Text style={{ color: colors.ink, fontSize: 17, lineHeight: 23, fontWeight: '600', letterSpacing: -0.2 }}>{event.title}</Text>
          {(event.task || event.category) && <Text style={{ color: colors.muted, fontSize: 13 }}>
            {[event.task && t(event.task), event.category && categoryLabel(event.category, data.preferences.language)].filter(Boolean).join(' · ')}
          </Text>}
          {!!event.location && <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
            <Icon name="location" size={13} color={colors.muted} style={{ marginTop: 2 }} />
            <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17, flex: 1 }}>{event.location}</Text>
          </View>}
          {overlap && <Text style={{ color: colors.danger, fontSize: 12, lineHeight: 18 }}>{t('overlap')}</Text>}
        </View>
        <View style={{ justifyContent: 'space-between', alignItems: 'flex-end', paddingVertical: 3 }}>
          <Icon name="person" size={14} color={colors.muted} />
          <Icon name="next" size={14} color={colors.muted} />
        </View>
      </LinearGradient>
    </Pressable>
  </View>;
}
