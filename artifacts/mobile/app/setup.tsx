import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PinPad } from "@/components/PinPad";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

type Step = "create" | "confirm";

export default function SetupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { setupPin } = useAuth();
  const [step, setStep] = useState<Step>("create");
  const [firstPin, setFirstPin] = useState("");
  const [error, setError] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleCreate = (pin: string) => {
    setFirstPin(pin);
    setStep("confirm");
  };

  const handleConfirm = async (pin: string) => {
    if (pin === firstPin) {
      await setupPin(pin);
      router.replace("/(tabs)");
    } else {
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
        <Feather name="shield" size={34} color="#FFFFFF" />
      </View>
      <Text style={[styles.appName, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
        KidLock
      </Text>
      <Text style={[styles.tagline, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
        Setup your parent PIN
      </Text>

      <View style={styles.stepIndicator}>
        <View style={[styles.stepDot, { backgroundColor: colors.primary }]} />
        <View
          style={[
            styles.stepDot,
            { backgroundColor: step === "confirm" ? colors.primary : colors.border },
          ]}
        />
      </View>

      <View style={styles.pinArea}>
        {step === "create" ? (
          <PinPad
            title="Create a PIN"
            subtitle="This PIN protects your parental settings. Choose something only you know."
            onComplete={handleCreate}
          />
        ) : (
          <PinPad
            title="Confirm your PIN"
            subtitle="Enter your PIN one more time to confirm"
            onComplete={handleConfirm}
            error={error}
            onErrorReset={() => {
              setError(false);
              setStep("create");
              setFirstPin("");
            }}
          />
        )}
      </View>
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
    marginBottom: 28,
  },
  stepIndicator: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 40,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pinArea: {
    width: "100%",
  },
});
