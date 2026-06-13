import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const PIN_KEY = "@kidlock_pin";

interface AuthContextType {
  isSetup: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  setupPin: (pin: string) => Promise<void>;
  verifyPin: (pin: string) => Promise<boolean>;
  changePin: (oldPin: string, newPin: string) => Promise<boolean>;
  lock: () => void;
  resetApp: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isSetup, setIsSetup] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkPin();
  }, []);

  const checkPin = async () => {
    try {
      const pin = await AsyncStorage.getItem(PIN_KEY);
      setIsSetup(!!pin);
    } catch {
      setIsSetup(false);
    } finally {
      setIsLoading(false);
    }
  };

  const setupPin = useCallback(async (pin: string) => {
    await AsyncStorage.setItem(PIN_KEY, pin);
    setIsSetup(true);
    setIsAuthenticated(true);
  }, []);

  const verifyPin = useCallback(async (pin: string): Promise<boolean> => {
    try {
      const stored = await AsyncStorage.getItem(PIN_KEY);
      if (stored === pin) {
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  const changePin = useCallback(async (oldPin: string, newPin: string): Promise<boolean> => {
    const valid = await verifyPin(oldPin);
    if (!valid) return false;
    await AsyncStorage.setItem(PIN_KEY, newPin);
    return true;
  }, [verifyPin]);

  const lock = useCallback(() => setIsAuthenticated(false), []);

  const resetApp = useCallback(async () => {
    await AsyncStorage.clear();
    setIsSetup(false);
    setIsAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{ isSetup, isAuthenticated, isLoading, setupPin, verifyPin, changePin, lock, resetApp }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
