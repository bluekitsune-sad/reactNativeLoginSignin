/* eslint-env jest */
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import MenuScreen from "../merchant/MenuScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, merchantId) =>
  render(
    <MallProvider>
      <MenuScreen navigation={navigation} route={{ params: { merchantId } }} />
    </MallProvider>,
  );

describe("MenuScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders sections, item cards, tabular prices and the sold-out chip", () => {
    const navigation = createNavigation();
    const { getByText, getByRole } = renderScreen(navigation, "lucky-m-1");

    expect(getByRole("header", { name: "Spice Route Kitchen menu" })).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByRole("header", { name: "Lunch combos" })).toBeTruthy();
    expect(getByRole("header", { name: "Beverages" })).toBeTruthy();

    expect(getByText("Chicken karahi combo")).toBeTruthy();
    expect(getByText("PKR 890")).toBeTruthy();
    expect(getByText("Daal chawal plate")).toBeTruthy();
    expect(getByText("Seekh kebab platter")).toBeTruthy();
    expect(getByText("Sold out")).toBeTruthy();
    expect(getByText("Sweet lassi")).toBeTruthy();
    expect(
      getByText("Browse-only preview — ordering and payment are not enabled yet."),
    ).toBeTruthy();
  });

  it("opens the item detail for a tapped card", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation, "lucky-m-1");

    fireEvent.press(getByText("Chicken karahi combo"));
    expect(navigation.navigate).toHaveBeenCalledWith("MenuItem", {
      merchantId: "lucky-m-1",
      itemId: "lucky-m-1-i1",
    });
  });

  it("shows the empty-menu state for a merchant without a published menu", () => {
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, "lucky-m-3");

    expect(getByText("No menu yet")).toBeTruthy();
    expect(getByText("The menu for Demo Fashion hasn't been published yet.")).toBeTruthy();
    expect(
      queryByText("Browse-only preview — ordering and payment are not enabled yet."),
    ).toBeNull();
  });

  it("shows the not-found state for an unknown merchant id", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation, "missing-merchant");

    expect(getByText("Merchant not found")).toBeTruthy();
    expect(getByText("This merchant isn't listed at LuckyOne Mall.")).toBeTruthy();
  });
});
