import {
  ArrowRight, CalendarCheck, CalendarDays, ChevronLeft, ChevronRight, ChevronUp, ChevronDown,
  CalendarRange, ClipboardList, Trash2, GripVertical, Check, Lightbulb, MapPin, Maximize2, Minimize2, Orbit, Plus, Search,
  Settings, SlidersHorizontal, Sparkles, UserRound, X,
} from 'lucide-react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';

const icons = {
  settings: SlidersHorizontal, search: Search, agenda: CalendarRange, tasks: ClipboardList, trash: Trash2, grip: GripVertical, check: Check, calendar: CalendarDays,
  today: CalendarCheck, previous: ChevronLeft, next: ChevronRight, up: ChevronUp, down: ChevronDown,
  expand: Maximize2, contract: Minimize2, add: Plus, close: X, location: MapPin,
  person: UserRound, bulb: Lightbulb, planet: Orbit, sparkles: Sparkles, cog: Settings,
  forward: ArrowRight,
};

export default function Icon({ name, size, color, style }: {
  name: keyof typeof icons; size: number; color: string; style?: StyleProp<ViewStyle>;
}) {
  const Glyph = icons[name];
  return <View style={style} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Glyph size={size} color={color} strokeWidth={size > 30 ? 1.65 : 2} />
  </View>;
}
