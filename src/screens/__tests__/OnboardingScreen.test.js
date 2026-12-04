/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";

import OnboardingScreen from "../onboarding/OnboardingScreen";

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

describe("OnboardingScreen", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it("renders the first slide with Next and Skip actions", () => {
    const navigation = createNavigation();
    render(<OnboardingScreen navigation={navigation} />);

    expect(screen.getByText("Every mall in one app")).toBeTruthy();
    expect(
      screen.getByText(
        "Browse multiple malls, their stores, offers and events — all in one place.",
      ),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Skip" })).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it("advances through the three slides and finishes on Get started", async () => {
    const navigation = createNavigation();
    render(<OnboardingScreen navigation={navigation} />);

    fireEvent.press(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Discover deals and events")).toBeTruthy();

    fireEvent.press(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Find your way, earn rewards")).toBeTruthy();
    // Last slide: the primary action becomes Get started and Skip is gone.
    expect(screen.getByRole("button", { name: "Get started" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Skip" })).toBeNull();

    fireEvent.press(screen.getByRole("button", { name: "Get started" }));
    expect(navigation.replace).toHaveBeenCalledWith("Signin");
    await expect(AsyncStorage.getItem("onboardingSeen")).resolves.toBe("1");
  });

  it("Skip on an early slide marks the intro seen and goes to Signin", async () => {
    const navigation = createNavigation();
    render(<OnboardingScreen navigation={navigation} />);

    fireEvent.press(screen.getByRole("button", { name: "Skip" }));
    expect(navigation.replace).toHaveBeenCalledWith("Signin");
    expect(navigation.replace).toHaveBeenCalledTimes(1);
    await expect(AsyncStorage.getItem("onboardingSeen")).resolves.toBe("1");
  });

  it("announces slide progress with the slide title", () => {
    const navigation = createNavigation();
    render(<OnboardingScreen navigation={navigation} />);

    expect(screen.getByLabelText("Introduction 1 of 3: Every mall in one app")).toBeTruthy();
    fireEvent.press(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByLabelText("Introduction 2 of 3: Discover deals and events")).toBeTruthy();
  });
});
