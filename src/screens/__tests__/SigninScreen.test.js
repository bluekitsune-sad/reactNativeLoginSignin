/* eslint-env jest */
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { AuthenticationService, StorageService } from "../../services";
import { UserProvider } from "../../utils";
import SigninScreen from "../SigninScreen";

jest.mock("../../services", () => ({
  AuthenticationService: { login: jest.fn() },
  StorageService: {
    setUser: jest.fn(),
    getUser: jest.fn(() => Promise.resolve(null)),
    removeUser: jest.fn(),
    setRememberedUsername: jest.fn(),
    getRememberedUsername: jest.fn(() => Promise.resolve(null)),
    removeRememberedUsername: jest.fn(),
  },
}));

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = async (navigation) => {
  const utils = render(
    <UserProvider>
      <SigninScreen navigation={navigation} />
    </UserProvider>,
  );
  // Flush the UserProvider's storage hydration inside act so its state
  // update cannot escape the test's act scope.
  await act(async () => {});
  return utils;
};

describe("SigninScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the sign-in form without social sign-in buttons", async () => {
    const navigation = createNavigation();
    const { getAllByText, getByLabelText, queryByText } = await renderScreen(navigation);

    expect(getAllByText("Sign In")).toHaveLength(2); // header + button
    expect(getByLabelText("Username")).toBeTruthy();
    expect(getByLabelText("Password")).toBeTruthy();
    expect(queryByText("OR")).toBeNull();
    expect(queryByText("Connect with Facebook")).toBeNull();
    expect(queryByText("Connect with Google")).toBeNull();
  });

  it("shows the service error message when login fails", async () => {
    const navigation = createNavigation();
    AuthenticationService.login.mockResolvedValue({
      status: false,
      message: "Please fill up all fields",
    });
    const { findByText, getByLabelText, getByRole } = await renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Username"), "alice");
    fireEvent.changeText(getByLabelText("Password"), "wrong");
    fireEvent.press(getByRole("button", { name: "Sign In" }));

    expect(await findByText("Please fill up all fields")).toBeTruthy();
    expect(AuthenticationService.login).toHaveBeenCalledWith({
      username: "alice",
      password: "wrong",
    });
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it("submits the credentials and replaces into Main on success", async () => {
    const navigation = createNavigation();
    AuthenticationService.login.mockResolvedValue({
      status: true,
      message: "ok",
      data: { username: "alice" },
    });
    const { getByLabelText, getByRole } = await renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Username"), "alice");
    fireEvent.changeText(getByLabelText("Password"), "secret");
    fireEvent.press(getByRole("button", { name: "Sign In" }));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("Main"));
    expect(AuthenticationService.login).toHaveBeenCalledWith({
      username: "alice",
      password: "secret",
    });
  });

  it("routes suspicious usernames through the Verification step (issue #9 flow)", async () => {
    const navigation = createNavigation();
    AuthenticationService.login.mockResolvedValue({
      status: true,
      message: "ok",
      data: { username: "suspicious-user" },
    });
    const { getByLabelText, getByRole } = await renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Username"), "suspicious-user");
    fireEvent.changeText(getByLabelText("Password"), "secret");
    fireEvent.press(getByRole("button", { name: "Sign In" }));

    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("Verification", {
        flow: "login",
        destination: "suspicious-user",
      }),
    );
    expect(navigation.replace).not.toHaveBeenCalledWith("Main");
  });

  it("navigates to the forgot-password and signup screens", async () => {
    const navigation = createNavigation();
    const { getByText } = await renderScreen(navigation);

    fireEvent.press(getByText("Forgot Password"));
    expect(navigation.navigate).toHaveBeenCalledWith("ForgotPassword");

    fireEvent.press(getByText("Sign Up"));
    expect(navigation.navigate).toHaveBeenCalledWith("Signup");
  });

  it("toggles the password visibility affordance", async () => {
    const navigation = createNavigation();
    const { getByLabelText } = await renderScreen(navigation);

    expect(getByLabelText("Show password")).toBeTruthy();
    fireEvent.press(getByLabelText("Show password"));
    expect(getByLabelText("Hide password")).toBeTruthy();
  });

  it("exposes Remember me as a labelled switch that toggles its checked state", async () => {
    const navigation = createNavigation();
    const { getByRole } = await renderScreen(navigation);

    const toggle = getByRole("switch", { name: "Remember me" });
    expect(toggle.props.accessibilityState).toEqual({ checked: false });
    fireEvent.press(toggle);
    expect(getByRole("switch", { name: "Remember me" }).props.accessibilityState).toEqual({
      checked: true,
    });
  });

  it("prefills the username and checks the switch when one is remembered", async () => {
    const navigation = createNavigation();
    StorageService.getRememberedUsername.mockResolvedValueOnce("alice");
    const { findByLabelText, getByRole } = await renderScreen(navigation);

    expect((await findByLabelText("Username")).props.value).toBe("alice");
    expect(getByRole("switch", { name: "Remember me" }).props.accessibilityState.checked).toBe(
      true,
    );
  });

  it("stores the username (never the password) after success when Remember me is on", async () => {
    const navigation = createNavigation();
    AuthenticationService.login.mockResolvedValue({
      status: true,
      message: "ok",
      data: { username: "alice" },
    });
    const { getByLabelText, getByRole } = await renderScreen(navigation);

    fireEvent.press(getByRole("switch", { name: "Remember me" }));
    fireEvent.changeText(getByLabelText("Username"), "alice");
    fireEvent.changeText(getByLabelText("Password"), "secret");
    fireEvent.press(getByRole("button", { name: "Sign In" }));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("Main"));
    expect(StorageService.setRememberedUsername).toHaveBeenCalledWith("alice");
    expect(StorageService.removeRememberedUsername).not.toHaveBeenCalled();
  });

  it("clears any remembered username after success when Remember me is off", async () => {
    const navigation = createNavigation();
    AuthenticationService.login.mockResolvedValue({
      status: true,
      message: "ok",
      data: { username: "alice" },
    });
    const { getByLabelText, getByRole } = await renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Username"), "alice");
    fireEvent.changeText(getByLabelText("Password"), "secret");
    fireEvent.press(getByRole("button", { name: "Sign In" }));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("Main"));
    expect(StorageService.removeRememberedUsername).toHaveBeenCalled();
    expect(StorageService.setRememberedUsername).not.toHaveBeenCalled();
  });
});
