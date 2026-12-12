import type { CalendarEvent } from '../domain/calendar';
import { createContext, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mixColor, useUI } from './ui';

type Bubble = { x: number; y: number; title: string; color: string; label: string; floating?: boolean };
export const DragPreview = createContext<(bubble: Bubble | null) => void>(() => {});

export const DropSlot = createContext<CalendarEvent | null>(null);
export const SetDropSlot = createContext<(slot: CalendarEvent | null) => void>(() => {});

// Render above the whole page so a card's scroll container cannot clip the preview.
export function DragLayer({ children }: React.PropsWithChildren) {
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [slot, setSlot] = useState<CalendarEvent | null>(null);
  return <SetDropSlot.Provider value={setSlot}><DropSlot.Provider value={slot}>
  <DragPreview.Provider value={setBubble}>
    {children}
    {bubble && <DragBubble {...bubble} />}
  </DragPreview.Provider></DropSlot.Provider></SetDropSlot.Provider>;
}

export function DragBubble({ x, y, title, color, label, floating }: Bubble) {
  const { colors, dark } = useUI();
  const screen = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const width = Math.min(228, screen.width - safe.left - safe.right - 20);
  const height = 66;
  const left = Math.max(safe.left + 10, Math.min(x - width / 2, screen.width - safe.right - width - 10));
  const below = y < safe.top + height + 52;
  const top = below ? y + 50 : y - height - 42;
  const pointer = Math.max(12, Math.min(width - 26, x - left - 7));
  const fill = mixColor(color, colors.surface, dark ? 0.32 : 0.23);
  return <>
    {floating && <View pointerEvents="none" testID="floating-event" style={{
      position: 'absolute', top: y - 19, left: Math.max(6, Math.min(screen.width - 156, x - 75)),
      width: 150, height: 38, borderRadius: 10, borderWidth: 2, borderColor: color,
      backgroundColor: fill, justifyContent: 'center', paddingHorizontal: 8, zIndex: 99,
    }}>
      <Text numberOfLines={1} style={{ color: colors.ink, fontWeight: '600' }}>{title}</Text>
    </View>}
    <View testID="drag-bubble"  pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    style={{ position: 'absolute', top: 0, left: 0, zIndex: 100, width, height,
      transform: [{ translateX: left }, { translateY: top }], backgroundColor: fill, borderRadius: 16,
      boxShadow: '0 6px 18px rgba(0,0,0,0.3)', paddingHorizontal: 15, justifyContent: 'center', gap: 3 }}>
    <View style={{ position: 'absolute', left: pointer, top: below ? -6 : height - 8,
      width: 14, height: 14, backgroundColor: fill, transform: [{ rotate: '45deg' }] }} />
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
      <View style={{ backgroundColor: color, width: 9, height: 9, borderRadius: 5 }} />
      <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ flex: 1, fontSize: 15, fontWeight: '600', color: colors.ink }}>{title}</Text>
    </View>
    <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.05}
      style={{ fontSize: 14, fontVariant: ['tabular-nums'], fontWeight: '700', color: colors.ink }}>{label}</Text>
  </View></>;
}
