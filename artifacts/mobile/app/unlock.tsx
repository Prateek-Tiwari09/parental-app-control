import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PinPad } from "@/components/PinPad";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function UnlockScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { verifyPin } = useAuth();
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleComplete = async (pin: string) => {
    const valid = await verifyPin(pin);
    if (valid) {
      router.replace("/(tabs)");
    } else {
      setAttempts((prev) => prev + 1);
      setError(true);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: topPad + 24 },
      ]}
    >
      <View style={[styles.iconBg, { backgroundColor: colors.primary }]}>
        <Feather name="lock" size={34} color="#FFFFFF" />
      </View>
      <Text style={[styles.appName, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
        KidLock
      </Text>
      <Text style={[styles.tagline, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
        Parent access
      </Text>

      <View style={styles.pinArea}>
        <PinPad
          title="Enter your PIN"
          subtitle={
            attempts >= 3
              ? "Too many incorrect attempts. Check your PIN."
              : undefined
          }
          onComplete={handleComplete}
          error={error}
          onErrorReset={() => setError(false)}
        />
      </View>

      <TouchableOpacity style={styles.forgotBtn} onPress={() => router.push("/forgot-pin")}>
        <Text style={[styles.forgotText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          Forgot PIN?
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 28,
  },
  iconBg: {
    width: 76,
    height: 76,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  appName: {
    fontSize: 28,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 15,
    marginBottom: 44,
  },
  pinArea: {
    width: "100%",
  },
  forgotBtn: {
    marginTop: 32,
    padding: 12,
  },
  forgotText: {
    fontSize: 14,
    textDecorationLine: "underline",
  },
});
