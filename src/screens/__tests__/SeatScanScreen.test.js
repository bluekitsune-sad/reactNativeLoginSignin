/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import SeatScanScreen from "../foodCourt/SeatScanScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  replace: jest.fn(),
});

const renderScreen = (navigation) =>
  render(
    <MallProvider>
      <SeatScanScreen navigation={navigation} />
    </MallProvider>,
  );

describe("SeatScanScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("shows the camera-permission explainer and the five demo scan targets", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getAllByText, getByLabelText } = renderScreen(navigation);

    expect(getByRole("header", { name: "Camera access for table codes" })).toBeTruthy();
    expect(getByText(/MallMate only asks for camera access when you start a scan/)).toBeTruthy();
    expect(getByText("Try a demo scan")).toBeTruthy();
    expect(getByText(/Live camera scanning arrives with the real integration/)).toBeTruthy();

    expect(getByText("Table A1 · Window seating")).toBeTruthy();
    expect(getByText("Table C7 · Atrium ring")).toBeTruthy();
    expect(getByText("Table D2 · Family tables")).toBeTruthy();
    expect(getByText("Old sticker on column 9")).toBeTruthy();
    expect(getByText("Damaged sticker (no code)")).toBeTruthy();
    expect(getAllByText(/Demo code /).length).toBe(5);

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it("routes an AVAILABLE demo scan to seat confirmation with the resolved seat", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation);

    fireEvent.press(getByText("Table A1 · Window seating"));
    expect(navigation.navigate).toHaveBeenCalledWith(
      "SeatConfirm",
      expect.objectContaining({
        seat: expect.objectContaining({
          id: "lz-seat-a1",
          label: "Table A1",
          zoneName: "Window seating",
        }),
      }),
    );
    expect(navigation.navigate).not.toHaveBeenCalledWith("SeatHelp", expect.anything());
  });

  it("routes occupied and invalid demo scans to seat help", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation);

    fireEvent.press(getByText("Table C7 · Atrium ring"));
    expect(navigation.navigate).toHaveBeenCalledWith(
      "SeatHelp",
      expect.objectContaining({
        outcome: "OCCUPIED",
        seat: expect.objectContaining({ id: "lz-seat-c7" }),
      }),
    );

    fireEvent.press(getByText("Damaged sticker (no code)"));
    expect(navigation.navigate).toHaveBeenCalledWith(
      "SeatHelp",
      expect.objectContaining({ outcome: "INVALID", seat: null }),
    );
  });
});
