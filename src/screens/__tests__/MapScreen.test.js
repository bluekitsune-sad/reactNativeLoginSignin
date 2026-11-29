/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import MapScreen from "../map/MapScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) =>
  render(
    <MallProvider>
      <MapScreen navigation={navigation} />
    </MallProvider>,
  );

describe("MapScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("offers the floor-map and destination entries when indoor navigation is visible (DEGRADED counts)", () => {
    const navigation = createNavigation();
    const { getByText, getByLabelText } = renderScreen(navigation);

    expect(getByText("Map")).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByText(/Preview build/)).toBeTruthy();
    expect(getByLabelText("Floor map")).toBeTruthy();

    fireEvent.press(getByText("Floor map"));
    expect(navigation.navigate).toHaveBeenCalledWith("FloorMap");

    fireEvent.press(getByText("Find a destination"));
    expect(navigation.navigate).toHaveBeenCalledWith("DestinationSearch");
  });

  it("shows the unavailable state when indoor navigation is DISABLED", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("Maps unavailable")).toBeTruthy());

    expect(getByText("Indoor maps aren't offered at Harbour Walk Plaza yet.")).toBeTruthy();
    expect(queryByText("Floor map")).toBeNull();
    expect(queryByText("Find a destination")).toBeNull();
    expect(queryByText(/Preview build/)).toBeNull();
  });
});
