/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import CountryPickerScreen from "../CountryPickerScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) => render(<CountryPickerScreen navigation={navigation} />);

describe("CountryPickerScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the searchable country list", () => {
    const navigation = createNavigation();
    const { getByRole, getByLabelText, getByText } = renderScreen(navigation);

    expect(getByRole("header", { name: "Country" })).toBeTruthy();
    expect(getByLabelText("Search countries")).toBeTruthy();
    expect(getByText("Afghanistan")).toBeTruthy();
    expect(getByText("+93")).toBeTruthy();
  });

  it("filters to a match and merges the selection back into RegisterPhone", () => {
    const navigation = createNavigation();
    const { getByLabelText, getByText, queryByText } = renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Search countries"), "pakistan");
    expect(getByText("Pakistan")).toBeTruthy();
    expect(queryByText("Afghanistan")).toBeNull();

    fireEvent.press(getByLabelText("Pakistan +92"));
    expect(navigation.navigate).toHaveBeenCalledWith({
      name: "RegisterPhone",
      params: { country: expect.objectContaining({ code: "PK", dial_code: "+92" }) },
      merge: true,
    });
  });

  it("shows the empty state when nothing matches the search", () => {
    const navigation = createNavigation();
    const { getByLabelText, getByText } = renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Search countries"), "zzzznotacountry");
    expect(getByText("No countries match your search")).toBeTruthy();

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
