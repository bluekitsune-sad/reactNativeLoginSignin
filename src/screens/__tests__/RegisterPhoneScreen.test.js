/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { MallProvider } from "../../utils";
import RegisterPhoneScreen from "../RegisterPhoneScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, route) =>
  render(
    <MallProvider>
      <RegisterPhoneScreen navigation={navigation} route={route} />
    </MallProvider>,
  );

describe("RegisterPhoneScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the phone form with the default Pakistan country row", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText } = renderScreen(navigation, {
      params: { flow: "register", username: "alice" },
    });

    expect(getByRole("header", { name: "Add your phone number" })).toBeTruthy();
    expect(getByText(/We send a verification code by SMS/)).toBeTruthy();
    expect(getByLabelText("Country: Pakistan")).toBeTruthy();
    expect(getByText("Pakistan")).toBeTruthy();
    expect(getByText("+92")).toBeTruthy();
    expect(getByLabelText("Phone number")).toBeTruthy();
    expect(getByRole("button", { name: "Continue" })).toBeTruthy();
    expect(getByText(/Preview build — mock data/)).toBeTruthy();
  });

  it("requires a phone number before sending the mock OTP", () => {
    const navigation = createNavigation();
    const { getByRole, getByText } = renderScreen(navigation, {
      params: { flow: "register", username: "alice" },
    });

    fireEvent.press(getByRole("button", { name: "Continue" }));
    expect(getByText("Enter your phone number")).toBeTruthy();
    expect(navigation.navigate).not.toHaveBeenCalledWith("Verification", expect.anything());
  });

  it("sends the mock OTP and hands off to Verification with the full destination", async () => {
    const navigation = createNavigation();
    const { getByLabelText, getByRole } = renderScreen(navigation, {
      params: { flow: "register", username: "alice" },
    });

    fireEvent.changeText(getByLabelText("Phone number"), "3001234567");
    fireEvent.press(getByRole("button", { name: "Continue" }));

    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith("Verification", {
        flow: "register",
        destination: "+923001234567",
        username: "alice",
      }),
    );
  });

  it("opens the country picker from the country row", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation, {
      params: { flow: "register", username: "alice" },
    });

    fireEvent.press(getByLabelText("Country: Pakistan"));
    expect(navigation.navigate).toHaveBeenCalledWith("CountryPicker");

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
