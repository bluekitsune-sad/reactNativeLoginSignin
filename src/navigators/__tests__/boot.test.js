/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";

import Navigators from "..";

// Flush pending timer-driven updates (RN's Animated frames on jest timers)
// inside act so they cannot leak out of the test's act scope.
const flushTimers = () => act(async () => new Promise((resolve) => setTimeout(resolve, 0)));

describe("navigator boot (session restore + onboarding, issue #12)", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it("boots at Onboarding on first launch (no user, intro unseen)", async () => {
    render(<Navigators />);

    await waitFor(() => expect(screen.getByText("Every mall in one app")).toBeTruthy());
    expect(screen.queryByText("Sign In")).toBeNull();
    expect(screen.queryByText("Shopping at")).toBeNull();
    await flushTimers();
  });

  it("boots at Signin once the onboarding intro has been seen", async () => {
    await AsyncStorage.setItem("onboardingSeen", "1");

    render(<Navigators />);

    await waitFor(() => expect(screen.getAllByText("Sign In").length).toBeGreaterThan(0));
    expect(screen.queryByText("Every mall in one app")).toBeNull();
    expect(screen.queryByText("Shopping at")).toBeNull();
    await flushTimers();
  });

  it("boots into Main when a user is persisted (session wins over onboarding)", async () => {
    await AsyncStorage.setItem("user", JSON.stringify({ username: "alice" }));

    render(<Navigators />);

    await waitFor(() => expect(screen.getByText("Shopping at")).toBeTruthy());
    expect(screen.queryByText("Sign In")).toBeNull();
    expect(screen.queryByText("Every mall in one app")).toBeNull();
    await flushTimers();
  });
});
