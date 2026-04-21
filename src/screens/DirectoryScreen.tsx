import React, { useMemo, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { Pill } from "../components/Pill";
import { SectionHeader } from "../components/SectionHeader";
import { WorkerCard } from "../components/WorkerCard";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useAppModel } from "../services/AppModel";
import { palette, spacing } from "../theme/tokens";

export function DirectoryScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { workers, favoriteWorkerIds, toggleFavorite } = useAppModel();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Все");
  const [activeCity, setActiveCity] = useState("Все");
  const categories = useMemo(
    () => Array.from(new Set(workers.flatMap((worker) => [worker.specialty, ...worker.skills]))),
    [workers]
  );
  const cities = useMemo(() => Array.from(new Set(workers.map((worker) => worker.city))), [workers]);

  const filteredWorkers = useMemo(() => {
    return workers.filter((worker) => {
      const matchesSearch = `${worker.fullName} ${worker.specialty} ${worker.city}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesCategory = activeCategory === "Все" || worker.skills.includes(activeCategory) || worker.specialty === activeCategory;
      const matchesCity = activeCity === "Все" || worker.city === activeCity;
      return matchesSearch && matchesCategory && matchesCity;
    });
  }, [workers, search, activeCategory, activeCity]);

  return (
    <Screen title="Каталог мастеров" subtitle="Фильтры и приоритет доверия перенесены из веб-приложения в мобильный формат.">
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Имя, услуга или город"
        placeholderTextColor={palette.inkSoft}
        style={styles.input}
      />

      <SectionHeader title="Услуги" />
      <View style={styles.pillRow}>
        {["Все", ...categories].map((category) => (
          <Pill
            key={category}
            label={category}
            active={activeCategory === category}
            onPress={() => setActiveCategory(category)}
          />
        ))}
      </View>

      <SectionHeader title="Город" />
      <View style={styles.pillRow}>
        {["Все", ...cities].map((city) => (
          <Pill key={city} label={city} active={activeCity === city} onPress={() => setActiveCity(city)} />
        ))}
      </View>

      {filteredWorkers.map((worker) => (
        <WorkerCard
          key={worker.id}
          worker={worker}
          isFavorite={favoriteWorkerIds.includes(worker.id)}
          onToggleFavorite={() => toggleFavorite(worker.id)}
          onPress={() => navigation.navigate("WorkerDetail", { workerId: worker.id })}
        />
      ))}
      {filteredWorkers.length === 0 ? (
        <SectionHeader title="По вашему фильтру мастеров пока нет" />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: palette.ink,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
});
