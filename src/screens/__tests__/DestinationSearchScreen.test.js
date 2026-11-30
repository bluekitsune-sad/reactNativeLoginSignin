/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import DestinationSearchScreen from "../map/DestinationSearchScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) =>
  render(
    <MallProvider>
      <DestinationSearchScreen navigation={navigation} />
    </MallProvider>,
  );

describe("DestinationSearchScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("shows idle suggestions and fills the query when one is tapped", async () => {
    const navigation = createNavigation();
    const { getByText, getByDisplayValue, findByText } = renderScreen(navigation);

    expect(getByText("Popular places")).toBeTruthy();
    expect(getByText("Food court")).toBeTruthy();
    expect(getByText("Guest services")).toBeTruthy();
    expect(getByText("Restrooms")).toBeTruthy();
    expect(getByText("Cinema")).toBeTruthy();

    fireEvent.press(getByText("Cinema"));
    expect(getByDisplayValue("Cinema")).toBeTruthy();

    expect(await findByText("1 result")).toBeTruthy();
    expect(getByText("Landmark · Level 2 · Food & fun")).toBeTruthy();
  });

  it("searches published POIs and opens the destination detail from a result", async () => {
    const navigation = createNavigation();
    const { getByLabelText, findByText, getByText } = renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Where are you headed?"), "food");
    expect(await findByText("4 results")).toBeTruthy();
    expect(getByText("Food court · Level 2 · Food & fun")).toBeTruthy();
    expect(getByText("Transition · Level 2 · Food & fun")).toBeTruthy();

    fireEvent.press(getByText("Food court"));
    expect(navigation.navigate).toHaveBeenCalledWith("DestinationDetail", {
      destinationId: "lz-2-foodcourt",
    });

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it("shows the distinct empty-results state for a query with no published matches", async () => {
    const navigation = createNavigation();
    const { getByLabelText, findByText, getByText } = renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Where are you headed?"), "zzz");

    expect(await findByText("No results")).toBeTruthy();
    expect(getByText(/Nothing on the published maps matches .zzz./)).toBeTruthy();
    expect(getByText(/Static preview — routes are illustrative/)).toBeTruthy();
  });

  it("shows the recoverable error state for the !error query and retries", async () => {
    const navigation = createNavigation();
    const { getByLabelText, findByText, getByText, queryByText } = renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Where are you headed?"), "!error");

    expect(await findByText("Search failed")).toBeTruthy();
    expect(getByText("Search is temporarily unavailable. Try again.")).toBeTruthy();
    expect(queryByText("Popular places")).toBeNull();

    fireEvent.press(getByText("Retry"));
    expect(getByText("Search failed")).toBeTruthy();
    expect(getByText("Search is temporarily unavailable. Try again.")).toBeTruthy();
  });

  it("fails the search with the capability message when indoor navigation is DISABLED", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByText, getByLabelText, findByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("No destinations yet")).toBeTruthy());

    fireEvent.changeText(getByLabelText("Where are you headed?"), "food");

    expect(await findByText("Search failed")).toBeTruthy();
    expect(getByText("Indoor navigation isn't available at this mall.")).toBeTruthy();
  });
});
