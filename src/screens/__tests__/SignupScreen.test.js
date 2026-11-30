/* eslint-env jest */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { AuthenticationService } from "../../services";
import SignupScreen from "../SignupScreen";

jest.mock("../../services", () => ({
  AuthenticationService: { register: jest.fn() },
}));

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) => render(<SignupScreen navigation={navigation} />);

const fillForm = ({ getByLabelText }, { username, email, password, confirmPassword }) => {
  fireEvent.changeText(getByLabelText("Username"), username);
  fireEvent.changeText(getByLabelText("Email"), email);
  fireEvent.changeText(getByLabelText("Password"), password);
  fireEvent.changeText(getByLabelText("Confirm password"), confirmPassword);
};

describe("SignupScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the sign-up form with all four fields", () => {
    const navigation = createNavigation();
    const { getAllByText, getByLabelText, getByRole, getByText } = renderScreen(navigation);

    expect(getAllByText("Sign Up")).toHaveLength(2); // header + button
    expect(getByText("Create account")).toBeTruthy();
    expect(getByLabelText("Username")).toBeTruthy();
    expect(getByLabelText("Email")).toBeTruthy();
    expect(getByLabelText("Password")).toBeTruthy();
    expect(getByLabelText("Confirm password")).toBeTruthy();
    expect(getByRole("button", { name: "Sign Up" })).toBeTruthy();
  });

  it("validates required fields, email format and password match before calling the service", () => {
    const navigation = createNavigation();
    const view = renderScreen(navigation);
    const { getByRole, getByText } = view;

    fireEvent.press(getByRole("button", { name: "Sign Up" }));
    expect(getByText("Please fill up all fields")).toBeTruthy();
    expect(AuthenticationService.register).not.toHaveBeenCalled();

    fillForm(view, {
      username: "alice",
      email: "not-an-email",
      password: "secret",
      confirmPassword: "secret",
    });
    fireEvent.press(getByRole("button", { name: "Sign Up" }));
    expect(getByText("Please enter a valid email address")).toBeTruthy();
    expect(AuthenticationService.register).not.toHaveBeenCalled();

    fillForm(view, {
      username: "alice",
      email: "alice@example.com",
      password: "secret",
      confirmPassword: "different",
    });
    fireEvent.press(getByRole("button", { name: "Sign Up" }));
    expect(getByText("Passwords do not match")).toBeTruthy();
    expect(AuthenticationService.register).not.toHaveBeenCalled();
  });

  it("submits the registration and hands off to the phone step (issue #9 flow)", async () => {
    const navigation = createNavigation();
    AuthenticationService.register.mockResolvedValue({ status: true, message: "ok" });
    const view = renderScreen(navigation);
    const { getByRole } = view;

    fillForm(view, {
      username: "alice",
      email: "alice@example.com",
      password: "secret",
      confirmPassword: "secret",
    });
    fireEvent.press(getByRole("button", { name: "Sign Up" }));

    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith("RegisterPhone", {
        flow: "register",
        username: "alice",
      }),
    );
    expect(AuthenticationService.register).toHaveBeenCalledWith({
      username: "alice",
      email: "alice@example.com",
      password: "secret",
    });
  });

  it("shows the service error when registration fails", async () => {
    const navigation = createNavigation();
    AuthenticationService.register.mockResolvedValue({
      status: false,
      message: "Username already taken",
    });
    const view = renderScreen(navigation);
    const { getByRole, findByText, getByLabelText } = view;

    fillForm(view, {
      username: "alice",
      email: "alice@example.com",
      password: "secret",
      confirmPassword: "secret",
    });
    fireEvent.press(getByRole("button", { name: "Sign Up" }));

    expect(await findByText("Username already taken")).toBeTruthy();
    expect(navigation.navigate).not.toHaveBeenCalledWith("RegisterPhone", expect.anything());
    expect(getByLabelText("Username")).toBeTruthy();
  });

  it("toggles password visibility and wires back + sign-in links", () => {
    const navigation = createNavigation();
    const { getAllByLabelText, getByLabelText, getByText } = renderScreen(navigation);

    expect(getAllByLabelText("Show password")).toHaveLength(2);
    fireEvent.press(getAllByLabelText("Show password")[0]);
    expect(getAllByLabelText("Hide password")).toHaveLength(2);

    fireEvent.press(getByText("Sign In"));
    expect(navigation.navigate).toHaveBeenCalledWith("Signin");

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
