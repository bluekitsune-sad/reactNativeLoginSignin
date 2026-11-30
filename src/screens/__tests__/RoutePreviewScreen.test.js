/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import RoutePreviewScreen from "../map/RoutePreviewScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, params) =>
  render(
    <MallProvider>
      <RoutePreviewScreen navigation={navigation} route={{ params }} />
    </MallProvider>,
  );

describe("RoutePreviewScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders a cross-floor static route with summary, numbered steps and the preview note", () => {
    const navigation = createNavigation();
    const { getByText, getByRole, getByLabelText } = renderScreen(navigation, {
      destinationId: "lz-2-foodcourt",
      startId: "lz-g-entrance",
    });

    expect(getByText("Route preview")).toBeTruthy();
    expect(getByText("From")).toBeTruthy();
    expect(getByText("Main entrance · Ground")).toBeTruthy();
    expect(getByText("To")).toBeTruthy();
    expect(getByText("Food court · Level 2 · Food & fun")).toBeTruthy();

    expect(getByRole("header", { name: "Directions" })).toBeTruthy();
    expect(getByText("Start at Main entrance (Ground).")).toBeTruthy();
    expect(getByText("Take the escalators from Ground up to Level 2.")).toBeTruthy();
    expect(getByText("Follow signs for Food court.")).toBeTruthy();
    expect(getByText("Arrive at Food court, Level 2 · Food & fun.")).toBeTruthy();

    expect(
      getByText(
        "Preview build — these steps are illustrative. Live positioning and turn-by-turn indoor navigation need mall map integration and aren't enabled yet.",
      ),
    ).toBeTruthy();

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it("renders the same-floor step variant without an escalator hop", () => {
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, {
      destinationId: "lz-g-restrooms",
      startId: "lz-g-desk",
    });

    expect(getByText("Guest services · Ground")).toBeTruthy();
    expect(getByText("Restrooms · Ground")).toBeTruthy();
    expect(getByText("Start at Guest services (Ground).")).toBeTruthy();
    expect(getByText("Follow signs for Amenity on Ground.")).toBeTruthy();
    expect(getByText("Arrive at Restrooms, Ground.")).toBeTruthy();
    expect(queryByText(/Take the escalators/)).toBeNull();
  });

  it("shows the unavailable state when the route cannot be built", () => {
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, {
      destinationId: "no-such-poi",
      startId: "lz-g-entrance",
    });

    expect(getByText("Route unavailable")).toBeTruthy();
    expect(
      getByText("We couldn't build that route. Pick your start point and destination again."),
    ).toBeTruthy();
    expect(queryByText("Directions")).toBeNull();
    expect(queryByText("From")).toBeNull();
  });

  it("shows the capability-gated message when indoor navigation is DISABLED", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation, {
      destinationId: "lz-2-foodcourt",
      startId: "lz-g-entrance",
    });

    await waitFor(() =>
      expect(getByText("Indoor navigation isn't available at this mall.")).toBeTruthy(),
    );
    expect(getByText("Route unavailable")).toBeTruthy();
    expect(queryByText("Directions")).toBeNull();
    expect(queryByText("Main entrance · Ground")).toBeNull();
  });
});
