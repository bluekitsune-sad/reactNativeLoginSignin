/* eslint-env jest */
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import ExploreScreen from "../explore/ExploreScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) =>
  render(
    <MallProvider>
      <ExploreScreen navigation={navigation} />
    </MallProvider>,
  );

describe("ExploreScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the mall-scoped header and search entry point", () => {
    const navigation = createNavigation();
    const { getByText, getByLabelText } = renderScreen(navigation);

    expect(getByText("Explore")).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByText("Browse by type")).toBeTruthy();
    expect(getByText("Categories")).toBeTruthy();

    fireEvent.press(getByLabelText("Search this mall"));
    expect(navigation.navigate).toHaveBeenCalledWith("Search");
  });

  it("routes each directory row to its screen or placeholder", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation);

    fireEvent.press(getByText("Restaurants"));
    expect(navigation.navigate).toHaveBeenCalledWith("RestaurantList");

    fireEvent.press(getByText("Outlets"));
    expect(navigation.navigate).toHaveBeenCalledWith("OutletList");

    fireEvent.press(getByText("Food court"));
    expect(navigation.navigate).toHaveBeenCalledWith("FoodCourt");

    fireEvent.press(getByText("Events"));
    expect(navigation.navigate).toHaveBeenCalledWith("Events");

    fireEvent.press(getByText("Offers"));
    expect(navigation.navigate).toHaveBeenCalledWith("ProfilePlaceholder", {
      title: "Offers",
      message: "All active offers and coupons will appear here.",
    });
  });

  it("routes category tiles to the category placeholder", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation);

    fireEvent.press(getByText("Dining"));
    expect(navigation.navigate).toHaveBeenCalledWith("ProfilePlaceholder", {
      title: "Dining",
      message: "Merchants in this category will appear here.",
    });
  });
});
