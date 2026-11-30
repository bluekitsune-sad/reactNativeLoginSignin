/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import DestinationDetailScreen from "../map/DestinationDetailScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, destinationId) =>
  render(
    <MallProvider>
      <DestinationDetailScreen navigation={navigation} route={{ params: { destinationId } }} />
    </MallProvider>,
  );

describe("DestinationDetailScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders a published destination and wires Get directions to the start-point picker", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getAllByText, getByLabelText } = renderScreen(
      navigation,
      "lz-2-foodcourt",
    );

    expect(getAllByText("LuckyOne Mall").length).toBeGreaterThanOrEqual(1);
    expect(getByRole("header", { name: "Food court" })).toBeTruthy();
    expect(getAllByText("Food court").length).toBeGreaterThanOrEqual(2);

    expect(getByText("Floor")).toBeTruthy();
    expect(getByText("Level 2 · Food & fun")).toBeTruthy();
    expect(getByText("Mall")).toBeTruthy();

    expect(
      getByText("Preview build — routes are illustrative static steps. No live positioning."),
    ).toBeTruthy();

    fireEvent.press(getByText("Get directions"));
    expect(navigation.navigate).toHaveBeenCalledWith("StartPointSelect", {
      destinationId: "lz-2-foodcourt",
    });

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it("shows the unavailable state for a destination that is not on a published floor plan", () => {
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, "no-such-poi");

    expect(getByText("Destination unavailable")).toBeTruthy();
    expect(getByText("That destination isn't on a published floor plan.")).toBeTruthy();
    expect(queryByText("Get directions")).toBeNull();
    expect(queryByText("Floor")).toBeNull();
  });

  it("shows the capability-gated message when indoor navigation is DISABLED", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByText, getByLabelText } = renderScreen(navigation, "lz-2-foodcourt");

    await waitFor(() => expect(getByText("Harbour Walk Plaza")).toBeTruthy());
    expect(getByText("Destination unavailable")).toBeTruthy();
    expect(getByText("Indoor navigation isn't available at this mall.")).toBeTruthy();
    expect(getByLabelText("Go back")).toBeTruthy();
  });
});
