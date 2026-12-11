import type { CapacitorConfig } from '@capacitor/cli';

// The app is a native shell around the web app on Vercel: deploys there reach phones without a store update.
const APP_URL = process.env.NUTRIFLOW_URL ?? 'https://nutriflow-official.vercel.app';

const config: CapacitorConfig = {
  appId: 'com.nutriflow.app',
  appName: 'NutriFlow',
  webDir: 'www', // offline fallback only
  server: {
    url: APP_URL,
    cleartext: false,
    errorPath: 'index.html',
    allowNavigation: ['nutriflow-official.vercel.app', '*.paypal.com', '*.paypalobjects.com'],
  },
  android: { backgroundColor: '#F7F7F4' },
  plugins: {
    SplashScreen: { launchShowDuration: 800, backgroundColor: '#F7F7F4', showSpinner: false },
    StatusBar: { style: 'LIGHT', backgroundColor: '#F7F7F4', overlaysWebView: false },
  },
};

export default config;
