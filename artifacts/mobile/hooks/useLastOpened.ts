import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";

const KEY = "@kidlock_last_opened";

function formatLastOpened(date: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const timeStr = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  if (d.getTime() === today.getTime()) return `Today at ${timeStr}`;
  if (d.getTime() === yesterday.getTime()) return `Yesterday at ${timeStr}`;

  const dayStr = date.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
  return `${dayStr} at ${timeStr}`;
}

export function useLastOpened() {
  const [lastOpened, setLastOpened] = useState<Date | null>(null);
  const [label, setLabel] = useState<string | null>(null);
  const appState = useRef(AppState.currentState);

  const recordOpen = async () => {
    try {
      const stored = await AsyncStorage.getItem(KEY);
      if (stored) {
        const date = new Date(stored);
        setLastOpened(date);
        setLabel(formatLastOpened(date));
      }
      await AsyncStorage.setItem(KEY, new Date().toISOString());
    } catch {
    }
  };

  useEffect(() => {
    void recordOpen();

    const sub = AppState.addEventListener("change", (nextState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextState === "active") {
        void recordOpen();
      }
      appState.current = nextState;
    });

    return () => sub.remove();
  }, []);

  return { lastOpened, label };
}
