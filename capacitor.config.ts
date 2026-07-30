import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "uk.co.smsts.cppplanner",
  appName: "SMSTS CDM Planner",
  webDir: "mobile-www",
  android: {
    allowMixedContent: false,
    backgroundColor: "#e8f4fc",
  },
  ios: {
    backgroundColor: "#e8f4fc",
    contentInset: "automatic",
    preferredContentMode: "mobile",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: "#e8f4fc",
      showSpinner: false,
      launchAutoHide: true,
    },
    StatusBar: {
      style: "LIGHT",
      backgroundColor: "#e8f4fc",
    },
    Keyboard: {
      resize: "body",
    },
  },
  server: {
    androidScheme: "https",
    iosScheme: "https",
  },
};

export default config;
