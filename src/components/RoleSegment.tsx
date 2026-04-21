import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Role } from "../types/models";
import { palette, radius, spacing, typography } from "../theme/tokens";

type Props = {
  value: Role;
  onChange: (role: Role) => void;
};

export function RoleSegment({ value, onChange }: Props) {
  return (
    <View style={styles.wrapper}>
      {(["customer", "worker"] as Role[]).map((role) => {
        const active = role === value;
        return (
          <Pressable
            key={role}
            onPress={() => onChange(role)}
            style={[styles.item, active && styles.itemActive]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {role === "customer" ? "Заказчик" : "Мастер"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    backgroundColor: palette.surfaceMuted,
    borderRadius: radius.pill,
    padding: 4,
    borderWidth: 1,
    borderColor: palette.line,
  },
  item: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  itemActive: {
    backgroundColor: palette.primary,
  },
  label: {
    color: palette.inkSoft,
    fontSize: typography.bodySmall,
    fontWeight: "600",
  },
  labelActive: {
    color: palette.white,
  },
});
