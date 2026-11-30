/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { getEventList } from "../../mock";
import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import EventsScreen from "../events/EventsScreen";

jest.mock("../../mock", () => {
  const actual = jest.requireActual("../../mock");
  const { CAPABILITY_STATUS } = jest.requireActual("../../constants");
  // Neither mock mall disables events, so flip Harbour Walk's capability
  // to make the capability-unavailable branch reachable.
  const MALLS = actual.MALLS.map((mall) =>
    mall.slug === "harbourwalk"
      ? { ...mall, capabilities: { ...mall.capabilities, events: CAPABILITY_STATUS.DISABLED } }
      : mall,
  );
  return { ...actual, MALLS, getEventList: jest.fn(actual.getEventList) };
});

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) =>
  render(
    <MallProvider>
      <EventsScreen navigation={navigation} />
    </MallProvider>,
  );

describe("EventsScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the mall-scoped event list with both active events and no expired ones", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, queryByText } = renderScreen(navigation);

    expect(getByRole("header", { name: "Events" })).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByText("What's on at LuckyOne Mall")).toBeTruthy();

    expect(getByText("Weekend pop-up market")).toBeTruthy();
    expect(getByText("Sat & Sun · 2 PM – 10 PM")).toBeTruthy();
    expect(getByText("Central atrium")).toBeTruthy();
    expect(getByText("Kids craft workshop")).toBeTruthy();
    expect(getByText("Every Saturday · 4 PM")).toBeTruthy();
    expect(getByText("Activity zone, Level 3")).toBeTruthy();

    expect(queryByText("Expired event (should be hidden)")).toBeNull();
  });

  it("opens the event detail for the tapped card", () => {
    const navigation = createNavigation();
    const { getByRole } = renderScreen(navigation);

    fireEvent.press(getByRole("button", { name: /Weekend pop-up market/ }));
    expect(navigation.navigate).toHaveBeenCalledWith("EventDetail", { eventId: "lucky-event-1" });

    fireEvent.press(getByRole("button", { name: /Kids craft workshop/ }));
    expect(navigation.navigate).toHaveBeenCalledWith("EventDetail", { eventId: "lucky-event-2" });
  });

  it("shows the empty state when the mall has no active events", () => {
    getEventList.mockReturnValueOnce([]);
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation);

    expect(getByText("No upcoming events")).toBeTruthy();
    expect(getByText("New events will appear here when the mall publishes them.")).toBeTruthy();
    expect(queryByText("Weekend pop-up market")).toBeNull();
  });

  it("shows the capability-unavailable state at a mall without events", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { findByText, queryByText } = renderScreen(navigation);

    expect(await findByText("Events unavailable")).toBeTruthy();
    expect(queryByText("This mall doesn't list events in the app right now.")).toBeTruthy();
    expect(queryByText("Weekend pop-up market")).toBeNull();
  });

  it("wires the back button", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation);

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
