import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { clampMatchSettings } from './matchSettingsClamp';
import { defaultMatchSettings, type MatchSettings } from './types';

/** Legacy key — removed from disk on mount so assessment requirement (memory-only) holds after upgrades. */
const LEGACY_API_KEY_STORAGE_KEY = 'catalogVision_googleAiStudioApiKey';

type AppState = {
  apiKey: string;
  setApiKey: (value: string) => void;
  settings: MatchSettings;
  setSettings: React.Dispatch<React.SetStateAction<MatchSettings>>;
  /** In-memory preset only — cleared when the tab reloads; never written to disk. */
  savedSettingsSnapshot: MatchSettings | null;
  saveSettingsSnapshot: () => void;
  restoreSettingsFromSnapshot: () => void;
  restoreSettingsDefaults: () => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKey] = useState('');
  const [settings, setSettings] = useState<MatchSettings>(defaultMatchSettings);
  const [savedSettingsSnapshot, setSavedSettingsSnapshot] = useState<MatchSettings | null>(null);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_API_KEY_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const saveSettingsSnapshot = useCallback(() => {
    setSavedSettingsSnapshot(structuredClone(settings));
  }, [settings]);

  const restoreSettingsFromSnapshot = useCallback(() => {
    if (!savedSettingsSnapshot) return;
    setSettings(clampMatchSettings(structuredClone(savedSettingsSnapshot)));
  }, [savedSettingsSnapshot]);

  const restoreSettingsDefaults = useCallback(() => {
    setSettings({ ...defaultMatchSettings });
  }, []);

  const value = useMemo(
    () => ({
      apiKey,
      setApiKey,
      settings,
      setSettings,
      savedSettingsSnapshot,
      saveSettingsSnapshot,
      restoreSettingsFromSnapshot,
      restoreSettingsDefaults,
    }),
    [
      apiKey,
      restoreSettingsDefaults,
      restoreSettingsFromSnapshot,
      saveSettingsSnapshot,
      savedSettingsSnapshot,
      settings,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('AppProvider is required');
  return ctx;
}
