import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppProtection } from "@/context/AppProtectionContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { useLastOpened } from "@/hooks/useLastOpened";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isProtectionEnabled, toggleProtection, protectedApps } = useAppProtection();
  const { lock } = useAuth();
  const { label: lastOpenedLabel } = useLastOpened();

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleToggle = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleProtection();
  };

  const handleLock = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    lock();
    router.replace("/unlock");
  };

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: bottomPad + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Welcome back
          </Text>
          <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            KidLock
          </Text>
          {lastOpenedLabel ? (
            <View style={styles.lastOpenedRow}>
              <Feather name="clock" size={11} color={colors.mutedForeground} />
              <Text style={[styles.lastOpenedText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Last opened: {lastOpenedLabel}
              </Text>
            </View>
          ) : null}
        </View>
        <TouchableOpacity
          style={[styles.lockBtn, { backgroundColor: colors.secondary }]}
          onPress={handleLock}
          activeOpacity={0.7}
        >
          <Feather name="lock" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handleToggle}
        style={[
          styles.statusCard,
          {
            backgroundColor: isProtectionEnabled ? colors.primary : colors.card,
            borderWidth: isProtectionEnabled ? 0 : 1.5,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.statusLeft}>
          <View
            style={[
              styles.statusIconBg,
              {
                backgroundColor: isProtectionEnabled
                  ? "rgba(255,255,255,0.18)"
                  : colors.muted,
              },
            ]}
          >
            <Feather
              name={isProtectionEnabled ? "shield" : "shield-off"}
              size={26}
              color={isProtectionEnabled ? "#fff" : colors.mutedForeground}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.statusTitle,
                {
                  color: isProtectionEnabled ? "#fff" : colors.foreground,
                  fontFamily: "Inter_600SemiBold",
                },
              ]}
            >
              {isProtectionEnabled ? "Protection Active" : "Protection Off"}
            </Text>
            <Text
              style={[
                styles.statusSub,
                {
                  color: isProtectionEnabled ? "rgba(255,255,255,0.72)" : colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                },
              ]}
            >
              {isProtectionEnabled
                ? `${protectedApps.size} app${protectedApps.size !== 1 ? "s" : ""} protected`
                : "Tap to enable protection"}
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.pill,
            {
              backgroundColor: isProtectionEnabled
                ? "rgba(255,255,255,0.22)"
                : colors.primary + "18",
            },
          ]}
        >
          <Text
            style={[
              styles.pillText,
              {
                color: isProtectionEnabled ? "#fff" : colors.primary,
                fontFamily: "Inter_600SemiBold",
              },
            ]}
          >
            {isProtectionEnabled ? "ON" : "OFF"}
          </Text>
        </View>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
        Setup Checklist
      </Text>

      <StepCard
        colors={colors}
        icon="check-circle"
        iconColor={colors.success}
        iconBg={colors.success + "18"}
        title="Create a Parent PIN"
        subtitle="Your PIN is set"
        badge="Done"
        badgeColor={colors.success}
      />

      <StepCard
        colors={colors}
        icon={protectedApps.size > 0 ? "check-circle" : "grid"}
        iconColor={protectedApps.size > 0 ? colors.success : colors.accent}
        iconBg={protectedApps.size > 0 ? colors.success + "18" : colors.accent + "18"}
        title="Choose Apps to Protect"
        subtitle={
          protectedApps.size > 0
            ? `${protectedApps.size} app${protectedApps.size !== 1 ? "s" : ""} selected`
            : "Select apps in the Apps tab"
        }
        badge={protectedApps.size > 0 ? "Done" : undefined}
        badgeColor={colors.success}
        actionText={protectedApps.size === 0 ? "Go" : undefined}
        actionColor={colors.primary}
        onAction={() => router.push("/(tabs)/apps")}
      />

      <StepCard
        colors={colors}
        icon="smartphone"
        iconColor={colors.primary}
        iconBg={colors.primary + "18"}
        title="Enable Accessibility Service"
        subtitle="Required for app blocking on Android"
        actionText="How"
        actionColor={colors.primary}
        onAction={() => router.push("/(tabs)/settings")}
      />

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push("/android-guide")}
        style={[styles.workaroundCard, { backgroundColor: colors.accent + "0F", borderColor: colors.accent + "28" }]}
      >
        <View style={[styles.workaroundIcon, { backgroundColor: colors.accent }]}>
          <Feather name="smartphone" size={18} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.workaroundTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Android Workarounds
          </Text>
          <Text style={[styles.workaroundSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            No APK needed — use Play Store restrictions, Digital Wellbeing & Family Link
          </Text>
        </View>
        <Feather name="chevron-right" size={18} color={colors.accent} />
      </TouchableOpacity>
    </ScrollView>
  );
}

interface StepCardProps {
  colors: ReturnType<typeof useColors>;
  icon: string;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  actionText?: string;
  actionColor?: string;
  onAction?: () => void;
}

function StepCard({
  colors,
  icon,
  iconColor,
  iconBg,
  title,
  subtitle,
  badge,
  badgeColor,
  actionText,
  actionColor,
  onAction,
}: StepCardProps) {
  return (
    <View style={[styles.stepCard, { backgroundColor: colors.card }]}>
      <View style={[styles.stepIconBg, { backgroundColor: iconBg }]}>
        <Feather name={icon as any} size={20} color={iconColor} />
      </View>
      <View style={styles.stepBody}>
        <Text style={[styles.stepTitle, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
          {title}
        </Text>
        <Text style={[styles.stepSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {subtitle}
        </Text>
      </View>
      {badge ? (
        <View style={[styles.badge, { backgroundColor: badgeColor + "18" }]}>
          <Text style={[styles.badgeText, { color: badgeColor, fontFamily: "Inter_500Medium" }]}>
            {badge}
          </Text>
        </View>
      ) : actionText ? (
        <TouchableOpacity
          style={[styles.badge, { backgroundColor: actionColor + "18" }]}
          onPress={onAction}
        >
          <Text style={[styles.badgeText, { color: actionColor, fontFamily: "Inter_500Medium" }]}>
            {actionText}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 20, paddingTop: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: { fontSize: 13, marginBottom: 2 },
  headerTitle: { fontSize: 26 },
  lastOpenedRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  lastOpenedText: { fontSize: 11 },
  lockBtn: {
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  statusCard: {
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  statusIconBg: {
    width: 50,
    height: 50,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  statusTitle: { fontSize: 16, marginBottom: 3 },
  statusSub: { fontSize: 13 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginLeft: 8,
  },
  pillText: { fontSize: 13 },
  sectionTitle: { fontSize: 16, marginBottom: 12 },
  stepCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  stepIconBg: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  stepBody: { flex: 1 },
  stepTitle: { fontSize: 14, marginBottom: 2 },
  stepSub: { fontSize: 12, lineHeight: 16 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 12 },
  workaroundCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    marginTop: 8,
  },
  workaroundIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  workaroundTitle: { fontSize: 14, marginBottom: 2 },
  workaroundSub: { fontSize: 12, lineHeight: 17 },
  infoBox: {
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    borderWidth: 1,
    marginTop: 8,
  },
  infoText: { fontSize: 13, flex: 1, lineHeight: 19 },
});
