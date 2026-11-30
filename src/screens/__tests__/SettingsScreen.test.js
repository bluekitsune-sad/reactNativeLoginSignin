/* eslint-env jest */
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import SettingsScreen from "../profile/SettingsScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) => render(<SettingsScreen navigation={navigation} />);

describe("SettingsScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the settings header, both sections and all five preference rows", () => {
    const navigation = createNavigation();
    const { getAllByRole, getByRole, getByText, getByLabelText } = renderScreen(navigation);

    expect(getByRole("header", { name: "Settings" })).toBeTruthy();
    expect(getByRole("header", { name: "Notifications" })).toBeTruthy();
    expect(getByRole("header", { name: "Marketing" })).toBeTruthy();

    expect(getByText("Order and payment updates")).toBeTruthy();
    expect(getByText("Loyalty activity")).toBeTruthy();
    expect(getByText("Event reminders")).toBeTruthy();
    expect(getByText("Merchant alerts")).toBeTruthy();
    expect(getByText("Marketing offers")).toBeTruthy();

    expect(getByLabelText("Order and payment updates").props.value).toBe(true);
    expect(getByLabelText("Loyalty activity").props.value).toBe(true);
    expect(getByLabelText("Event reminders").props.value).toBe(true);
    expect(getByLabelText("Merchant alerts").props.value).toBe(false);
    expect(getByLabelText("Marketing offers").props.value).toBe(false);

    expect(getByText(/These preferences are stored on this device for now/)).toBeTruthy();
    expect(getAllByRole("button")).toHaveLength(1); // back only
  });

  it("flips a row's switch when toggled", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation);

    fireEvent(getByLabelText("Merchant alerts"), "valueChange", true);
    expect(getByLabelText("Merchant alerts").props.value).toBe(true);

    fireEvent(getByLabelText("Order and payment updates"), "valueChange", false);
    expect(getByLabelText("Order and payment updates").props.value).toBe(false);

    fireEvent(getByLabelText("Marketing offers"), "valueChange", true);
    expect(getByLabelText("Marketing offers").props.value).toBe(true);
  });

  it("keeps rows independent when one is toggled", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation);

    fireEvent(getByLabelText("Event reminders"), "valueChange", false);
    expect(getByLabelText("Event reminders").props.value).toBe(false);
    expect(getByLabelText("Order and payment updates").props.value).toBe(true);
    expect(getByLabelText("Loyalty activity").props.value).toBe(true);
  });

  it("wires the back button", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation);

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
