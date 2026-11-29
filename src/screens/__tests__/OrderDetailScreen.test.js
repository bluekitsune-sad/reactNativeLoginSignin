/* eslint-env jest */
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import OrderDetailScreen from "../orders/OrderDetailScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, orderId) =>
  render(
    <MallProvider>
      <OrderDetailScreen navigation={navigation} route={{ params: { orderId } }} />
    </MallProvider>,
  );

describe("OrderDetailScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders an in-flight order with status, timeline, next step, items and total", () => {
    const navigation = createNavigation();
    const { getByRole, getByText } = renderScreen(navigation, "mm-order-1042");

    expect(getByRole("header", { name: "Order MM-1042" })).toBeTruthy();
    expect(getByText("Spice Route Kitchen")).toBeTruthy();
    expect(getByText(/Dine-in/)).toBeTruthy();
    expect(getByText("Preparing")).toBeTruthy();
    expect(getByText("Your order is being prepared.")).toBeTruthy();

    expect(getByRole("header", { name: "Status timeline" })).toBeTruthy();
    expect(getByText("PAID")).toBeTruthy();
    expect(getByText("AWAITING MERCHANT")).toBeTruthy();
    expect(getByText("ACCEPTED")).toBeTruthy();
    expect(getByText("PREPARING")).toBeTruthy();
    expect(getByText("Current")).toBeTruthy();
    expect(getByText("READY FOR PICKUP")).toBeTruthy();
    expect(getByText("Expected next step (preview only)")).toBeTruthy();

    expect(getByRole("header", { name: "Items" })).toBeTruthy();
    expect(getByText("Chicken tikka platter × 2")).toBeTruthy();
    expect(getByText("PKR 2,300")).toBeTruthy();
    expect(getByText("Mint margarita × 1")).toBeTruthy();
    expect(getByText("PKR 350")).toBeTruthy();
    expect(getByText("Total")).toBeTruthy();
    expect(getByText("PKR 2,650")).toBeTruthy();

    expect(
      getByText(
        "Preview build — mock order on mock data. Payment proof, cancellations, refunds and live tracking aren't enabled yet.",
      ),
    ).toBeTruthy();
  });

  it("renders a completed order without a pending next-step row", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, queryByText } = renderScreen(navigation, "mm-order-1038");

    expect(getByRole("header", { name: "Order MM-1038" })).toBeTruthy();
    expect(getByText("Sweet Tooth Desserts")).toBeTruthy();
    expect(getByText("Completed")).toBeTruthy();
    expect(getByText("This order was completed.")).toBeTruthy();
    expect(getByText("COMPLETED")).toBeTruthy();
    expect(getByText("Current")).toBeTruthy();
    expect(queryByText("Expected next step (preview only)")).toBeNull();
    expect(getByText("Chocolate fudge slice × 1")).toBeTruthy();
    expect(getByText("Cappuccino × 1")).toBeTruthy();
    expect(getByText("PKR 1,000")).toBeTruthy();
  });

  it("shows the unavailable state for an unknown order id", () => {
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, "missing-order");

    expect(getByText("Order unavailable")).toBeTruthy();
    expect(getByText("We couldn't find that order.")).toBeTruthy();
    expect(queryByText("Items")).toBeNull();
    expect(queryByText("Status timeline")).toBeNull();
  });

  it("wires the back button", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation, "mm-order-1042");

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
