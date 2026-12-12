import { useState } from 'react';
import { Linking, Pressable, Text } from 'react-native';
import Icon from './Icon';
import { Notice, styles, useUI } from './ui';

export function MapLink({ address }: { address: string }) {
  const { colors, preferences } = useUI();
  const [failed, setFailed] = useState(false);
  const fr = preferences.language === 'fr';
  if (!address.trim()) return null;
  return <>
    <Pressable accessibilityRole="link" style={[styles.row, { minHeight: 44 }]} onPress={() => {
      setFailed(false);
      void Linking.openURL('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address.trim()))
        .catch(() => setFailed(true));
    }}>
      <Icon name="location" size={18} color={colors.accent} />
      <Text style={{ color: colors.ink, fontWeight: '600' }}>{fr ? 'Ouvrir dans Google Maps' : 'Open in Google Maps'}</Text>
    </Pressable>
    {failed && <Notice error>{fr ? 'Impossible d’ouvrir Google Maps.' : 'Could not open Google Maps.'}</Notice>}
  </>;
}
