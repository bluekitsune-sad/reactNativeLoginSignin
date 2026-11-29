/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import OrderHistoryScreen from "../orders/OrderHistoryScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

describe("OrderHistoryScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the mall header, order rows with status chips and the mock disclosure", () => {
    const navigation = createNavigation();
    const { getByRole, getByText } = render(
      <MallProvider>
        <OrderHistoryScreen navigation={navigation} />
      </MallProvider>,
    );

    expect(getByRole("header", { name: "Your orders" })).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();

    expect(getByText("Spice Route Kitchen")).toBeTruthy();
    expect(getByText(/MM-1042 · Dine-in/)).toBeTruthy();
    expect(getByText("Sweet Tooth Desserts")).toBeTruthy();
    expect(getByText(/MM-1038 · Pickup/)).toBeTruthy();
    expect(getByText("Noodle Bar Express")).toBeTruthy();
    expect(getByText("Burger Boulevard")).toBeTruthy();

    expect(getByText("Preparing")).toBeTruthy();
    expect(getByText("Completed")).toBeTruthy();
    expect(getByText("Cancelled")).toBeTruthy();
    expect(getByText("Payment failed")).toBeTruthy();

    expect(
      getByText(
        "Preview build — these are mock orders on mock data. Checkout, payments and live status updates aren't enabled yet.",
      ),
    ).toBeTruthy();
  });

  it("wires the back button and order rows to OrderDetail", () => {
    const navigation = createNavigation();
    const { getByText, getByLabelText } = render(
      <MallProvider>
        <OrderHistoryScreen navigation={navigation} />
      </MallProvider>,
    );

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);

    fireEvent.press(getByText("Spice Route Kitchen"));
    expect(navigation.navigate).toHaveBeenCalledWith("OrderDetail", {
      orderId: "mm-order-1042",
    });

    fireEvent.press(getByText("Sweet Tooth Desserts"));
    expect(navigation.navigate).toHaveBeenCalledWith("OrderDetail", {
      orderId: "mm-order-1038",
    });
  });

  it("shows the capability-gated unavailable state at Harbour Walk", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByText, queryByText } = render(
      <MallProvider>
        <OrderHistoryScreen navigation={navigation} />
      </MallProvider>,
    );

    await waitFor(() => expect(getByText("Orders unavailable")).toBeTruthy());
    expect(getByText("Order history isn't available for this mall yet.")).toBeTruthy();
    expect(queryByText("Spice Route Kitchen")).toBeNull();
    expect(
      queryByText(
        "Preview build — these are mock orders on mock data. Checkout, payments and live status updates aren't enabled yet.",
      ),
    ).toBeNull();
  });
});
