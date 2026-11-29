/* eslint-env jest */
import { render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import MenuItemScreen from "../merchant/MenuItemScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, merchantId, itemId) =>
  render(
    <MallProvider>
      <MenuItemScreen navigation={navigation} route={{ params: { merchantId, itemId } }} />
    </MallProvider>,
  );

describe("MenuItemScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders an available item with section context, price and tags", () => {
    const navigation = createNavigation();
    const { getByText, getByRole } = renderScreen(navigation, "lucky-m-1", "lucky-m-1-i1");

    expect(getByText("Spice Route Kitchen · Menu")).toBeTruthy();
    expect(getByText("Lunch combos")).toBeTruthy();
    expect(getByRole("header", { name: "Chicken karahi combo" })).toBeTruthy();
    expect(getByText("Available")).toBeTruthy();
    expect(getByText("Half karahi, naan, raita and a soft drink.")).toBeTruthy();
    expect(getByText("PKR 890")).toBeTruthy();
    expect(getByText("incl. taxes where applicable")).toBeTruthy();
    expect(getByText("Spicy")).toBeTruthy();
    expect(getByText("Combo")).toBeTruthy();
    expect(
      getByText("Browse-only preview — adding to cart, checkout and payment are not enabled yet."),
    ).toBeTruthy();
  });

  it("renders the sold-out status for an unavailable item", () => {
    const navigation = createNavigation();
    const { getByText, getByRole, queryByText } = renderScreen(
      navigation,
      "lucky-m-1",
      "lucky-m-1-i3",
    );

    expect(getByRole("header", { name: "Seekh kebab platter" })).toBeTruthy();
    expect(getByText("Sold out")).toBeTruthy();
    expect(getByText("PKR 620")).toBeTruthy();
    expect(queryByText("Available")).toBeNull();
  });

  it("shows the not-found state for an unknown item id", () => {
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, "lucky-m-1", "missing-item");

    expect(getByText("Item not found")).toBeTruthy();
    expect(getByText("This menu item isn't available. It may have been removed.")).toBeTruthy();
    expect(
      queryByText(
        "Browse-only preview — adding to cart, checkout and payment are not enabled yet.",
      ),
    ).toBeNull();
  });
});
