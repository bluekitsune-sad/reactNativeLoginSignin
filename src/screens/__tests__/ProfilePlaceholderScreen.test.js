/* eslint-env jest */
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import ProfilePlaceholderScreen from "../profile/ProfilePlaceholderScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, route = { params: {} }) =>
  render(<ProfilePlaceholderScreen navigation={navigation} route={route} />);

describe("ProfilePlaceholderScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the route-provided title in the header and the body", () => {
    const navigation = createNavigation();
    const { getAllByText, getByRole, getByText } = renderScreen(navigation, {
      params: { title: "Orders", message: "Order history and tracking" },
    });

    expect(getByRole("header", { name: "Orders" })).toBeTruthy();
    expect(getByText("Order history and tracking")).toBeTruthy();
    // The same title anchors the header and the EmptyState body.
    expect(getAllByText("Orders")).toHaveLength(2);
  });

  it("falls back to the coming-soon copy when params are missing", () => {
    const navigation = createNavigation();
    const { getByRole, getByText } = renderScreen(navigation, {});

    expect(getByRole("header", { name: "Coming soon" })).toBeTruthy();
    expect(getByText("This section is on the way.")).toBeTruthy();
  });

  it("keeps a provided title while defaulting only the message", () => {
    const navigation = createNavigation();
    const { getByRole, getByText } = renderScreen(navigation, {
      params: { title: "Help" },
    });

    expect(getByRole("header", { name: "Help" })).toBeTruthy();
    expect(getByText("This section is on the way.")).toBeTruthy();
  });

  it("wires the back button", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation, {
      params: { title: "Privacy" },
    });

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
