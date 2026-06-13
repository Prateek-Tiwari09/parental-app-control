import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function ForgotPinScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { resetApp } = useAuth();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleReset = () => {
    Alert.alert(
      "Reset KidLock",
      "This will erase all your settings including your PIN and protected apps list. You will need to set up again.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset Everything",
          style: "destructive",
          onPress: async () => {
            await resetApp();
            router.replace("/setup");
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 24, paddingBottom: bottomPad + 24 }]}
    >
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Feather name="arrow-left" size={22} color={colors.foreground} />
      </TouchableOpacity>

      <View style={[styles.iconBg, { backgroundColor: colors.primary + "15" }]}>
        <Feather name="help-circle" size={40} color={colors.primary} />
      </View>

      <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
        Forgot your PIN?
      </Text>
      <Text style={[styles.body, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
        KidLock does not have a PIN recovery system by design — this prevents your child from
        bypassing it. Your options are:
      </Text>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.cardRow}>
          <View style={[styles.numBadge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.numText, { fontFamily: "Inter_700Bold" }]}>1</Text>
          </View>
          <View style={styles.cardText}>
            <Text style={[styles.cardTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              Try common PINs
            </Text>
            <Text style={[styles.cardSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Check if you used a birthday, year, or simple number sequence.
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.cardRow}>
          <View style={[styles.numBadge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.numText, { fontFamily: "Inter_700Bold" }]}>2</Text>
          </View>
          <View style={styles.cardText}>
            <Text style={[styles.cardTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              Reset the app
            </Text>
            <Text style={[styles.cardSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              This erases all settings and lets you start fresh. Your protections will be cleared.
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.resetBtn, { backgroundColor: colors.destructive }]}
        onPress={handleReset}
      >
        <Feather name="trash-2" size={18} color="#FFF" />
        <Text style={[styles.resetText, { fontFamily: "Inter_600SemiBold" }]}>
          Reset App & Clear All Data
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 24 },
  back: { marginBottom: 24, alignSelf: "flex-start", padding: 4 },
  iconBg: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    alignSelf: "center",
  },
  title: {
    fontSize: 24,
    marginBottom: 12,
    textAlign: "center",
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 28,
    textAlign: "center",
  },
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  cardRow: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
  },
  numBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  numText: {
    color: "#FFF",
    fontSize: 13,
  },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 15, marginBottom: 4 },
  cardSub: { fontSize: 13, lineHeight: 19 },
  resetBtn: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 14,
    marginTop: 12,
  },
  resetText: {
    color: "#FFF",
    fontSize: 15,
  },
});
