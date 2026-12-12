import { LinearGradient } from 'expo-linear-gradient';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, styles, useUI } from './ui';

const row = 46;
const digits = (n: number) => String(n).padStart(2, '0');

// The rows never change as the wheel moves. The fixed masks fade the outer digits.
const Numbers = memo(function Numbers({ size, color, jump }: {
  size: number; color: string; jump: (index: number) => void;
}) {
  return <>{Array.from({ length: 7 * size }, (_, i) =>
    <Text key={i} onPress={() => jump(i)} style={{ height: row, lineHeight: row, fontSize: 32,
      textAlign: 'center', fontVariant: ['tabular-nums'], color }}>{digits(i % size)}</Text>
  )}</>;
});

function Wheel({ value, size, change }: { value: number; size: number; change: (n: number) => void }) {
  const { colors, preferences } = useUI();
  const panel = useRef<ScrollView>(null);
  const [initial] = useState(size * 3 + value);
  const center = useRef(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const ready = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  function select(index: number) {
    const n = (index + size) % size;
    clearTimeout(timer.current);
    if (index !== center.current) change(n);
    center.current = index;
    timer.current = setTimeout(() => {
      const middle = index < size || index >= 6 * size ? size * 3 + n : index;
      panel.current?.scrollTo({ y: middle * row, animated: false });
      center.current = middle;
    }, 100);
  }
  const jump = useCallback((index: number) => {
    panel.current?.scrollTo({ y: row * index, animated: true });
  }, []);
  const label = size === 24 ? (preferences.language === 'fr' ? 'Heures' : 'Hours') : 'Minutes';
  return <View style={{ flex: 1 }}>
    <Text style={{ color: colors.muted, textAlign: 'center', fontWeight: '700' }}>{label}</Text>
    <View style={{ height: row * 5, marginTop: 8 }} accessible accessibilityRole="adjustable" accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: size - 1, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => jump(center.current + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}>
      <View style={{ position: 'absolute', top: row * 2, width: '100%', height: row, borderRadius: 14, backgroundColor: colors.soft }} />
      <ScrollView ref={panel} showsVerticalScrollIndicator={false} snapToInterval={row} decelerationRate="fast"
        scrollEventThrottle={16} contentContainerStyle={{ paddingVertical: row * 2 }}
        onContentSizeChange={() => {
          if (!ready.current) panel.current?.scrollTo({ y: initial * row, animated: false });
          ready.current = true;
        }}
        onScroll={e => select(Math.max(0, Math.min(size * 7 - 1, Math.round(e.nativeEvent.contentOffset.y / row))))}>
        <Numbers size={size} color={colors.ink} jump={jump} />
      </ScrollView>
      <LinearGradient pointerEvents="none" colors={[colors.surface + 'EF', colors.surface + '55', colors.surface + '00']}
        style={{ position: 'absolute', top: 0, width: '100%', height: row * 2 }} />
      <LinearGradient pointerEvents="none" colors={[colors.surface + '00', colors.surface + '55', colors.surface + 'EF']}
        style={{ position: 'absolute', bottom: 0, width: '100%', height: row * 2 }} />
    </View>
  </View>;
}

export function TimeWheel({ label, value, disabled, onChange }: {
  label: string; value: string; disabled: boolean; onChange: (time: string) => void;
}) {
  const { t, colors } = useUI();
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState(0);
  const [minute, setMinute] = useState(0);
  return <View style={{ flex: 1, minWidth: 105, gap: 8 }}>
    <Text style={[styles.label, { color: colors.ink }]}>{label}</Text>
    <Button secondary disabled={disabled} accessibilityLabel={label + ' ' + value} label={value} onPress={() => {
      const [h, m] = value.split(':').map(Number);
      setHour(h); setMinute(m); setOpen(true);
    }} />
    {open && <Modal transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#0009' }}>
        <Pressable accessibilityLabel={t('cancel')} onPress={() => setOpen(false)} style={{ position: 'absolute', inset: 0 }} />
        <View style={{ width: '100%', maxWidth: 520, backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22, paddingBottom: 36, gap: 18 }}>
          <Text style={[styles.label, { color: colors.ink, textAlign: 'center' }]}>{label} · {digits(hour)}:{digits(minute)}</Text>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <Wheel value={hour} size={24} change={setHour} />
            <Wheel value={minute} size={60} change={setMinute} />
          </View>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <Button secondary label={t('cancel')} onPress={() => setOpen(false)} />
            <Button label="OK" onPress={() => { onChange(digits(hour) + ':' + digits(minute)); setOpen(false); }} />
          </View>
        </View>
      </View>
    </Modal>}
  </View>;
}
