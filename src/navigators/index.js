import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";

import { LoadingState } from "../components";
import { MallMateTheme } from "../constants";
import {
  SigninScreen,
  SignupScreen,
  ForgotPasswordScreen,
  RegisterPhoneScreen,
  VerificationScreen,
  CountryPickerScreen,
  OnboardingScreen,
  MallSelectorScreen,
  MerchantDetailScreen,
  MenuItemScreen,
  MerchantListScreen,
  MenuScreen,
  OfferDetailScreen,
  FavoritesScreen,
  FoodCourtScreen,
  EventsScreen,
  EventDetailScreen,
  SeatScanScreen,
  SeatConfirmScreen,
  SeatSessionScreen,
  SeatSessionEndScreen,
  SeatHelpScreen,
  ProfilePlaceholderScreen,
  SettingsScreen,
  SearchScreen,
  FloorMapScreen,
  DestinationSearchScreen,
  DestinationDetailScreen,
  StartPointSelectScreen,
  RoutePreviewScreen,
  OrderHistoryScreen,
  OrderDetailScreen,
} from "../screens";
import { StorageService } from "../services";
import MainTabNavigator from "./MainTabNavigator";
import { FavoritesProvider, MallProvider, UserProvider, useUserManagement } from "../utils";

const Stack = createStackNavigator();

/**
 * Web-only deep-link config so browser URLs restore navigation state
 * (used by the screenshot capture script and useful for direct links on
 * web). Without a `config`, React Navigation maps path segments to screen
 * names and query params to route params (`/Main/Home`,
 * `/MerchantDetail?merchantId=…`). Native behaviour is unchanged — linking
 * is not enabled there.
 */
const linking =
  Platform.OS === "web" && typeof window !== "undefined" && window.location?.origin
    ? { prefixes: [window.location.origin] }
    : undefined;

/**
 * Root stack. Waits for the UserProvider storage hydration AND the
 * onboarding seen-flag read before choosing the boot route: a persisted
 * user boots into Main (session restore, issue #12), everyone else at the
 * first-boot Onboarding intro (owner decision, issue #12) or — once that
 * intro has been finished/skipped — at Signin. Deep links (web) still win
 * over `initialRouteName` when the URL matches a route.
 */
const RootNavigator = () => {
  const { userData, hydrated } = useUserManagement();
  const [onboarding, setOnboarding] = useState({ loaded: false, seen: false });

  useEffect(() => {
    let cancelled = false;
    StorageService.getOnboardingSeen().then((seen) => {
      if (!cancelled) {
        setOnboarding({ loaded: true, seen });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!hydrated || !onboarding.loaded) {
    return (
      <View style={styles.boot}>
        <LoadingState />
      </View>
    );
  }

  const initialRouteName = userData ? "Main" : onboarding.seen ? "Signin" : "Onboarding";

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator initialRouteName={initialRouteName} screenOptions={{ headerShown: false }}>
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Signin" component={SigninScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="RegisterPhone" component={RegisterPhoneScreen} />
          <Stack.Screen name="Verification" component={VerificationScreen} />
          <Stack.Screen name="CountryPicker" component={CountryPickerScreen} />
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen name="MallSelector" component={MallSelectorScreen} />
          <Stack.Screen name="ProfilePlaceholder" component={ProfilePlaceholderScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="Search" component={SearchScreen} />
          <Stack.Screen
            name="RestaurantList"
            component={MerchantListScreen}
            initialParams={{ kind: "restaurants" }}
          />
          <Stack.Screen
            name="OutletList"
            component={MerchantListScreen}
            initialParams={{ kind: "outlets" }}
          />
          <Stack.Screen name="MerchantDetail" component={MerchantDetailScreen} />
          <Stack.Screen name="Menu" component={MenuScreen} />
          <Stack.Screen name="MenuItem" component={MenuItemScreen} />
          <Stack.Screen name="OfferDetail" component={OfferDetailScreen} />
          <Stack.Screen name="Favorites" component={FavoritesScreen} />
          <Stack.Screen name="FoodCourt" component={FoodCourtScreen} />
          <Stack.Screen name="Events" component={EventsScreen} />
          <Stack.Screen name="EventDetail" component={EventDetailScreen} />
          <Stack.Screen name="SeatScan" component={SeatScanScreen} />
          <Stack.Screen name="SeatConfirm" component={SeatConfirmScreen} />
          <Stack.Screen name="SeatSession" component={SeatSessionScreen} />
          <Stack.Screen name="SeatSessionEnd" component={SeatSessionEndScreen} />
          <Stack.Screen name="SeatHelp" component={SeatHelpScreen} />
          <Stack.Screen name="FloorMap" component={FloorMapScreen} />
          <Stack.Screen name="DestinationSearch" component={DestinationSearchScreen} />
          <Stack.Screen name="DestinationDetail" component={DestinationDetailScreen} />
          <Stack.Screen name="StartPointSelect" component={StartPointSelectScreen} />
          <Stack.Screen name="RoutePreview" component={RoutePreviewScreen} />
          <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
          <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
        </>
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: MallMateTheme.color.background,
    alignItems: "center",
    justifyContent: "center",
  },
});

const Navigators = () => {
  return (
    <UserProvider>
      <MallProvider>
        <FavoritesProvider>
          <RootNavigator />
        </FavoritesProvider>
      </MallProvider>
    </UserProvider>
  );
};

export default Navigators;
