import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { JobCard } from "../components/JobCard";
import { SectionHeader } from "../components/SectionHeader";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useAppModel } from "../services/AppModel";
import { palette, radius, spacing, typography } from "../theme/tokens";

export function ProjectsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    activeRole,
    jobs,
    currentUser,
    currentCustomerProfileId,
    applications,
    completeJob,
    currentWorkerProfileId,
  } = useAppModel();

  const customerJobs = jobs.filter((job) => job.customerId === (currentCustomerProfileId || currentUser.id));
  const workerAssigned = jobs.filter((job) => job.workerId === currentWorkerProfileId);
  const openJobs = jobs.filter((job) => job.isOpen);
  const myApplications = applications.filter((item) => item.workerId === currentWorkerProfileId);

  return (
    <Screen
      title={activeRole === "customer" ? "Мои заказы" : "Рабочий поток"}
      subtitle={
        activeRole === "customer"
          ? "Открытые тендеры, назначенные мастера и быстрый доступ к откликам."
          : "Лента открытых заказов, активные объекты и статусы ваших откликов."
      }
    >
      {activeRole === "customer" ? (
        <>
          <View style={styles.highlight}>
            <Text style={styles.highlightTitle}>Точный сценарий из веб-продукта</Text>
            <Text style={styles.highlightBody}>
              Вы можете опубликовать открытый заказ, собрать отклики и назначить мастера только после сравнения цены, рейтинга и сообщения.
            </Text>
          </View>
          <SectionHeader title="Активные и открытые" actionLabel="+ Новый заказ" onPressAction={() => navigation.navigate("PostJob")} />
          {customerJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              primaryLabel={job.isOpen ? "Отклики" : undefined}
              onPrimaryPress={() =>
                job.isOpen ? navigation.navigate("Applications", { jobId: job.id }) : undefined
              }
            />
          ))}
          {customerJobs.length === 0 ? (
            <View style={styles.highlight}>
              <Text style={styles.highlightTitle}>Заказов пока нет</Text>
              <Text style={styles.highlightBody}>После публикации ваши проекты и отклики появятся здесь.</Text>
            </View>
          ) : null}
        </>
      ) : (
        <>
          <SectionHeader title="Доступные заказы" />
          {openJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              primaryLabel="Откликнуться"
              onPrimaryPress={() => navigation.navigate("ApplyJob", { jobId: job.id })}
            />
          ))}
          {openJobs.length === 0 ? (
            <View style={styles.highlight}>
              <Text style={styles.highlightTitle}>Открытых заказов пока нет</Text>
              <Text style={styles.highlightBody}>Новые проекты заказчиков появятся здесь автоматически.</Text>
            </View>
          ) : null}

          <SectionHeader title="Мои отклики" />
          <View style={styles.highlight}>
            {myApplications.map((item) => (
              <View key={item.id} style={styles.applicationRow}>
                <Text style={styles.applicationTitle}>{item.workerName} → {item.workerSpecialty}</Text>
                <Text style={styles.applicationText}>{item.message}</Text>
                <Text style={styles.applicationStatus}>Статус: {item.status}</Text>
              </View>
            ))}
          </View>

          <SectionHeader title="Назначенные объекты" />
          {workerAssigned.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              primaryLabel={job.status === "accepted" ? "Завершить" : undefined}
              onPrimaryPress={job.status === "accepted" ? () => completeJob(job.id) : undefined}
            />
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  highlight: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.lg,
    gap: spacing.md,
  },
  highlightTitle: {
    color: palette.ink,
    fontSize: typography.h3,
    fontWeight: "700",
  },
  highlightBody: {
    color: palette.inkSoft,
    lineHeight: 22,
  },
  applicationRow: {
    gap: 4,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  applicationTitle: {
    color: palette.ink,
    fontWeight: "700",
  },
  applicationText: {
    color: palette.inkSoft,
  },
  applicationStatus: {
    color: palette.primaryDeep,
    fontWeight: "600",
  },
});
