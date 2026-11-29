/* eslint-env jest */
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import HomeScreen from "../home/HomeScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) =>
  render(
    <MallProvider>
      <HomeScreen navigation={navigation} />
    </MallProvider>,
  );

describe("HomeScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the mall bar with identity, address and hours, and opens the mall selector", () => {
    const navigation = createNavigation();
    const { getByText, getByLabelText } = renderScreen(navigation);

    expect(getByText("Shopping at")).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByText(/Main Rashid Minhas Road, Karachi/)).toBeTruthy();
    expect(getByText(/Daily 10:00/)).toBeTruthy();
    expect(getByText("Switch mall")).toBeTruthy();

    fireEvent.press(getByLabelText("Selected mall: LuckyOne Mall. Change mall."));
    expect(navigation.navigate).toHaveBeenCalledWith("MallSelector");
  });

  it("renders the mock home sections and hides expired campaigns", () => {
    const navigation = createNavigation();
    const { getByText, getByRole, getAllByText, queryByText } = renderScreen(navigation);

    expect(getByRole("header", { name: "Browse" })).toBeTruthy();
    expect(getByRole("header", { name: "Featured" })).toBeTruthy();
    expect(getByRole("header", { name: "Services" })).toBeTruthy();
    expect(getByRole("header", { name: "Active discounts" })).toBeTruthy();
    expect(getByRole("header", { name: "Popular now" })).toBeTruthy();
    expect(getByRole("header", { name: "Events" })).toBeTruthy();
    expect(getAllByText("Events").length).toBeGreaterThan(0);

    expect(getByText("Mid-season sale")).toBeTruthy();
    expect(getByText("New: spice route kitchen")).toBeTruthy();
    expect(getByText("Sponsored")).toBeTruthy();
    expect(getByText("20% off lunch combos")).toBeTruthy();
    expect(getByText("Weekend pop-up market")).toBeTruthy();
    expect(getByText(/Based on completed app orders only/)).toBeTruthy();
    expect(getByText("Spice Route Kitchen")).toBeTruthy();

    expect(queryByText(/Expired/)).toBeNull();
    expect(queryByText("Nothing new right now")).toBeNull();
  });

  it("routes section taps to Explore, OfferDetail and EventDetail", () => {
    const navigation = createNavigation();
    const { getByText, getByLabelText } = renderScreen(navigation);

    fireEvent.press(getByLabelText("Browse Restaurants"));
    expect(navigation.navigate).toHaveBeenCalledWith("Explore");

    fireEvent.press(getByText("Mid-season sale"));
    expect(navigation.navigate).toHaveBeenCalledWith("Explore");

    fireEvent.press(getByText("20% off lunch combos"));
    expect(navigation.navigate).toHaveBeenCalledWith("OfferDetail", {
      offerId: "lucky-discount-1",
    });

    fireEvent.press(getByText("Weekend pop-up market"));
    expect(navigation.navigate).toHaveBeenCalledWith("EventDetail", {
      eventId: "lucky-event-1",
    });
  });

  it("gates the services grid on capability status", () => {
    const navigation = createNavigation();
    const { getByText, getAllByText, queryByText } = renderScreen(navigation);

    expect(getByText("Order online")).toBeTruthy();
    expect(getByText("Wayfinding")).toBeTruthy();
    expect(getByText("Food-court seats")).toBeTruthy();
    expect(getAllByText("Limited").length).toBe(2);

    expect(queryByText("Pay online")).toBeNull();
    expect(queryByText("Parking")).toBeNull();
    expect(queryByText("Reservations")).toBeNull();
  });
});
