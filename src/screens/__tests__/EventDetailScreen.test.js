/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import EventDetailScreen from "../events/EventDetailScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, eventId) =>
  render(
    <MallProvider>
      <EventDetailScreen navigation={navigation} route={{ params: { eventId } }} />
    </MallProvider>,
  );

describe("EventDetailScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the full detail for an active event without capacity", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, queryByText } = renderScreen(navigation, "lucky-event-1");

    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByText("Market")).toBeTruthy();
    expect(getByRole("header", { name: "Weekend pop-up market" })).toBeTruthy();
    expect(getByText("Local makers and food stalls")).toBeTruthy();
    expect(getByText("Sat & Sun · 2 PM – 10 PM")).toBeTruthy();
    expect(getByText("Central atrium")).toBeTruthy();
    expect(getByText("Organised by Mall management")).toBeTruthy();
    expect(queryByText(/Limited to/)).toBeNull(); // capacity is null

    expect(getByRole("header", { name: "About" })).toBeTruthy();
    expect(getByText(/A curated weekend market/)).toBeTruthy();
    expect(getByRole("header", { name: "Registration" })).toBeTruthy();
    expect(getByText("Register / tickets")).toBeTruthy();
    expect(getByText("Registration link placeholder — no external handoff yet.")).toBeTruthy();
  });

  it("renders the capacity row when the event declares one", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation, "lucky-event-2");

    expect(getByText("Kids craft workshop")).toBeTruthy();
    expect(getByText("Limited to 30 guests")).toBeTruthy();
  });

  it("hands the registration row off to the placeholder screen", () => {
    const navigation = createNavigation();
    const { getByRole } = renderScreen(navigation, "lucky-event-1");

    fireEvent.press(getByRole("button", { name: "Register / tickets" }));
    expect(navigation.navigate).toHaveBeenCalledWith("ProfilePlaceholder", {
      title: "Registration",
      message: "External registration or ticket links open here once the organiser provides them.",
    });
  });

  it("shows the unavailable state for an unknown id", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation, "no-such-event");

    expect(getByText("Event unavailable")).toBeTruthy();
    expect(
      getByText(
        "This event may have ended or is no longer listed. Check the events list for what's coming up.",
      ),
    ).toBeTruthy();
  });

  it("shows the unavailable state for an expired event", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation, "lucky-event-expired");

    expect(getByText("Event unavailable")).toBeTruthy();
  });

  it("wires the back button", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation, "lucky-event-1");

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
