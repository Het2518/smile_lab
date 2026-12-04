/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { publicApi } from '../services/endpoints.js';
import { resolveAssetUrl } from '../services/api.js';

const BootstrapContext = createContext(null);

export function BootstrapProvider({ children }) {
  const queryClient = useQueryClient();
  const [themeMode, setThemeMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('smile_theme_mode') || 'light';
    }
    return 'light';
  });

  const query = useQuery({
    queryKey: ['public-bootstrap'],
    queryFn: publicApi.getBootstrap,
    staleTime: 60 * 1000,
    retry: 2,
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
    try {
      window.localStorage.setItem('smile_theme_mode', themeMode);
    } catch {
      // Ignore storage failures
    }
  }, [themeMode]);

  useEffect(() => {
    const settings = query.data?.settings;
    if (!settings) return;

    const root = document.documentElement.style;
    if (settings.colors?.primaryNavy) root.setProperty('--smile-navy', settings.colors.primaryNavy);
    if (settings.colors?.accentGreen) root.setProperty('--smile-green', settings.colors.accentGreen);
    if (settings.colors?.signalCyan) root.setProperty('--smile-cyan', settings.colors.signalCyan);
    if (settings.colors?.accentBlue) root.setProperty('--smile-blue', settings.colors.accentBlue);
    if (settings.colors?.surfaceDark) root.setProperty('--smile-navy-deep', settings.colors.surfaceDark);
    if (settings.typography?.displayFont) {
      root.setProperty('--font-display', `'${settings.typography.displayFont}', system-ui, sans-serif`);
    }
    if (settings.typography?.bodyFont) {
      root.setProperty('--font-body', `'${settings.typography.bodyFont}', system-ui, sans-serif`);
    }

    if (settings.faviconUrl || settings.logoUrl) {
      const icon = document.querySelector("link[rel='icon']");
      if (icon) {
        icon.setAttribute('href', resolveAssetUrl(settings.faviconUrl || settings.logoUrl));
      }
    }
  }, [query.data?.settings]);

  const toggleTheme = () => setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  const refreshBootstrap = () => queryClient.invalidateQueries({ queryKey: ['public-bootstrap'] });

  return (
    <BootstrapContext.Provider
      value={{
        ...query,
        bootstrap: query.data,
        themeMode,
        toggleTheme,
        refreshBootstrap,
      }}
    >
      {children}
    </BootstrapContext.Provider>
  );
}

export function useBootstrap() {
  const ctx = useContext(BootstrapContext);
  if (!ctx) throw new Error('useBootstrap must be used within BootstrapProvider');
  return ctx;
}
