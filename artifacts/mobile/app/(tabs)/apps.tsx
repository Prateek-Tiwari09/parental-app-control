import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Platform, SectionList, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState, useMemo } from "react";
import { AVAILABLE_APPS, CATEGORIES, type AppInfo, useAppProtection } from "@/context/AppProtectionContext";
import { useColors } from "@/hooks/useColors";

export default function AppsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isProtected, toggleApp, protectedApps } = useAppProtection();
  const [search, setSearch] = useState("");

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const sections = useMemo(() => {
    const filtered = AVAILABLE_APPS.filter((app) =>
      app.name.toLowerCase().includes(search.toLowerCase())
    );
    return CATEGORIES.map((cat) => ({
      title: cat,
      data: filtered.filter((a) => a.category === cat),
    })).filter((s) => s.data.length > 0);
  }, [search]);

  const handleToggle = (app: AppInfo) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleApp(app.id);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search apps..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
            clearButtonMode="while-editing"
          />
          {search.length > 0 && (
            <Feather
              name="x"
              size={16}
              color={colors.mutedForeground}
              onPress={() => setSearch("")}
            />
          )}
        </View>

        <View style={[styles.countBadge, { backgroundColor: colors.primary }]}>
          <Text style={[styles.countText, { fontFamily: "Inter_600SemiBold" }]}>
            {protectedApps.size} protected
          </Text>
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomPad + 100 }]}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        renderSectionHeader={({ section }) => (
          <Text
            style={[styles.sectionHeader, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}
          >
            {section.title}
          </Text>
        )}
        renderItem={({ item, index, section }) => {
          const isFirst = index === 0;
          const isLast = index === section.data.length - 1;
          return (
            <AppRow
              app={item}
              protected_={isProtected(item.id)}
              onToggle={() => handleToggle(item)}
              colors={colors}
              isFirst={isFirst}
              isLast={isLast}
            />
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="search" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              No apps match "{search}"
            </Text>
          </View>
        }
      />
    </View>
  );
}

interface AppRowProps {
  app: AppInfo;
  protected_: boolean;
  onToggle: () => void;
  colors: ReturnType<typeof useColors>;
  isFirst: boolean;
  isLast: boolean;
}

function AppRow({ app, protected_, onToggle, colors, isFirst, isLast }: AppRowProps) {
  const initials = app.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <View
      style={[
        styles.appRow,
        {
          backgroundColor: colors.card,
          borderTopLeftRadius: isFirst ? 14 : 0,
          borderTopRightRadius: isFirst ? 14 : 0,
          borderBottomLeftRadius: isLast ? 14 : 0,
          borderBottomRightRadius: isLast ? 14 : 0,
          borderBottomWidth: isLast ? 0 : 1,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={[styles.appIconBg, { backgroundColor: app.color }]}>
        <Text style={[styles.appInitials, { fontFamily: "Inter_700Bold" }]}>{initials}</Text>
      </View>
      <View style={styles.appInfo}>
        <Text style={[styles.appName, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
          {app.name}
        </Text>
        {protected_ && (
          <View style={styles.protectedRow}>
            <Feather name="lock" size={11} color={colors.success} />
            <Text style={[styles.protectedLabel, { color: colors.success, fontFamily: "Inter_400Regular" }]}>
              Protected
            </Text>
          </View>
        )}
      </View>
      <Switch
        value={protected_}
        onValueChange={onToggle}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={protected_ ? "#fff" : "#fff"}
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
  countBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  countText: {
    color: "#fff",
    fontSize: 13,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sectionHeader: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: 16,
    marginBottom: 6,
    marginLeft: 4,
  },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  appIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  appInitials: {
    color: "#FFF",
    fontSize: 15,
  },
  appInfo: { flex: 1 },
  appName: { fontSize: 15 },
  protectedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  protectedLabel: { fontSize: 11 },
  empty: {
    marginTop: 60,
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
  },
});
