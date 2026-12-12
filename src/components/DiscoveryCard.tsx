import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles, useUI } from './ui';

const facts = [
  { title: 'earthFact', detail: 'earthDetail', source: 'https://science.nasa.gov/earth/facts/' },
  { title: 'sunFact', detail: 'sunDetail', source: 'https://science.nasa.gov/earth/facts/' },
  { title: 'venusFact', detail: 'venusDetail', source: 'https://science.nasa.gov/venus/venus-facts/' },
] as const;

export function DiscoveryCard({ today }: { today: string }) {
  const { colors, dark, t } = useUI();
  const [expanded, setExpanded] = useState(false);
  const index = [...today].reduce((total, char) => total + char.charCodeAt(0), 0) % facts.length;
  const fact = facts[index];
  return <LinearGradient colors={dark ? ['#2B2E36', '#212227'] : ['#FFFFFF', '#EDF0F5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 23, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 12, boxShadow: '0 8px 20px rgba(0,0,0,0.10)' }}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={`${t('discovery')}. ${t(fact.title)} ${t(expanded ? 'close' : 'learnMore')}`} onPress={() => setExpanded(!expanded)} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
      <View style={{ flex: 1, gap: 6 }}>
        <Text accessibilityRole="header" style={{ color: colors.ink, fontSize: 17, lineHeight: 23, fontWeight: '600' }}>{t('discovery')}</Text>
        <Text style={{ color: colors.ink, fontSize: 13, lineHeight: 19 }}>{t(fact.title)}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 18, fontWeight: '600' }}>{t(expanded ? 'close' : 'learnMore')}</Text>
          <Ionicons name={expanded ? 'chevron-up' : 'arrow-forward'} size={13} color={colors.muted} />
        </View>
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 82, height: 90, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: 70, height: 70, borderRadius: 35, backgroundColor: '#E7C97B18' }} />
        <Ionicons name="bulb" size={51} color="#E7CF8D" style={{ transform: [{ rotate: '12deg' }], marginLeft: 22, marginTop: 21 }} />
        <Ionicons name="planet-outline" size={30} color="#AFBED3" style={{ position: 'absolute', left: -2, top: 0, transform: [{ rotate: '-25deg' }] }} />
        <Ionicons name="sparkles" size={17} color="#B8CCE2" style={{ position: 'absolute', right: 0, top: 0 }} />
        <Ionicons name="cog-outline" size={23} color="#A7A9BC" style={{ position: 'absolute', left: 0, bottom: 1 }} />
        <View style={{ position: 'absolute', left: 12, top: 40, width: 7, height: 7, borderRadius: 4, backgroundColor: '#8AAACB' }} />
      </View>
    </Pressable>
    {expanded && <View style={{ gap: 9, borderTopWidth: 1, borderColor: colors.line, paddingTop: 12 }}>
      <Text style={[styles.body, { color: colors.ink }]}>{t(fact.detail)}</Text>
      <Link href={fact.source} target="_blank" style={{ color: colors.onHighlight, fontSize: 14, paddingVertical: 10 }}>{t('readSource')} ↗</Link>
    </View>}
  </LinearGradient>;
}
