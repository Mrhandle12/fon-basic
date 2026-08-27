import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pusulafon.mobile',
  appName: 'Pusula Fon',
  webDir: 'dist/pusula-fon/browser',
  plugins: {
    LocalNotifications: {
      iconColor: '#6d5dfc',
    },
  },
};

export default config;
