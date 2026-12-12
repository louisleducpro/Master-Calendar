import InstallMetadata from '../components/InstallMetadata';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../state/AppProvider';
import { useUI } from '../components/ui';

function Routes() {
  const { dark, colors } = useUI();
  return <><InstallMetadata /><StatusBar style={dark ? 'light' : 'dark'} /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: 'slide_from_right' }} /></>;
}
export default function RootLayout() {
  return <SafeAreaProvider><AppProvider><Routes /></AppProvider></SafeAreaProvider>;
}
