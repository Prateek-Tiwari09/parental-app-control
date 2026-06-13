import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";

const PIN_LENGTH = 4;

interface PinPadProps {
  title: string;
  subtitle?: string;
  onComplete: (pin: string) => void;
  error?: boolean;
  onErrorReset?: () => void;
}

export function PinPad({ title, subtitle, onComplete, error, onErrorReset }: PinPadProps) {
  const colors = useColors();
  const [digits, setDigits] = useState("");
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (error) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 12, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -12, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start(() => {
        setDigits("");
        onErrorReset?.();
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [error]);

  const handlePress = (key: string) => {
    if (key === "back") {
      setDigits((prev) => prev.slice(0, -1));
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      return;
    }
    if (digits.length >= PIN_LENGTH) return;
    const newDigits = digits + key;
    setDigits(newDigits);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (newDigits.length === PIN_LENGTH) {
      setTimeout(() => onComplete(newDigits), 120);
    }
  };

  const keys = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["", "0", "back"],
  ];

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {subtitle}
        </Text>
      ) : null}

      <Animated.View style={[styles.dotsRow, { transform: [{ translateX: shakeAnim }] }]}>
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor:
                  i < digits.length
                    ? error
                      ? colors.destructive
                      : colors.primary
                    : colors.border,
                transform: [{ scale: i < digits.length ? 1 : 0.85 }],
              },
            ]}
          />
        ))}
      </Animated.View>

      <View style={styles.keypad}>
        {keys.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((key, ki) => (
              <View key={ki} style={styles.keyWrapper}>
                {key !== "" ? (
                  <TouchableOpacity
                    style={[
                      styles.key,
                      {
                        backgroundColor: key === "back" ? "transparent" : colors.card,
                        shadowColor: key === "back" ? "transparent" : "#000",
                        shadowOpacity: key === "back" ? 0 : 0.06,
                        shadowRadius: 4,
                        shadowOffset: { width: 0, height: 2 },
                        elevation: key === "back" ? 0 : 2,
                      },
                    ]}
                    onPress={() => handlePress(key)}
                    activeOpacity={0.65}
                  >
                    {key === "back" ? (
                      <Feather name="delete" size={22} color={colors.mutedForeground} />
                    ) : (
                      <Text style={[styles.keyText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
                        {key}
                      </Text>
                    )}
                  </TouchableOpacity>
                ) : null}
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: "100%",
  },
  title: {
    fontSize: 22,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 36,
    textAlign: "center",
    paddingHorizontal: 24,
    lineHeight: 20,
  },
  dotsRow: {
    flexDirection: "row",
    gap: 22,
    marginBottom: 48,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  keypad: {
    width: "100%",
    gap: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  keyWrapper: {
    width: 90,
    height: 72,
    justifyContent: "center",
    alignItems: "center",
  },
  key: {
    width: 82,
    height: 64,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  keyText: {
    fontSize: 28,
  },
});
