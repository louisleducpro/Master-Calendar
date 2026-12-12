import { ScrollView } from 'react-native';
import { useRef, useImperativeHandle, type Ref } from 'react';

export type ColumnsProps = React.PropsWithChildren<{
  ref: Ref<{ scrollTo: (options: { x: number; animated: boolean }) => void }>;
  enabled: boolean;
  onOffset: (x: number) => void;
  onWidth?: (width: number) => void;
}>;

export default function GridColumns({ ref, children, enabled, onOffset, onWidth }: ColumnsProps) {
  const panel = useRef<ScrollView>(null);
  useImperativeHandle(ref, () => ({
    scrollTo: options => panel.current?.scrollTo(options),
  }), []);
  return <ScrollView horizontal nestedScrollEnabled ref={panel} scrollEnabled={enabled}
    onLayout={event => onWidth?.(event.nativeEvent.layout.width)}
    onScroll={event => onOffset(event.nativeEvent.contentOffset.x)} scrollEventThrottle={16} style={{ flex: 1 }}>
    {children}
  </ScrollView>;
}
