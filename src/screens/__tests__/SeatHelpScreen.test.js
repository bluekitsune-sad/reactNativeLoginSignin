/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import SeatHelpScreen from "../foodCourt/SeatHelpScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  replace: jest.fn(),
});

const seat = {
  id: "lz-seat-c7",
  code: "LZ-QR-C7",
  label: "Table C7",
  zoneName: "Atrium ring",
  floor: "Level 2",
};

const renderScreen = (navigation, params) =>
  render(
    <MallProvider>
      <SeatHelpScreen navigation={navigation} route={{ params }} />
    </MallProvider>,
  );

describe("SeatHelpScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("shows the occupied outcome with the scanned seat and both recovery actions", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText } = renderScreen(navigation, {
      outcome: "OCCUPIED",
      seat,
    });

    expect(getByRole("header", { name: "Seat already occupied" })).toBeTruthy();
    expect(
      getByText(
        "Another guest may have an active session at this table. Please pick a free table and scan its code.",
      ),
    ).toBeTruthy();
    expect(getByText("Scanned Table C7 · Atrium ring")).toBeTruthy();

    fireEvent.press(getByText("Scan again"));
    expect(navigation.navigate).toHaveBeenCalledWith("SeatScan");

    fireEvent.press(getByText("Back to food court"));
    expect(navigation.navigate).toHaveBeenCalledWith("FoodCourt");

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it("shows the invalid-QR copy without seat meta when no seat resolved", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, queryByText } = renderScreen(navigation, {
      outcome: "INVALID",
      seat: null,
    });

    expect(getByRole("header", { name: "QR code not recognised" })).toBeTruthy();
    expect(
      getByText(
        "This code doesn't belong to a table at this mall. Look for the MallMate sticker on the table and try again.",
      ),
    ).toBeTruthy();
    expect(queryByText(/Scanned /)).toBeNull();
  });

  it("falls back to the invalid copy for an unknown outcome", () => {
    const navigation = createNavigation();
    const { getByRole } = renderScreen(navigation, { outcome: "NOT_A_REAL_OUTCOME" });

    expect(getByRole("header", { name: "QR code not recognised" })).toBeTruthy();
  });
});
