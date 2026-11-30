/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import SeatSessionScreen from "../foodCourt/SeatSessionScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  replace: jest.fn(),
});

const session = {
  id: "mock-session-lz-seat-a1",
  mallSlug: "luckyone",
  startedAt: "2026-11-30T12:00:00.000Z",
  expiresAt: "2026-11-30T14:00:00.000Z",
  seat: {
    id: "lz-seat-a1",
    code: "LZ-QR-A1",
    label: "Table A1",
    zoneName: "Window seating",
    floor: "Level 2",
  },
};

const renderScreen = (navigation, route) =>
  render(
    <MallProvider>
      <SeatSessionScreen navigation={navigation} route={route} />
    </MallProvider>,
  );

describe("SeatSessionScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the active session card and routes end/expiry outcomes", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText } = renderScreen(navigation, {
      params: { session },
    });

    expect(getByRole("header", { name: "Session active" })).toBeTruthy();
    expect(getByText("Ongoing")).toBeTruthy();
    expect(getByText("Table A1")).toBeTruthy();
    expect(getByText("Window seating · Level 2")).toBeTruthy();
    expect(getByText("Started")).toBeTruthy();
    expect(getByText("Preview until")).toBeTruthy();
    expect(
      getByText("Preview only — sessions aren't enforced or validated in this build."),
    ).toBeTruthy();

    expect(getByText("Manage")).toBeTruthy();
    expect(
      getByText(
        "End your session when you leave the table so the seat frees up for the next guest.",
      ),
    ).toBeTruthy();

    fireEvent.press(getByText("End session"));
    expect(navigation.replace).toHaveBeenCalledWith(
      "SeatSessionEnd",
      expect.objectContaining({ reason: "ended", session }),
    );

    fireEvent.press(getByText("Simulate expiry"));
    expect(navigation.replace).toHaveBeenCalledWith(
      "SeatSessionEnd",
      expect.objectContaining({ reason: "expired", session }),
    );

    fireEvent.press(getByLabelText("Back to food court"));
    expect(navigation.navigate).toHaveBeenCalledWith("FoodCourt");
  });

  it("shows the no-active-session fallback with a way back to the food court", () => {
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, { params: undefined });

    expect(getByText("No active seat session.")).toBeTruthy();
    expect(queryByText("Session active")).toBeNull();

    fireEvent.press(getByText("Back to food court"));
    expect(navigation.navigate).toHaveBeenCalledWith("FoodCourt");
  });
});
