import { useUI } from './ui';
export default function InstallMetadata() {
  const { colors } = useUI();
  return <>
    <style>{`html, body, #root { background-color: ${colors.background}; overscroll-behavior: none; } body { height: 100dvh; }`}</style>
    <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" />
    <link rel="apple-touch-icon" href="/lifeflow-180.png" />
    <link rel="icon" href="/lifeflow-192.png" />
    <meta name="theme-color" content={colors.background} />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="LifeFlow" />
  </>;
}
