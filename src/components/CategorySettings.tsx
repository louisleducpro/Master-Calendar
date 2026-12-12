import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { EVENT_COLORS } from '../domain/calendar';
import { categories, categoryLabel, recolor } from '../domain/categories';
import { useApp } from '../state/AppProvider';
import { Button, Notice, styles, useUI } from './ui';

export function CategorySettings() {
  const { data, busy, update } = useApp();
  const { preferences, colors, t } = useUI();
  const [selected, setSelected] = useState('');
  const [name, setName] = useState('');
  const [failed, setFailed] = useState(false);
  const palette = categories(data);
  const fr = preferences.language === 'fr';
  async function save(key: string, color: string) {
    setFailed(false);
    try {
      await update(snapshot => recolor(snapshot, key, color));
      setName(''); setSelected(key);
    } catch { setFailed(true); }
  }
  return <View style={{ gap: 10 }}>
    <Text style={[styles.label, { color: colors.ink }]}>{fr ? 'Catégories et couleurs' : 'Categories and colors'}</Text>
    <Text style={[styles.small, { color: colors.muted }]}>{fr ? 'Choisis une catégorie puis sa couleur. Les événements associés seront mis à jour.' : 'Pick a category and its color. This also updates existing events.'}</Text>
    <View style={styles.row}>{[...palette].map(([key, color]) =>
      <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: key === selected }} onPress={() => setSelected(key)}
        style={{ borderWidth: 1, borderColor: key === selected ? color : colors.line, backgroundColor: colors.surface, borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
        <Text style={{ color: colors.ink }}>{categoryLabel(key, preferences.language)}</Text>
      </Pressable>)}</View>
    {!!selected && <View style={styles.row}>{EVENT_COLORS.map(color =>
      <Pressable key={color} accessibilityRole="radio" accessibilityLabel={t('color') + ' ' + color}
        aria-checked={palette.get(selected) === color} disabled={busy} onPress={() => void save(selected, color)}
        style={{ backgroundColor: color, width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 }}>
        <Text style={{ color: 'white', fontSize: 21 }}>{color === palette.get(selected) ? '✓' : ''}</Text>
      </Pressable>)}</View>}
    <View style={styles.row}>
      <TextInput value={name} onChangeText={setName} placeholder={fr ? 'Nouvelle catégorie' : 'New category'} maxLength={50}
        placeholderTextColor={colors.muted} style={[styles.field, { flex: 1, color: colors.ink, borderColor: colors.line }]} />
      <Button label="+" disabled={busy || !name.trim() || palette.has(name.trim())} onPress={() => void save(name.trim(), EVENT_COLORS[palette.size % EVENT_COLORS.length])} />
    </View>
    {failed && <Notice error>{t('saveError')}</Notice>}
  </View>;
}
