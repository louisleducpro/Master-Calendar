import { applyCategories } from '../domain/categories';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { createRepository } from '../data/repository';
import type { Snapshot } from '../domain/calendar';
import { translate } from '../i18n/translations';

const repository = createRepository(AsyncStorage);
type AppContextValue = { data: Snapshot; busy: boolean; update: (change: (data: Snapshot) => Snapshot) => Promise<void> };
const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: React.PropsWithChildren) {
  const [data, setData] = useState<Snapshot | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [writes, setWrites] = useState(0);
  const load = useCallback(() => repository.load().then(
    (snapshot) => { setData(applyCategories(snapshot)); setLoading(false); },
    () => { setFailed(true); setLoading(false); },
  ), []);
  useEffect(() => { void load(); }, [load]);

  const update = useCallback(async (change: (snapshot: Snapshot) => Snapshot) => {
    setWrites((count) => count + 1);
    try { setData(await repository.update(snapshot => applyCategories(change(applyCategories(snapshot))))); }
    finally { setWrites((count) => count - 1); }
  }, []);

  if (loading || failed || !data) {
    // No write is possible until a valid snapshot has been loaded.
    return <View style={styles.gate}>
      <Text style={styles.brand}>LifeFlow</Text>
      {loading ? <><ActivityIndicator size="large" color="#E7D9BE" /><Text style={styles.copy}>{translate('fr', 'loading')}</Text></> : <>
        <Text accessibilityRole="header" style={styles.heading}>{translate('fr', 'loadError')}</Text>
        <Text style={styles.copy}>{translate('fr', 'loadErrorBody')}</Text>
        <Pressable accessibilityRole="button" onPress={() => { setLoading(true); setFailed(false); void load(); }} style={styles.retry}><Text style={styles.retryText}>{translate('fr', 'retry')}</Text></Pressable>
      </>}
    </View>;
  }
  return <AppContext.Provider value={{ data, busy: writes > 0, update }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('AppProvider is required');
  return value;
}

const styles = StyleSheet.create({
  gate: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28, gap: 24, backgroundColor: '#181B23' },
  brand: { fontSize: 34, color: '#E7D9BE', fontWeight: '600' },
  heading: { fontSize: 24, textAlign: 'center', color: '#F1EBDD' },
  copy: { fontSize: 18, lineHeight: 28, textAlign: 'center', color: '#BABBC1', maxWidth: 500 },
  retry: { minHeight: 52, justifyContent: 'center', paddingHorizontal: 24, borderRadius: 16, backgroundColor: '#E7D9BE' },
  retryText: { fontSize: 18, color: '#22242A', fontWeight: '600' },
});
