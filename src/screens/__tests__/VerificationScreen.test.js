/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { UserProvider } from "../../utils";
import VerificationScreen from "../VerificationScreen";

jest.mock("../../services", () => ({
  StorageService: {
    setUser: jest.fn(),
    getUser: jest.fn(() => Promise.resolve(null)),
    removeUser: jest.fn(),
  },
}));

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = async (navigation, route) => {
  const utils = render(
    <UserProvider>
      <VerificationScreen navigation={navigation} route={route} />
    </UserProvider>,
  );
  // Flush the UserProvider's storage hydration inside act so its state
  // update cannot escape the test's act scope.
  await act(async () => {});
  return utils;
};

describe("VerificationScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the register-flow form with the destination and on-screen demo code", async () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText, queryByText } = await renderScreen(navigation, {
      params: { flow: "register", destination: "+923001234567", username: "alice" },
    });

    expect(getByRole("header", { name: "Enter the verification code" })).toBeTruthy();
    expect(getByText("Enter the 6-digit code sent to +923001234567")).toBeTruthy();
    expect(getByText("Preview build — no SMS is sent. Your code is 123456.")).toBeTruthy();
    expect(getByLabelText("6-digit code")).toBeTruthy();
    expect(getByRole("button", { name: "Verify" })).toBeTruthy();
    expect(getByText("Resend code")).toBeTruthy();
    expect(
      queryByText("This sign-in was flagged for extra review, so a verification step is required."),
    ).toBeNull();
  });

  it("rejects a short or wrong code with the mock messages", async () => {
    const navigation = createNavigation();
    const { getByLabelText, getByRole, findByText } = await renderScreen(navigation, {
      params: { flow: "register", destination: "+923001234567", username: "alice" },
    });

    fireEvent.changeText(getByLabelText("6-digit code"), "123");
    fireEvent.press(getByRole("button", { name: "Verify" }));
    expect(await findByText("Enter the 6-digit code")).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();

    fireEvent.changeText(getByLabelText("6-digit code"), "000000");
    fireEvent.press(getByRole("button", { name: "Verify" }));
    expect(await findByText("That code is not valid")).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it("verifies the demo code, persists the mock session and enters the app", async () => {
    const navigation = createNavigation();
    const { getByLabelText, getByRole } = await renderScreen(navigation, {
      params: { flow: "register", destination: "+923001234567", username: "alice" },
    });

    fireEvent.changeText(getByLabelText("6-digit code"), "123456");
    fireEvent.press(getByRole("button", { name: "Verify" }));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("Main"));
    expect(StorageService.setUser).toHaveBeenCalledWith({
      username: "alice",
      phone: "+923001234567",
      mockSession: true,
    });
  });

  it("shows the login review note for the login flow and skips the session write", async () => {
    const navigation = createNavigation();
    const { getByText, getByLabelText, getByRole } = await renderScreen(navigation, {
      params: { flow: "login", destination: "suspicious-user" },
    });

    expect(
      getByText("This sign-in was flagged for extra review, so a verification step is required."),
    ).toBeTruthy();

    fireEvent.changeText(getByLabelText("6-digit code"), "123456");
    fireEvent.press(getByRole("button", { name: "Verify" }));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("Main"));
    expect(StorageService.setUser).not.toHaveBeenCalled();
  });

  it("resends the mock code and returns the resend affordance", async () => {
    const navigation = createNavigation();
    const { getByText } = await renderScreen(navigation, {
      params: { flow: "register", destination: "+923001234567", username: "alice" },
    });

    fireEvent.press(getByText("Resend code"));
    expect(getByText("Loading…")).toBeTruthy();
    await waitFor(() => expect(getByText("Resend code")).toBeTruthy());
  });
});
