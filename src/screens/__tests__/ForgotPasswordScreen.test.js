/* eslint-env jest */
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import { AuthenticationService } from "../../services";
import ForgotPasswordScreen from "../ForgotPasswordScreen";

jest.mock("../../services", () => ({
  AuthenticationService: { checkUserExist: jest.fn() },
}));

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation) => render(<ForgotPasswordScreen navigation={navigation} />);

describe("ForgotPasswordScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the reset form", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText } = renderScreen(navigation);

    expect(getByRole("header", { name: "Forgot Password" })).toBeTruthy();
    expect(getByText("Reset your password")).toBeTruthy();
    expect(getByLabelText("Email")).toBeTruthy();
    expect(getByRole("button", { name: "Send Instructions" })).toBeTruthy();
  });

  it("validates the email before calling the service", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, getByLabelText } = renderScreen(navigation);

    fireEvent.press(getByRole("button", { name: "Send Instructions" }));
    expect(getByText("Please enter your email address")).toBeTruthy();
    expect(AuthenticationService.checkUserExist).not.toHaveBeenCalled();

    fireEvent.changeText(getByLabelText("Email"), "not-an-email");
    fireEvent.press(getByRole("button", { name: "Send Instructions" }));
    expect(getByText("Please enter a valid email address")).toBeTruthy();
    expect(AuthenticationService.checkUserExist).not.toHaveBeenCalled();
  });

  it("shows the success info message when the lookup resolves", async () => {
    const navigation = createNavigation();
    AuthenticationService.checkUserExist.mockResolvedValue({ status: true, message: "ok" });
    const { getByRole, getByLabelText, findByText } = renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Email"), "alice@example.com");
    fireEvent.press(getByRole("button", { name: "Send Instructions" }));

    expect(
      await findByText(
        "If an account exists for this email, password reset instructions will be sent to it.",
      ),
    ).toBeTruthy();
    expect(AuthenticationService.checkUserExist).toHaveBeenCalledWith("email", "alice@example.com");
  });

  it("shows the service error when no account matches", async () => {
    const navigation = createNavigation();
    AuthenticationService.checkUserExist.mockResolvedValue({
      status: false,
      message: "No account found with this email",
    });
    const { getByRole, getByLabelText, findByText } = renderScreen(navigation);

    fireEvent.changeText(getByLabelText("Email"), "nobody@example.com");
    fireEvent.press(getByRole("button", { name: "Send Instructions" }));

    expect(await findByText("No account found with this email")).toBeTruthy();
    expect(navigation.navigate).not.toHaveBeenCalledWith("Signin");
  });

  it("wires back and the back-to-sign-in link", async () => {
    const navigation = createNavigation();
    const { getByText, getByLabelText } = renderScreen(navigation);

    fireEvent.press(getByText("Back to Sign In"));
    await waitFor(() => expect(navigation.navigate).toHaveBeenCalledWith("Signin"));

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
