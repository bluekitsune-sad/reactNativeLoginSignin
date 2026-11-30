/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { FavoritesProvider, MallProvider } from "../../utils";
import FavoritesScreen from "../favorites/FavoritesScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = async (navigation) => {
  const utils = render(
    <MallProvider>
      <FavoritesProvider>
        <FavoritesScreen navigation={navigation} />
      </FavoritesProvider>
    </MallProvider>,
  );
  // Drain FavoritesProvider's storage hydration inside act so its
  // post-mount setState can't land outside the test's act window.
  await act(async () => {});
  return { navigation, ...utils };
};

describe("FavoritesScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("shows the empty state with the mall-scoped how-to message", async () => {
    const navigation = createNavigation();
    const { getByRole, getByText } = await renderScreen(navigation);

    expect(getByRole("header", { name: "Favorites" })).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByText("No favorites yet")).toBeTruthy();
    expect(
      getByText(
        "Tap the heart on a merchant page to save it here. Favorites at LuckyOne Mall will appear in this list.",
      ),
    ).toBeTruthy();
  });

  it("lists a saved merchant, opens its detail and removes it via the heart", async () => {
    await StorageService.setFavoriteIds(["lucky-m-1"]);
    const navigation = createNavigation();
    const { getByRole, getByLabelText, getByText, queryByText } = await renderScreen(navigation);

    expect(getByText("Saved on this device · 1 merchant")).toBeTruthy();
    expect(getByRole("button", { name: "Spice Route Kitchen" })).toBeTruthy();
    expect(getByText("Restaurants · Pakistani · Level 2 · Food court")).toBeTruthy();

    fireEvent.press(getByRole("button", { name: "Spice Route Kitchen" }));
    expect(navigation.navigate).toHaveBeenCalledWith("MerchantDetail", {
      merchantId: "lucky-m-1",
    });

    fireEvent.press(getByLabelText("Remove Spice Route Kitchen from favorites"));
    await waitFor(() => expect(queryByText("Spice Route Kitchen")).toBeNull());
    expect(getByText("No favorites yet")).toBeTruthy();
    await waitFor(async () => {
      expect(await StorageService.getFavoriteIds()).toEqual([]);
    });
  });

  it("counts saved merchants and hides favorites from other malls", async () => {
    // harbour-m-1 exists only at Harbour Walk, so it must be filtered out
    // for the selected LuckyOne mall.
    await StorageService.setFavoriteIds(["lucky-m-1", "lucky-m-3", "harbour-m-1"]);
    const navigation = createNavigation();
    const { getByText, queryByText } = await renderScreen(navigation);

    expect(getByText("Saved on this device · 2 merchants")).toBeTruthy();
    expect(getByText("Spice Route Kitchen")).toBeTruthy();
    expect(getByText("Demo Fashion")).toBeTruthy();
    expect(getByText("Fashion · Level 1 · Main wing")).toBeTruthy();
    expect(queryByText(/Harbour Boutique/)).toBeNull();
  });

  it("wires the back button", async () => {
    const navigation = createNavigation();
    const { getByLabelText } = await renderScreen(navigation);

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
