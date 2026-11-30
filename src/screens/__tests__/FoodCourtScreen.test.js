/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import FoodCourtScreen from "../foodCourt/FoodCourtScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) =>
  render(
    <MallProvider>
      <FoodCourtScreen navigation={navigation} />
    </MallProvider>,
  );

describe("FoodCourtScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the venue, zones with derived statuses and wires scan-to-sit to the scan screen", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getAllByText, getByLabelText } = renderScreen(navigation);

    expect(getByRole("header", { name: "Central Food Court" })).toBeTruthy();
    expect(getByText("Level 2 · Atrium wing")).toBeTruthy();
    expect(getByText("10:00–23:00 daily")).toBeTruthy();
    expect(getByText("Mock preview — seating counts are static demo data.")).toBeTruthy();

    expect(getByText("Seating zones")).toBeTruthy();
    expect(getByText("Window seating")).toBeTruthy();
    expect(getByText("14 of 48 seats free")).toBeTruthy();
    expect(getByText("Atrium ring")).toBeTruthy();
    expect(getByText("6 of 64 seats free")).toBeTruthy();
    expect(getByText("Quiet corner")).toBeTruthy();
    expect(getByText("0 of 32 seats free")).toBeTruthy();
    expect(getByText("Family tables")).toBeTruthy();
    expect(getByText("22 of 40 seats free")).toBeTruthy();

    expect(getAllByText("Open").length).toBe(2);
    expect(getByText("Busy")).toBeTruthy();
    expect(getByText("Full")).toBeTruthy();
    expect(getAllByText("Accessible seating").length).toBe(3);

    fireEvent.press(getByText("Scan a table code"));
    expect(navigation.navigate).toHaveBeenCalledWith("SeatScan");

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it("shows the unavailable state when food_court is DISABLED", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("Harbour Walk Plaza")).toBeTruthy());
    expect(getByText("Food court unavailable")).toBeTruthy();
    expect(getByText("This mall doesn't offer the food court in the app right now.")).toBeTruthy();
    expect(queryByText("Seating zones")).toBeNull();
    expect(queryByText("Scan a table code")).toBeNull();
    expect(queryByText("Central Food Court")).toBeNull();
  });
});
