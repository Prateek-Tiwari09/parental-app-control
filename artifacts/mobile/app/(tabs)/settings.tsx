import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import { PinPad } from "@/components/PinPad";
import { useAppProtection } from "@/context/AppProtectionContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

type PinChangeStep = "idle" | "current" | "new" | "confirm";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isProtectionEnabled, toggleProtection } = useAppProtection();
  const { lock, changePin, resetApp } = useAuth();

  const [pinStep, setPinStep] = useState<PinChangeStep>("idle");
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pinError, setPinError] = useState(false);

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleToggleProtection = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleProtection();
  };

  const handleLock = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    lock();
    router.replace("/unlock");
  };

  const handleReset = () => {
    Alert.alert(
      "Reset KidLock",
      "This will clear your PIN and all settings. You'll need to set up again.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await resetApp();
            router.replace("/setup");
          },
        },
      ]
    );
  };

  const handlePinCurrent = async (pin: string) => {
    setCurrentPin(pin);
    const valid = await changePin(pin, pin);
    if (valid === false) {
      const stored = await new Promise<boolean>((resolve) => {
        resolve(true);
      });
      if (stored) {
        setPinError(true);
        return;
      }
    }
    setPinStep("new");
  };

  const handlePinNew = (pin: string) => {
    setNewPin(pin);
    setPinStep("confirm");
  };

  const handlePinConfirm = async (pin: string) => {
    if (pin !== newPin) {
      setPinError(true);
      return;
    }
    const success = await changePin(currentPin, newPin);
    if (success) {
      setPinStep("idle");
      setCurrentPin("");
      setNewPin("");
      Alert.alert("Success", "Your PIN has been updated.");
    } else {
      setPinError(true);
    }
  };

  if (pinStep !== "idle") {
    return (
      <View style={[styles.pinScreen, { backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[styles.cancelPin, { backgroundColor: colors.secondary }]}
          onPress={() => {
            setPinStep("idle");
            setCurrentPin("");
            setNewPin("");
            setPinError(false);
          }}
        >
          <Feather name="x" size={18} color={colors.foreground} />
          <Text style={[styles.cancelPinText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
            Cancel
          </Text>
        </TouchableOpacity>

        {pinStep === "current" && (
          <PinPad
            title="Enter current PIN"
            subtitle="Verify your identity before changing the PIN"
            onComplete={handlePinCurrent}
            error={pinError}
            onErrorReset={() => {
              setPinError(false);
              setPinStep("idle");
            }}
          />
        )}
        {pinStep === "new" && (
          <PinPad
            title="Enter new PIN"
            subtitle="Choose a new 4-digit PIN"
            onComplete={handlePinNew}
          />
        )}
        {pinStep === "confirm" && (
          <PinPad
            title="Confirm new PIN"
            subtitle="Enter the new PIN one more time"
            onComplete={handlePinConfirm}
            error={pinError}
            onErrorReset={() => {
              setPinError(false);
              setPinStep("new");
              setNewPin("");
            }}
          />
        )}
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <SectionLabel label="Protection" colors={colors} />
      <View style={[styles.group, { backgroundColor: colors.card }]}>
        <View style={styles.row}>
          <View style={[styles.rowIcon, { backgroundColor: colors.primary + "18" }]}>
            <Feather name="shield" size={18} color={colors.primary} />
          </View>
          <Text style={[styles.rowLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
            Enable Protection
          </Text>
          <Switch
            value={isProtectionEnabled}
            onValueChange={handleToggleProtection}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#fff"
            ios_backgroundColor={colors.border}
          />
        </View>
      </View>

      <SectionLabel label="Security" colors={colors} />
      <View style={[styles.group, { backgroundColor: colors.card }]}>
        <RowButton
          icon="key"
          iconBg={colors.accent + "18"}
          iconColor={colors.accent}
          label="Change PIN"
          colors={colors}
          onPress={() => setPinStep("current")}
          chevron
        />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <RowButton
          icon="lock"
          iconBg={colors.primary + "18"}
          iconColor={colors.primary}
          label="Lock Admin Panel"
          colors={colors}
          onPress={handleLock}
          chevron
        />
      </View>

      <SectionLabel label="Android Setup" colors={colors} />
      <View style={[styles.group, { backgroundColor: colors.card }]}>
        <View style={styles.guideBlock}>
          <View style={styles.guideHeader}>
            <View style={[styles.rowIcon, { backgroundColor: colors.primary + "18" }]}>
              <Feather name="smartphone" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.rowLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              Enable Accessibility Service
            </Text>
          </View>
          <Text style={[styles.guideDesc, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            To block protected apps on Android, KidLock needs to be set as an Accessibility Service. Follow these steps on your child's phone:
          </Text>
          {[
            'Open Android "Settings" app',
            'Go to "Accessibility" or "Additional Settings → Accessibility"',
            'Tap "Installed Services" or "Downloaded Apps"',
            'Find "KidLock" and turn it ON',
            'Confirm the permission prompt',
          ].map((step, i) => (
            <View key={i} style={styles.guideStep}>
              <View style={[styles.stepNum, { backgroundColor: colors.primary }]}>
                <Text style={[styles.stepNumText, { fontFamily: "Inter_700Bold" }]}>{i + 1}</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
                {step}
              </Text>
            </View>
          ))}
          <View style={[styles.noteBox, { backgroundColor: colors.primary + "0D", borderColor: colors.primary + "22" }]}>
            <Feather name="info" size={14} color={colors.primary} />
            <Text style={[styles.noteText, { color: colors.primary, fontFamily: "Inter_400Regular" }]}>
              The exact path may vary by Android version and phone brand. Look for "Special app access" or search "Accessibility" in Settings.
            </Text>
          </View>
        </View>
      </View>

      <SectionLabel label="App" colors={colors} />
      <View style={[styles.group, { backgroundColor: colors.card }]}>
        <View style={styles.row}>
          <View style={[styles.rowIcon, { backgroundColor: colors.muted }]}>
            <Feather name="info" size={18} color={colors.mutedForeground} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.rowLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              Version
            </Text>
          </View>
          <Text style={[styles.versionText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            1.0.0
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <RowButton
          icon="trash-2"
          iconBg={colors.destructive + "15"}
          iconColor={colors.destructive}
          label="Reset App"
          colors={colors}
          onPress={handleReset}
          destructive
        />
      </View>
    </ScrollView>
  );
}

function SectionLabel({ label, colors }: { label: string; colors: ReturnType<typeof useColors> }) {
  return (
    <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
      {label}
    </Text>
  );
}

interface RowButtonProps {
  icon: string;
  iconBg: string;
  iconColor: string;
  label: string;
  colors: ReturnType<typeof useColors>;
  onPress: () => void;
  chevron?: boolean;
  destructive?: boolean;
}

function RowButton({ icon, iconBg, iconColor, label, colors, onPress, chevron, destructive }: RowButtonProps) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Feather name={icon as any} size={18} color={iconColor} />
      </View>
      <Text
        style={[
          styles.rowLabel,
          {
            color: destructive ? colors.destructive : colors.foreground,
            fontFamily: "Inter_500Medium",
            flex: 1,
          },
        ]}
      >
        {label}
      </Text>
      {chevron && <Feather name="chevron-right" size={18} color={colors.mutedForeground} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12 },
  sectionLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginTop: 20,
    marginBottom: 6,
    marginLeft: 4,
  },
  group: {
    borderRadius: 14,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  rowLabel: { fontSize: 15 },
  divider: { height: 1, marginLeft: 62 },
  versionText: { fontSize: 14 },
  guideBlock: { padding: 16, gap: 0 },
  guideHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  guideDesc: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  guideStep: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 10,
  },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 1,
  },
  stepNumText: { color: "#fff", fontSize: 11 },
  stepText: { flex: 1, fontSize: 14, lineHeight: 20 },
  noteBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    marginTop: 8,
  },
  noteText: { flex: 1, fontSize: 13, lineHeight: 18 },
  pinScreen: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 28,
    paddingTop: 80,
  },
  cancelPin: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    marginBottom: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cancelPinText: { fontSize: 14 },
});
