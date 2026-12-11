import type { ShellIconName } from './shell-icons';

/* Sample data in the shape of the app shell settings dialog (packages/shell-dashboard/src/settings). */
export interface SettingsSectionMeta {
  id: string;
  title: string;
  icon: ShellIconName;
}

export const SETTINGS_GROUPS: SettingsSectionMeta[][] = [
  [
    { id: 'account', title: 'Account', icon: 'user' },
    { id: 'tokens', title: 'Tokens', icon: 'key' },
    { id: 'usage', title: 'Usage', icon: 'chart' },
  ],
  [
    { id: 'appearance', title: 'Appearance', icon: 'palette' },
    { id: 'notifications', title: 'Notifications', icon: 'bell' },
  ],
  [
    { id: 'extensions', title: 'Extensions', icon: 'blocks' },
    { id: 'hosts', title: 'Hosts', icon: 'server' },
  ],
];

/** The groups with the sections whose title contains the query; empty groups drop out. */
export const filterSettingsGroups = (query: string): SettingsSectionMeta[][] => {
  const q = query.trim().toLowerCase();
  if (!q) return SETTINGS_GROUPS;
  return SETTINGS_GROUPS.map((g) => g.filter((s) => s.title.toLowerCase().includes(q))).filter(
    (g) => g.length > 0
  );
};

export type ExtensionState = 'running' | 'failed' | 'stopped';

export const SETTINGS_EXTENSIONS: {
  id: string;
  title: string;
  version: string;
  state: ExtensionState;
}[] = [
  { id: 'memory', title: 'Memory', version: '0.2.0', state: 'running' },
  { id: 'logs', title: 'Logs', version: '0.1.4', state: 'running' },
  { id: 'factory', title: 'Factory', version: '0.1.4', state: 'failed' },
  { id: 'market', title: 'Market', version: '0.1.4', state: 'running' },
  { id: 'cloud', title: 'Cloud', version: '0.1.4', state: 'stopped' },
  { id: 'account', title: 'Account', version: '0.1.4', state: 'running' },
];

export const SETTINGS_USAGE = {
  plan: 'Pro',
  percent: 18,
  resets: 'Monday 00:00 UTC',
  days: [
    { day: 'Mon', calls: 312 },
    { day: 'Tue', calls: 402 },
    { day: 'Wed', calls: 286 },
    { day: 'Thu', calls: 401 },
    { day: 'Fri', calls: 186 },
    { day: 'Sat', calls: 66 },
    { day: 'Sun', calls: 30 },
  ],
  byApp: [
    { app: 'memory', calls: 1840, tokens: '412k' },
    { app: 'factory', calls: 512, tokens: '1.2M' },
    { app: 'logs', calls: 168, tokens: '38k' },
  ],
};

export const SETTINGS_ZOOMS = [90, 100, 110, 125] as const;
