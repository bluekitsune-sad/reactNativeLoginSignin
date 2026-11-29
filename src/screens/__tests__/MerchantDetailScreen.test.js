/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { FavoritesProvider, MallProvider } from "../../utils";
import MerchantDetailScreen from "../merchant/MerchantDetailScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = async (merchantId) => {
  const navigation = createNavigation();
  const utils = render(
    <MallProvider>
      <FavoritesProvider>
        <MerchantDetailScreen navigation={navigation} route={{ params: { merchantId } }} />
      </FavoritesProvider>
    </MallProvider>,
  );
  // Drain FavoritesProvider's storage hydration inside act so its
  // post-mount setState can't land outside the test's act window.
  await act(async () => {});
  return { navigation, ...utils };
};

describe("MerchantDetailScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the resolved merchant identity, status, sections and contact", async () => {
    const { getByText, getByRole, getAllByText } = await renderScreen("lucky-m-1");

    expect(getByRole("header", { name: "Spice Route Kitchen" })).toBeTruthy();
    expect(getAllByText("LuckyOne Mall").length).toBeGreaterThan(0);
    expect(getByText("Restaurants · Pakistani")).toBeTruthy();
    expect(getByText("Open now")).toBeTruthy();
    expect(
      getByText("Pakistani classics, family seating and daily buffets in the food court."),
    ).toBeTruthy();
    expect(getByText("dining")).toBeTruthy();
    expect(getByText("buffet")).toBeTruthy();

    expect(getByRole("header", { name: "Location" })).toBeTruthy();
    expect(getByText("Level 2 · Food court")).toBeTruthy();
    expect(getByRole("header", { name: "Hours" })).toBeTruthy();
    expect(getByText("Daily · 10:00 – 22:00")).toBeTruthy();
    expect(getByText("Open now · mock hours")).toBeTruthy();
    expect(getByRole("header", { name: "Active offers" })).toBeTruthy();
    expect(getByText("20% off lunch combos")).toBeTruthy();
    expect(getByRole("header", { name: "Menu" })).toBeTruthy();
    expect(getByText("View menu")).toBeTruthy();
    expect(getByRole("header", { name: "Contact" })).toBeTruthy();
    expect(getByText("+92 21 3456 7890")).toBeTruthy();
    expect(getByText("hello@spiceroute.example")).toBeTruthy();
    expect(getByText(/Placeholder contact details/)).toBeTruthy();
  });

  it("wires back, map placeholder, offer detail and menu navigation", async () => {
    const { navigation, getByText, getByLabelText } = await renderScreen("lucky-m-1");

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);

    fireEvent.press(getByText("Level 2 · Food court"));
    expect(navigation.navigate).toHaveBeenCalledWith("ProfilePlaceholder", {
      title: "Map destination",
      message: "Directions to this merchant will open on the mall map soon.",
    });

    fireEvent.press(getByText("20% off lunch combos"));
    expect(navigation.navigate).toHaveBeenCalledWith("OfferDetail", {
      offerId: "lucky-discount-1",
    });

    fireEvent.press(getByText("View menu"));
    expect(navigation.navigate).toHaveBeenCalledWith("Menu", { merchantId: "lucky-m-1" });
  });

  it("toggles the header favorite with an accessible selected state", async () => {
    const { getByLabelText } = await renderScreen("lucky-m-1");

    const addLabel = getByLabelText("Add Spice Route Kitchen to favorites");
    expect(addLabel.props.accessibilityState.selected).toBe(false);

    fireEvent.press(addLabel);
    const removeLabel = getByLabelText("Remove Spice Route Kitchen from favorites");
    expect(removeLabel.props.accessibilityState.selected).toBe(true);

    fireEvent.press(removeLabel);
    expect(
      getByLabelText("Add Spice Route Kitchen to favorites").props.accessibilityState.selected,
    ).toBe(false);
  });

  it("shows the not-found state for an unknown merchant id", async () => {
    const { getByText, queryByText, queryByLabelText } = await renderScreen("missing-merchant");

    expect(getByText("Merchant not found")).toBeTruthy();
    expect(
      getByText("This merchant isn't listed at LuckyOne Mall. It may belong to another mall."),
    ).toBeTruthy();
    expect(queryByText("View menu")).toBeNull();
    expect(queryByLabelText("Add Spice Route Kitchen to favorites")).toBeNull();
    expect(queryByLabelText(/favorites/)).toBeNull();
  });
});
