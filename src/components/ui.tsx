import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../state/AppProvider';
import { translate } from '../i18n/translations';

export function useUI() {
  const { data } = useApp();
  const dark = data.preferences.theme === 'dark';
  const colors = dark
    ? { background: '#151519', surface: '#222329', ink: '#F1EBDD', muted: '#BABBC1', line: '#393B44', accent: '#E7D9BE', onAccent: '#22242A', soft: '#292B33', danger: '#FFB4A5', highlight: '#2A405A', onHighlight: '#A9C8EE' }
    : { background: '#F4F3F0', surface: '#FFFFFF', ink: '#252B35', muted: '#626873', line: '#DADDE2', accent: '#344B68', onAccent: '#FFFFFF', soft: '#E8EBF0', danger: '#A73322', highlight: '#DEE8F6', onHighlight: '#244E81' };
  return { colors, dark, preferences: data.preferences, t: (key: Parameters<typeof translate>[1]) => translate(data.preferences.language, key) };
}

export function mixColor(color: string, background: string, amount: number): string {
  const rgb = (hex: string) => [1, 3, 5].map((position) => parseInt(hex.slice(position, position + 2), 16));
  const foreground = rgb(color);
  return '#' + rgb(background).map((value, index) => Math.round(value + (foreground[index] - value) * amount).toString(16).padStart(2, '0')).join('');
}

export function Page({ children, floating, scrollable = true, wide = false }: React.PropsWithChildren<{ floating?: React.ReactNode; scrollable?: boolean; wide?: boolean }>) {
  const { colors, dark } = useUI();
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <LinearGradient pointerEvents="none" colors={dark ? ['#283746', '#1B1E27', '#151519'] : ['#DDE5ED', '#EFF0F3', '#F4F3F0']} style={styles.backdrop} />
    {scrollable ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.page, floating ? { paddingBottom: 110 } : undefined]}>{children}</ScrollView> : <View style={[styles.page, { flex: 1, maxWidth: wide ? 1100 : 680, padding: 12, paddingBottom: 8, gap: 10 }]}>{children}</View>}
    {floating && <View pointerEvents="box-none" style={[styles.floating, wide ? { maxWidth: 1100 } : undefined]}>{floating}</View>}
  </SafeAreaView>;
}

type ButtonProps = { label: string; accessibilityLabel?: string; onPress: () => void; secondary?: boolean; danger?: boolean; disabled?: boolean; selected?: boolean };
export function Button({ label, accessibilityLabel, onPress, secondary, danger, disabled, selected }: ButtonProps) {
  const { colors } = useUI();
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ disabled, ...(selected === undefined ? {} : { selected }) }}
    disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, { backgroundColor: secondary ? colors.surface : colors.accent, borderColor: danger ? colors.danger : secondary ? colors.line : 'transparent', opacity: disabled ? 0.5 : pressed ? 0.75 : 1 }]}>
    <Text style={[styles.buttonText, { color: danger ? colors.danger : secondary ? colors.ink : colors.onAccent }]}>{label}</Text>
  </Pressable>;
}

type IconName = React.ComponentProps<typeof Ionicons>['name'];
export function IconButton({ icon, label, onPress, filled = false }: { icon: IconName; label: string; onPress: () => void; filled?: boolean }) {
  const { colors } = useUI();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={({ pressed }) => ({ minWidth: 46, minHeight: 46, borderRadius: 15, justifyContent: 'center', alignItems: 'center', backgroundColor: filled ? colors.surface : 'transparent', opacity: pressed ? 0.6 : 1 })}>
    <Ionicons name={icon} size={25} color={colors.ink} />
  </Pressable>;
}

export function FloatingAdd({ onPress }: { onPress: () => void }) {
  const { t } = useUI();
  return <Pressable accessibilityRole="button" accessibilityLabel={t('add')} onPress={onPress}
    style={({ pressed }) => ({ width: 60, height: 60, borderRadius: 30, backgroundColor: '#E7D9BE', borderWidth: 1, borderColor: '#F7EEDB', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.28)', transform: [{ scale: pressed ? 0.94 : 1 }] })}>
    <Ionicons name="add" size={32} color="#26272D" />
  </Pressable>;
}

export function Heading({ children }: React.PropsWithChildren) {
  const { colors } = useUI();
  return <Text accessibilityRole="header" style={[styles.heading, { color: colors.ink }]}>{children}</Text>;
}

export function Notice({ children, error = false }: React.PropsWithChildren<{ error?: boolean }>) {
  const { colors } = useUI();
  return <View style={[styles.notice, { backgroundColor: colors.soft }]}><Text accessibilityRole={error ? 'alert' : 'text'} accessibilityLiveRegion={error ? 'polite' : 'none'} style={[styles.body, { color: error ? colors.danger : colors.ink }]}>{children}</Text></View>;
}

export const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: 430 },
  page: { flexGrow: 1, width: '100%', maxWidth: 680, alignSelf: 'center', padding: 20, gap: 14, paddingBottom: 40 },
  floating: { position: 'absolute', bottom: 24, width: '100%', maxWidth: 680, alignSelf: 'center', alignItems: 'flex-end', paddingHorizontal: 22 },
  heading: { fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: -0.7 },
  body: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 21 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  button: { minHeight: 48, borderWidth: 1, borderRadius: 14, paddingHorizontal: 17, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 15, lineHeight: 22, fontWeight: '600', textAlign: 'center' },
  notice: { padding: 16, borderRadius: 16 },
  card: { padding: 18, borderRadius: 18, borderWidth: 1, gap: 10 },
  field: { minHeight: 54, borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 18 },
  label: { fontSize: 16, lineHeight: 23, fontWeight: '600' },
});
