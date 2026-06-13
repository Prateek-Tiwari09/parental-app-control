import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const PROTECTED_APPS_KEY = "@kidlock_protected_apps";
const PROTECTION_ENABLED_KEY = "@kidlock_enabled";

export interface AppInfo {
  id: string;
  name: string;
  category: string;
  icon: string;
  color: string;
}

export const AVAILABLE_APPS: AppInfo[] = [
  { id: "com.android.vending", name: "Play Store", category: "Store", icon: "shopping-cart", color: "#34A853" },
  { id: "com.google.android.youtube", name: "YouTube", category: "Video", icon: "play-circle", color: "#FF0000" },
  { id: "com.google.android.apps.youtube.kids", name: "YouTube Kids", category: "Video", icon: "tv", color: "#FF6B35" },
  { id: "com.zhiliaoapp.musically", name: "TikTok", category: "Social", icon: "music", color: "#2D2D2D" },
  { id: "com.instagram.android", name: "Instagram", category: "Social", icon: "instagram", color: "#C13584" },
  { id: "com.roblox.client", name: "Roblox", category: "Games", icon: "grid", color: "#E02020" },
  { id: "com.snapchat.android", name: "Snapchat", category: "Social", icon: "camera", color: "#E9B61A" },
  { id: "com.whatsapp", name: "WhatsApp", category: "Messaging", icon: "message-circle", color: "#25D366" },
  { id: "com.android.chrome", name: "Chrome", category: "Browser", icon: "globe", color: "#4285F4" },
  { id: "com.discord", name: "Discord", category: "Messaging", icon: "hash", color: "#5865F2" },
  { id: "com.facebook.katana", name: "Facebook", category: "Social", icon: "facebook", color: "#1877F2" },
  { id: "com.twitter.android", name: "Twitter / X", category: "Social", icon: "twitter", color: "#1DA1F2" },
  { id: "com.mojang.minecraftpe", name: "Minecraft", category: "Games", icon: "box", color: "#7D5A2F" },
  { id: "com.netflix.mediaclient", name: "Netflix", category: "Video", icon: "film", color: "#E50914" },
  { id: "com.spotify.music", name: "Spotify", category: "Music", icon: "headphones", color: "#1DB954" },
  { id: "com.amazon.amazonvideo.livingroom", name: "Prime Video", category: "Video", icon: "monitor", color: "#00A8E1" },
];

export const CATEGORIES = ["Store", "Video", "Social", "Games", "Messaging", "Browser", "Music"];

interface AppProtectionContextType {
  protectedApps: Set<string>;
  isProtectionEnabled: boolean;
  isLoading: boolean;
  toggleApp: (appId: string) => void;
  toggleProtection: () => void;
  isProtected: (appId: string) => boolean;
}

const AppProtectionContext = createContext<AppProtectionContextType | null>(null);

export function AppProtectionProvider({ children }: { children: React.ReactNode }) {
  const [protectedApps, setProtectedApps] = useState<Set<string>>(new Set());
  const [isProtectionEnabled, setIsProtectionEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [appsJson, enabledStr] = await Promise.all([
        AsyncStorage.getItem(PROTECTED_APPS_KEY),
        AsyncStorage.getItem(PROTECTION_ENABLED_KEY),
      ]);
      if (appsJson) {
        setProtectedApps(new Set(JSON.parse(appsJson) as string[]));
      } else {
        const defaults = new Set(["com.android.vending"]);
        setProtectedApps(defaults);
        await AsyncStorage.setItem(PROTECTED_APPS_KEY, JSON.stringify(Array.from(defaults)));
      }
      if (enabledStr !== null) {
        setIsProtectionEnabled(enabledStr === "true");
      }
    } catch {
      setProtectedApps(new Set());
    } finally {
      setIsLoading(false);
    }
  };

  const toggleApp = useCallback((appId: string) => {
    setProtectedApps((prev) => {
      const next = new Set(prev);
      if (next.has(appId)) {
        next.delete(appId);
      } else {
        next.add(appId);
      }
      void AsyncStorage.setItem(PROTECTED_APPS_KEY, JSON.stringify(Array.from(next)));
      return next;
    });
  }, []);

  const toggleProtection = useCallback(() => {
    setIsProtectionEnabled((prev) => {
      const next = !prev;
      void AsyncStorage.setItem(PROTECTION_ENABLED_KEY, String(next));
      return next;
    });
  }, []);

  const isProtected = useCallback(
    (appId: string) => protectedApps.has(appId),
    [protectedApps]
  );

  return (
    <AppProtectionContext.Provider
      value={{ protectedApps, isProtectionEnabled, isLoading, toggleApp, toggleProtection, isProtected }}
    >
      {children}
    </AppProtectionContext.Provider>
  );
}

export function useAppProtection() {
  const ctx = useContext(AppProtectionContext);
  if (!ctx) throw new Error("useAppProtection must be used within AppProtectionProvider");
  return ctx;
}
