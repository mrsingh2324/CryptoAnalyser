import React, { createContext, useContext, ReactNode, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from './colors';

type Theme = {
  colors: typeof colors;
};

const ThemeContext = createContext<Theme>({ colors });

export const useTheme = () => useContext(ThemeContext);

interface Props {
  children: ReactNode;
}

const ThemeProvider = ({ children }: Props) => {
  const value = useMemo(() => ({ colors }), []);

  return (
    <ThemeContext.Provider value={value}>
      <View style={styles.wrapper}>{children}</View>
    </ThemeContext.Provider>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.background
  }
});

export default ThemeProvider;
