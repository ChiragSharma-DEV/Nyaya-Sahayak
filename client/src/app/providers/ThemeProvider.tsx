
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider as MuiThemeProvider, createTheme, responsiveFontSizes } from '@mui/material/styles';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { storage } from '@shared/utils/storage';

import type { PropsWithChildren } from 'react';

type ThemeMode = 'light' | 'dark';

interface ThemeModeContextValue {
  mode: ThemeMode;
  toggleMode: () => void;
}

const THEME_MODE_KEY = 'nyaya.theme.mode';

const ThemeModeContext = createContext<ThemeModeContextValue | undefined>(undefined);

const getInitialMode = (): ThemeMode => {
  const persistedValue = storage.get(THEME_MODE_KEY);
  return persistedValue === 'dark' ? 'dark' : 'light';
};

export const AppThemeProvider = ({ children }: PropsWithChildren): JSX.Element => {
  const [mode, setMode] = useState<ThemeMode>(() => getInitialMode());

  const toggleMode = useCallback(() => {
    setMode((previousMode) => {
      const nextMode = previousMode === 'light' ? 'dark' : 'light';
      storage.set(THEME_MODE_KEY, nextMode);
      return nextMode;
    });
  }, []);

  const theme = useMemo(() => {
    const baseTheme = createTheme({
      palette: {
        mode,
        primary: {
          main: mode === 'light' ? '#0B5FFF' : '#83A8FF'
        },
        secondary: {
          main: mode === 'light' ? '#0E8A74' : '#40C9AF'
        },
        background: {
          default: mode === 'light' ? '#F4F7FF' : '#0E1424',
          paper: mode === 'light' ? '#FFFFFF' : '#141E31'
        }
      },
      shape: {
        borderRadius: 12
      },
      typography: {
        fontFamily: '"Manrope", "Segoe UI", sans-serif',
        h1: {
          fontFamily: '"Fraunces", serif'
        },
        h2: {
          fontFamily: '"Fraunces", serif'
        },
        h3: {
          fontFamily: '"Fraunces", serif'
        },
        h4: {
          fontFamily: '"Fraunces", serif'
        }
      },
      components: {
        MuiButton: {
          defaultProps: {
            disableElevation: true
          },
          styleOverrides: {
            root: {
              borderRadius: 999
            }
          }
        },
        MuiCard: {
          styleOverrides: {
            root: {
              borderRadius: 20
            }
          }
        }
      }
    });

    return responsiveFontSizes(baseTheme);
  }, [mode]);

  const contextValue = useMemo(
    () => ({
      mode,
      toggleMode
    }),
    [mode, toggleMode]
  );

  return (
    <ThemeModeContext.Provider value={contextValue}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeModeContext.Provider>
  );
};

export const useThemeMode = (): ThemeModeContextValue => {
  const context = useContext(ThemeModeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within AppThemeProvider.');
  }

  return context;
};