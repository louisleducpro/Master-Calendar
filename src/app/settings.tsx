import { CategorySettings } from '../components/CategorySettings';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Button, Heading, Notice, Page, styles, useUI } from '../components/ui';
import type { Preferences } from '../domain/calendar';
import type { TranslationKey } from '../i18n/translations';
import { useApp } from '../state/AppProvider';

export default function SettingsScreen() {
  const router = useRouter();
  const { busy, update } = useApp();
  const { t, colors, preferences } = useUI();
  const [failed, setFailed] = useState(false);
  const [displayName, setDisplayName] = useState(preferences.displayName ?? '');
  async function change(patch: Partial<Preferences>) {
    setFailed(false);
    try { await update((snapshot) => ({ ...snapshot, preferences: { ...snapshot.preferences, ...patch } })); }
    catch { setFailed(true); }
  }
  function choices<K extends 'theme' | 'language' | 'dateFormat'>(key: K, label: TranslationKey, options: { value: Preferences[K]; label: string }[]) {
    return <View style={{ gap: 12 }}>
      <Text accessibilityRole="header" style={[styles.label, { color: colors.ink }]}>{t(label)}</Text>
      <View style={styles.row}>{options.map((option) => <Button key={option.value} disabled={busy} selected={preferences[key] === option.value} secondary={preferences[key] !== option.value} label={option.label} onPress={() => void change({ [key]: option.value })} />)}</View>
    </View>;
  }
  return <Page>
    <View style={{ alignSelf: 'flex-start' }}><Button secondary disabled={busy} label={`‹  ${t('back')}`} onPress={() => { if (router.canGoBack()) router.back(); else router.replace('/'); }} /></View>
    <Heading>{t('settings')}</Heading>
    <View style={{ gap: 12 }}>
      <Text accessibilityRole="header" style={[styles.label, { color: colors.ink }]}>{t('personalization')}</Text>
      <TextInput accessibilityLabel={t('firstName')} value={displayName} onChangeText={setDisplayName} maxLength={40} placeholder={t('firstName')} placeholderTextColor={colors.muted} style={[styles.field, { color: colors.ink, backgroundColor: colors.surface, borderColor: colors.line }]} />
      <Text style={[styles.small, { color: colors.muted }]}>{t('firstNameHint')}</Text>
      <Button disabled={busy || displayName.trim() === (preferences.displayName ?? '')} label={t('saveProfile')} onPress={() => void change({ displayName: displayName.trim() })} />
    </View>
    {choices('theme', 'appearance', [{ value: 'light', label: t('light') }, { value: 'dark', label: t('dark') }])}
    {choices('language', 'language', [{ value: 'fr', label: 'Français' }, { value: 'en', label: 'English' }])}
    {choices('dateFormat', 'dateFormat', [{ value: 'dmy', label: '31/12/2026' }, { value: 'iso', label: '2026-12-31' }])}
    <CategorySettings />
    {failed && <Notice error>{t('saveError')}</Notice>}
    <View style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface, marginTop: 12 }]}>
      <Text style={[styles.label, { color: colors.ink }]}>{t('localTitle')}</Text>
      <Text style={[styles.body, { color: colors.muted }]}>{t('localBody')}</Text>
    </View>
    <Text style={[styles.small, { color: colors.muted }]}>LifeFlow · 0.1.0</Text>
  </Page>;
}
