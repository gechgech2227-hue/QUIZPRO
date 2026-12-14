import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export type RuntimePlatform = 'web' | 'android' | 'ios';

export function getRuntimePlatform(): RuntimePlatform {
  const platform = Capacitor.getPlatform();
  if (platform === 'android' || platform === 'ios') return platform;
  return 'web';
}

export async function hideNativeSplash(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await SplashScreen.hide();
  } catch {
    // Ignore when running outside native shell
  }
}

export async function syncNativeStatusBar(
  theme: 'light' | 'dark'
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const platform = Capacitor.getPlatform();
  try {
    await StatusBar.setStyle({
      style: theme === 'dark' ? Style.Dark : Style.Light,
    });
    if (platform === 'android') {
      await StatusBar.setBackgroundColor({
        color: theme === 'dark' ? '#0B1120' : '#F4F7FE',
      });
    }
  } catch {
    // Ignore unsupported status bar calls
  }
}

export function registerAndroidBackHandler(
  handleBack: () => boolean
): () => void {
  if (Capacitor.getPlatform() !== 'android') return () => undefined;

  const listenerPromise = CapApp.addListener('backButton', () => {
    const handled = handleBack();
    if (!handled) {
      void CapApp.exitApp();
    }
  });

  return () => {
    void listenerPromise.then((handle) => handle.remove());
  };
}
