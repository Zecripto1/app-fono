import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.falaclara.app',
  appName: 'Fala Clara',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: [],
  },
};

export default config;
