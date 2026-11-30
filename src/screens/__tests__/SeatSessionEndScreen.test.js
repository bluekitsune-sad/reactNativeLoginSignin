/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import SeatSessionEndScreen from "../foodCourt/SeatSessionEndScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  replace: jest.fn(),
});

const session = {
  id: "mock-session-lz-seat-a1",
  mallSlug: "luckyone",
  seat: {
    id: "lz-seat-a1",
    code: "LZ-QR-A1",
    label: "Table A1",
    zoneName: "Window seating",
    floor: "Level 2",
  },
};

const renderScreen = (navigation, params) =>
  render(
    <MallProvider>
      <SeatSessionEndScreen navigation={navigation} route={{ params }} />
    </MallProvider>,
  );

describe("SeatSessionEndScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("shows the ended outcome with the seat and a way back to the food court", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText } = renderScreen(navigation, {
      reason: "ended",
      session,
    });

    expect(getByRole("header", { name: "Session ended" })).toBeTruthy();
    expect(
      getByText("Thanks — your seat session has ended and the table is free for the next guest."),
    ).toBeTruthy();
    expect(getByText("Table A1 · Window seating")).toBeTruthy();

    fireEvent.press(getByText("Back to food court"));
    expect(navigation.navigate).toHaveBeenCalledWith("FoodCourt");

    fireEvent.press(getByLabelText("Back to food court"));
    expect(navigation.navigate).toHaveBeenCalledTimes(2);
  });

  it("shows the expired outcome for reason=expired", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, queryByText } = renderScreen(navigation, {
      reason: "expired",
      session,
    });

    expect(getByRole("header", { name: "Session expired" })).toBeTruthy();
    expect(
      getByText(
        "Your seat session ran out. Scan the table code again if you're still sitting there.",
      ),
    ).toBeTruthy();
    expect(queryByText("Session ended")).toBeNull();
  });

  it("falls back to the ended copy for an unknown reason and hides seat meta without a session", () => {
    const navigation = createNavigation();
    const { getByRole, queryByText } = renderScreen(navigation, {
      reason: "something-else",
    });

    expect(getByRole("header", { name: "Session ended" })).toBeTruthy();
    expect(queryByText(/ · /)).toBeNull();
  });
});
