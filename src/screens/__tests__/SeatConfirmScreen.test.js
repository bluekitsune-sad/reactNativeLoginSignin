/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import SeatConfirmScreen from "../foodCourt/SeatConfirmScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  replace: jest.fn(),
});

const seat = {
  id: "lz-seat-a1",
  code: "LZ-QR-A1",
  label: "Table A1",
  zoneName: "Window seating",
  floor: "Level 2",
};

const renderScreen = (navigation, route) =>
  render(
    <MallProvider>
      <SeatConfirmScreen navigation={navigation} route={route} />
    </MallProvider>,
  );

describe("SeatConfirmScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("shows the resolved seat and starts a display-only session on confirm", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText } = renderScreen(navigation, {
      params: { seat },
    });

    expect(getByRole("header", { name: "Table A1" })).toBeTruthy();
    expect(getByText("Window seating · Level 2")).toBeTruthy();
    expect(getByText("Available")).toBeTruthy();
    expect(getByText("Start a seat session here?")).toBeTruthy();
    expect(
      getByText(/This preview does not validate scans or enforce session rules yet./),
    ).toBeTruthy();

    fireEvent.press(getByText("Yes, start session"));
    expect(navigation.replace).toHaveBeenCalledWith(
      "SeatSession",
      expect.objectContaining({
        session: expect.objectContaining({
          seat,
          mallSlug: "luckyone",
          id: "mock-session-lz-seat-a1",
        }),
      }),
    );

    fireEvent.press(getByText("Scan a different table"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(2);
  });

  it("shows the missing-seat state with a scan-again escape hatch", () => {
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, { params: undefined });

    expect(
      getByText("No seat was resolved from that scan. Please scan a table code again."),
    ).toBeTruthy();
    expect(queryByText("Yes, start session")).toBeNull();

    fireEvent.press(getByText("Scan again"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
