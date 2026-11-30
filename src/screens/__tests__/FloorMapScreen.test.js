/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import FloorMapScreen from "../map/FloorMapScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) =>
  render(
    <MallProvider>
      <FloorMapScreen navigation={navigation} />
    </MallProvider>,
  );

describe("FloorMapScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the floor selector, the published plan with POI pins and the degraded chip", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText, queryByText } = renderScreen(navigation);

    expect(getByRole("header", { name: "Floor map" })).toBeTruthy();
    expect(getByText("Limited")).toBeTruthy();
    expect(getByText(/Indoor maps are running in limited mode/)).toBeTruthy();
    expect(getByText("Choose a floor")).toBeTruthy();

    expect(getByLabelText("Show Ground")).toBeTruthy();
    expect(getByLabelText("Show Level 1 · Fashion")).toBeTruthy();
    expect(getByLabelText("Show Level 2 · Food & fun")).toBeTruthy();
    expect(getByLabelText("Show Terrace")).toBeTruthy();

    expect(getByText("Ground")).toBeTruthy();
    expect(getByLabelText("Static floor plan preview for Ground")).toBeTruthy();
    expect(getByLabelText("Main entrance, Entrance")).toBeTruthy();
    expect(getByText("Tap a pin to see what's there.")).toBeTruthy();
    expect(
      getByText("Static preview — no live positioning, routing or turn-by-turn navigation."),
    ).toBeTruthy();
    expect(queryByText("Map data unavailable")).toBeNull();
  });

  it("shows the tapped POI card and the unpublished-floor state", () => {
    const navigation = createNavigation();
    const { getByText, getByLabelText, queryByText } = renderScreen(navigation);

    fireEvent.press(getByLabelText("Main entrance, Entrance"));
    expect(getByText("Main entrance")).toBeTruthy();
    expect(getByText("Entrance · Ground")).toBeTruthy();
    expect(queryByText("Tap a pin to see what's there.")).toBeNull();

    fireEvent.press(getByLabelText("Show Terrace"));
    expect(getByText("Map data unavailable")).toBeTruthy();
    expect(
      getByText(
        "A floor plan for Terrace hasn't been published yet. Try another floor or check with guest services.",
      ),
    ).toBeTruthy();
    expect(queryByText("Static floor plan preview for Terrace")).toBeNull();
    expect(queryByText("Main entrance, Entrance")).toBeNull();
  });

  it("shows the unavailable state when indoor navigation is DISABLED", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("Indoor maps unavailable")).toBeTruthy());
    expect(getByText("This mall doesn't offer indoor maps in the app right now.")).toBeTruthy();
    expect(queryByText("Choose a floor")).toBeNull();
    expect(queryByText("Limited")).toBeNull();
  });

  it("wires the back button", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation);

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
