import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

const METHODS = [
  {
    id: "play",
    icon: "shopping-cart" as const,
    color: "#34A853",
    title: "Google Play Content Restrictions",
    tagline: "Blocks downloads by age rating — no APK needed",
    what: "Google Play has a built-in parental control that requires a PIN before downloading apps above a certain age rating. This directly solves the problem of your child downloading anything they want.",
    steps: [
      "Open the Google Play Store app",
      'Tap your profile picture (top right) → "Settings"',
      'Tap "Family" → "Parental controls"',
      "Turn on Parental controls",
      "Create a PIN (different from your device PIN)",
      'Under "Apps & games", select the maximum rating (e.g. "Everyone" or "Teen")',
      "Save — any app above that rating now requires your PIN to download",
    ],
    note: "This is the most direct fix for your original problem. Your child cannot download anything rated above your chosen level without entering your PIN.",
    noteIcon: "check-circle" as const,
    noteColor: "#34A853",
  },
  {
    id: "wellbeing",
    icon: "clock" as const,
    color: "#4285F4",
    title: "Digital Wellbeing — App Timers",
    tagline: "Limit how long your child can use specific apps each day",
    what: "Android's built-in Digital Wellbeing lets you set a daily time limit on any installed app. Once the timer runs out, the app is greyed out and can't be opened until the next day.",
    steps: [
      'Open "Settings" on your child\'s phone',
      'Search for "Digital Wellbeing" or find it in the main list',
      "Tap the app you want to limit (or tap the chart to see all apps)",
      'Tap the hourglass icon next to an app → "Set timer"',
      "Choose a daily limit (e.g. 1 hour for YouTube)",
      "Repeat for each app you want to restrict",
    ],
    note: "Pair this with Google Play content restrictions for layered protection. Timers can be bypassed by turning off Digital Wellbeing in Settings — consider restricting Settings access too.",
    noteIcon: "info" as const,
    noteColor: "#4285F4",
  },
  {
    id: "familylink",
    icon: "users" as const,
    color: "#E85D04",
    title: "Google Family Link",
    tagline: "Full parental supervision — approve every app download",
    what: "Family Link is Google's official parental control app. It gives you full visibility and control: approve or reject every app download, see screen time reports, lock the device remotely, and set a bedtime.",
    steps: [
      'Install "Google Family Link" on YOUR phone (from Play Store)',
      'On your child\'s phone, open Settings → "Google" → "Parental controls" or search "Family Link"',
      "Follow the setup to link your child's Google account to yours",
      "Once linked, every app download request comes to you as a notification",
      "You approve or reject it from your phone",
      "You can also set daily screen time limits, bedtime locks, and location tracking",
    ],
    note: "This is the most powerful option. Works best if your child has their own Google account. Requires both phones to have the Family Link app installed.",
    noteIcon: "star" as const,
    noteColor: "#E85D04",
  },
  {
    id: "settings",
    icon: "lock" as const,
    color: "#1B4F72",
    title: "Lock Down Android Settings",
    tagline: "Prevent your child from disabling your restrictions",
    what: "Any restriction you set can be undone if your child gets into Android Settings. Restrict access to Settings itself to close that loophole.",
    steps: [
      'Go to Settings → "Digital Wellbeing" → "Parental controls"',
      'Enable "Manage your data" with a PIN to lock the Wellbeing settings',
      "Alternatively, use Family Link — it prevents the child from changing Google account settings",
      'Consider using "Screen Pinning" (Settings → Security → Screen Pinning) to lock the phone to a single app when needed',
      "Remove or hide the Settings app icon using a launcher that supports app hiding",
    ],
    note: "No solution is 100% foolproof, but combining Play content restrictions + Digital Wellbeing timers + Family Link makes it very difficult to bypass.",
    noteIcon: "shield" as const,
    noteColor: "#1B4F72",
  },
];

export default function AndroidGuideScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: bottomPad + 40 }]}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity style={styles.backRow} onPress={() => router.back()}>
        <Feather name="arrow-left" size={20} color={colors.foreground} />
        <Text style={[styles.backText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
          Back
        </Text>
      </TouchableOpacity>

      <View style={[styles.heroBg, { backgroundColor: colors.primary + "0F", borderColor: colors.primary + "22" }]}>
        <View style={[styles.heroIcon, { backgroundColor: colors.primary }]}>
          <Feather name="smartphone" size={28} color="#fff" />
        </View>
        <Text style={[styles.heroTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          Android Workarounds
        </Text>
        <Text style={[styles.heroSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          No APK or Accessibility Service needed. These are built-in Android features you can set up right now.
        </Text>
      </View>

      {METHODS.map((method, idx) => (
        <View key={method.id} style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.methodIcon, { backgroundColor: method.color + "18" }]}>
              <Feather name={method.icon} size={22} color={method.color} />
            </View>
            <View style={styles.cardHeaderText}>
              <View style={[styles.numBadge, { backgroundColor: method.color }]}>
                <Text style={[styles.numText, { fontFamily: "Inter_700Bold" }]}>{idx + 1}</Text>
              </View>
              <Text style={[styles.cardTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
                {method.title}
              </Text>
            </View>
          </View>

          <Text style={[styles.tagline, { color: method.color, fontFamily: "Inter_500Medium" }]}>
            {method.tagline}
          </Text>

          <Text style={[styles.whatText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {method.what}
          </Text>

          <Text style={[styles.stepsLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            How to set it up
          </Text>

          {method.steps.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={[styles.stepDot, { backgroundColor: method.color }]}>
                <Text style={[styles.stepNum, { fontFamily: "Inter_700Bold" }]}>{i + 1}</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
                {step}
              </Text>
            </View>
          ))}

          <View style={[styles.noteBox, { backgroundColor: method.noteColor + "0D", borderColor: method.noteColor + "28" }]}>
            <Feather name={method.noteIcon} size={14} color={method.noteColor} />
            <Text style={[styles.noteText, { color: method.noteColor, fontFamily: "Inter_400Regular" }]}>
              {method.note}
            </Text>
          </View>
        </View>
      ))}

      <View style={[styles.recommendBox, { backgroundColor: colors.primary, }]}>
        <Feather name="zap" size={18} color="#fff" />
        <View style={{ flex: 1 }}>
          <Text style={[styles.recommendTitle, { fontFamily: "Inter_700Bold" }]}>
            Recommended combo
          </Text>
          <Text style={[styles.recommendText, { fontFamily: "Inter_400Regular" }]}>
            Play Store content restrictions (blocks downloads) + Family Link (approve everything) + Digital Wellbeing timers (limits screen time). All free, built into Android.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
    alignSelf: "flex-start",
    padding: 4,
  },
  backText: { fontSize: 15 },
  heroBg: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
    gap: 10,
  },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  heroTitle: { fontSize: 22, textAlign: "center" },
  heroSub: { fontSize: 14, textAlign: "center", lineHeight: 21 },
  card: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  methodIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  cardHeaderText: { flex: 1, gap: 4 },
  numBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  numText: { color: "#fff", fontSize: 11 },
  cardTitle: { fontSize: 16, lineHeight: 22 },
  tagline: { fontSize: 13 },
  whatText: { fontSize: 14, lineHeight: 21 },
  stepsLabel: { fontSize: 14, marginTop: 4 },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 1,
    flexShrink: 0,
  },
  stepNum: { color: "#fff", fontSize: 11 },
  stepText: { flex: 1, fontSize: 14, lineHeight: 21 },
  noteBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
  },
  noteText: { flex: 1, fontSize: 13, lineHeight: 18 },
  recommendBox: {
    borderRadius: 16,
    padding: 18,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    marginTop: 4,
  },
  recommendTitle: { color: "#fff", fontSize: 15, marginBottom: 4 },
  recommendText: { color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 19 },
});
