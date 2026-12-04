import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "../../components";
import { MallMateTheme } from "../../constants";
import { t } from "../../i18n";
import { StorageService } from "../../services";

const PAGES = [
  {
    icon: "storefront-outline",
    titleKey: "onboarding.page1Title",
    bodyKey: "onboarding.page1Body",
  },
  {
    icon: "pricetag-outline",
    titleKey: "onboarding.page2Title",
    bodyKey: "onboarding.page2Body",
  },
  {
    icon: "map-outline",
    titleKey: "onboarding.page3Title",
    bodyKey: "onboarding.page3Body",
  },
];

/**
 * First-boot introduction (owner decision, issue #12: "on first boot always
 * show a 2 to 3 page introduction then signin/login"). Three presentation-
 * only slides; finishing (or skipping) persists the `onboardingSeen` flag
 * via StorageService so later launches boot straight at Signin — or at Main
 * when a session was restored. No backend, preview copy via t() (en+ur).
 */
const OnboardingScreen = ({ navigation }) => {
  const [pageIndex, setPageIndex] = useState(0);
  const isLast = pageIndex === PAGES.length - 1;
  const page = PAGES[pageIndex];
  const title = t(page.titleKey);

  const finish = () => {
    StorageService.setOnboardingSeen();
    navigation.replace("Signin");
  };

  const onNext = () => {
    if (isLast) {
      finish();
    } else {
      setPageIndex(pageIndex + 1);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.header}>
        {isLast ? null : (
          <Pressable
            onPress={finish}
            accessibilityRole="button"
            accessibilityLabel={t("onboarding.skip")}
            style={styles.skip}
            hitSlop={MallMateTheme.spacing.sm}
          >
            <Text style={styles.skipLabel}>{t("onboarding.skip")}</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.iconBadge} importantForAccessibility="no" accessibilityElementsHidden>
          <Ionicons name={page.icon} size={56} color={MallMateTheme.color.primary} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.body}>{t(page.bodyKey)}</Text>
      </View>

      <View
        style={styles.dots}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t("onboarding.slideLabel", {
          current: pageIndex + 1,
          total: PAGES.length,
          title,
        })}
        accessibilityValue={{ now: pageIndex + 1, min: 1, max: PAGES.length }}
      >
        {PAGES.map((entry, index) => (
          <View
            key={entry.titleKey}
            style={[styles.dot, index === pageIndex && styles.dotActive]}
            importantForAccessibility="no"
          />
        ))}
      </View>

      <View style={styles.footer}>
        <Button
          label={isLast ? t("onboarding.getStarted") : t("onboarding.next")}
          onPress={onNext}
          style={styles.cta}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: MallMateTheme.color.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: MallMateTheme.spacing.lg,
    minHeight: MallMateTheme.touchTarget.ideal,
  },
  skip: {
    minHeight: MallMateTheme.touchTarget.min,
    justifyContent: "center",
    paddingHorizontal: MallMateTheme.spacing.sm,
  },
  skipLabel: {
    color: MallMateTheme.color.textSecondary,
    fontSize: MallMateTheme.typography.body.fontSize,
    fontFamily: MallMateTheme.fontFamily.medium,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: MallMateTheme.spacing.xl,
  },
  iconBadge: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: MallMateTheme.color.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: MallMateTheme.spacing.xl,
  },
  title: {
    color: MallMateTheme.color.textPrimary,
    fontSize: MallMateTheme.typography.h1.fontSize,
    fontFamily: MallMateTheme.fontFamily.bold,
    textAlign: "center",
    marginBottom: MallMateTheme.spacing.md,
  },
  body: {
    color: MallMateTheme.color.textSecondary,
    fontSize: MallMateTheme.typography.bodyLarge.fontSize,
    fontFamily: MallMateTheme.fontFamily.regular,
    textAlign: "center",
    lineHeight: 24,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: MallMateTheme.spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: MallMateTheme.color.border,
    marginHorizontal: MallMateTheme.spacing.xs,
  },
  dotActive: {
    backgroundColor: MallMateTheme.color.primary,
    width: 20,
  },
  footer: {
    paddingHorizontal: MallMateTheme.spacing.lg,
    paddingBottom: MallMateTheme.spacing.sm,
  },
  cta: {
    width: "100%",
  },
});

export default OnboardingScreen;
