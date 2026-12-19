export interface HaruOsNativeBridge {
  platform: 'macos';
  dataDir: string;
  revealDataFolder: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  saveImage?: (base64Data: string, mimeType: string) => Promise<string>;
}

declare global {
  interface Window {
    __HARUOS_NATIVE__?: HaruOsNativeBridge;
  }
}

export {};
