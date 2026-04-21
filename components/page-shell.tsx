import type { PropsWithChildren } from 'react';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type PageShellProps = PropsWithChildren<{
  scroll?: boolean;
}>;

export function PageShell({ children, scroll = true }: PageShellProps) {
  const { width } = useWindowDimensions();

  const contentStyle = useMemo(
    () => ({
      paddingHorizontal: width >= 900 ? 32 : 20,
      paddingVertical: 24,
      width: '100%' as const,
      maxWidth: 1040,
      alignSelf: 'center' as const,
    }),
    [width],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {scroll ? (
        <ScrollView contentContainerStyle={contentStyle} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={contentStyle}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
});
