/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import StartPointSelectScreen from "../map/StartPointSelectScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, destinationId) =>
  render(
    <MallProvider>
      <StartPointSelectScreen navigation={navigation} route={{ params: { destinationId } }} />
    </MallProvider>,
  );

describe("StartPointSelectScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("lists the curated start points and opens the route preview for the tapped one", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText } = renderScreen(navigation, "lz-2-foodcourt");

    expect(getByRole("header", { name: "Choose your start point" })).toBeTruthy();
    expect(getByText(/Live positioning isn't available in this preview/)).toBeTruthy();

    expect(getByText("Destination")).toBeTruthy();
    expect(getByText("Food court · Level 2 · Food & fun")).toBeTruthy();

    expect(getByText("Main entrance")).toBeTruthy();
    expect(getByText("Guest services")).toBeTruthy();
    expect(
      getByText("Static preview — no live positioning or turn-by-turn navigation."),
    ).toBeTruthy();

    fireEvent.press(getByText("Main entrance"));
    expect(navigation.navigate).toHaveBeenCalledWith("RoutePreview", {
      destinationId: "lz-2-foodcourt",
      startId: "lz-g-entrance",
    });

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it("shows the no-start-points state when the destination does not resolve", () => {
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, "no-such-poi");

    expect(getByText("No start points available")).toBeTruthy();
    expect(
      getByText("We couldn't find any published start points for this mall yet."),
    ).toBeTruthy();
    expect(queryByText("Main entrance")).toBeNull();
    expect(queryByText("Destination")).toBeNull();
  });

  it("shows the capability-gated message when indoor navigation is DISABLED", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, "lz-2-foodcourt");

    await waitFor(() =>
      expect(getByText("Indoor navigation isn't available at this mall.")).toBeTruthy(),
    );
    expect(getByText("No start points available")).toBeTruthy();
    expect(queryByText("Main entrance")).toBeNull();
  });
});
