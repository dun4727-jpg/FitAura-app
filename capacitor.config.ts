import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pulsefit.app',
  appName: 'PulseFit',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    backgroundColor: '#111113'
  }
};

export default config;
