/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import MallSelectorScreen from "../mall/MallSelectorScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) =>
  render(
    <MallProvider>
      <MallSelectorScreen navigation={navigation} />
    </MallProvider>,
  );

describe("MallSelectorScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders both malls with addresses and their hours summaries", () => {
    const navigation = createNavigation();
    const { getByRole, getByText } = renderScreen(navigation);

    expect(getByRole("header", { name: "Choose a mall" })).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByText("Main Rashid Minhas Road, Karachi")).toBeTruthy();
    expect(getByText("Daily 10:00–23:00")).toBeTruthy(); // uniform hours
    expect(getByText("Harbour Walk Plaza")).toBeTruthy();
    expect(getByText("Khayaban-e-Shahbaz, DHA Phase 6, Karachi")).toBeTruthy();
    expect(getByText("See weekly hours")).toBeTruthy(); // mixed hours
  });

  it("marks the default mall (LuckyOne) as selected before any storage hydration", () => {
    const navigation = createNavigation();
    const { getByRole } = renderScreen(navigation);

    expect(getByRole("button", { name: /LuckyOne Mall/ }).props.accessibilityState).toEqual({
      selected: true,
    });
    expect(getByRole("button", { name: /Harbour Walk Plaza/ }).props.accessibilityState).toEqual({
      selected: false,
    });
  });

  it("hydrates the stored mall selection and highlights it", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByRole } = renderScreen(navigation);

    await waitFor(() =>
      expect(getByRole("button", { name: /Harbour Walk Plaza/ }).props.accessibilityState).toEqual({
        selected: true,
      }),
    );
    expect(getByRole("button", { name: /LuckyOne Mall/ }).props.accessibilityState).toEqual({
      selected: false,
    });
  });

  it("selects a mall and returns to the previous screen", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByRole } = renderScreen(navigation);
    await waitFor(() =>
      expect(getByRole("button", { name: /Harbour Walk Plaza/ }).props.accessibilityState).toEqual({
        selected: true,
      }),
    );

    fireEvent.press(getByRole("button", { name: /LuckyOne Mall/ }));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(getByRole("button", { name: /LuckyOne Mall/ }).props.accessibilityState).toEqual({
        selected: true,
      }),
    );
    expect(await StorageService.getSelectedMallSlug()).toBe("luckyone");
  });

  it("wires the back button without changing the selection", () => {
    const navigation = createNavigation();
    const { getByLabelText, getByRole } = renderScreen(navigation);

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
    expect(getByRole("button", { name: /LuckyOne Mall/ }).props.accessibilityState).toEqual({
      selected: true,
    });
  });
});
