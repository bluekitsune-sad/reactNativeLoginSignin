/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { render, waitFor } from "@testing-library/react-native";
import React from "react";

import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import RewardsScreen from "../rewards/RewardsScreen";

const renderScreen = () =>
  render(
    <MallProvider>
      <RewardsScreen />
    </MallProvider>,
  );

describe("RewardsScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it("renders the balance card, disclosure and ledger rows for a loyalty-enabled mall", () => {
    const { getByText, getByLabelText } = renderScreen();

    expect(getByText("Rewards")).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByText("Points balance")).toBeTruthy();
    expect(getByLabelText("1250 points")).toBeTruthy();
    expect(getByText("120 points pending")).toBeTruthy();
    expect(getByText("200 points expire by 30 Apr")).toBeTruthy();
    expect(getByText(/Mock preview/)).toBeTruthy();

    expect(getByText("Activity")).toBeTruthy();
    expect(getByText("Earned at Spice Route Kitchen")).toBeTruthy();
    expect(getByText("Redeemed at Demo Fashion")).toBeTruthy();
    expect(getByText("Reversal for cancelled order #0981")).toBeTruthy();
    expect(getByText("Pending")).toBeTruthy();
  });

  it("shows the unavailable state when loyalty is DISABLED", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const { getByText, queryByText } = renderScreen();

    await waitFor(() => expect(getByText("Rewards unavailable")).toBeTruthy());

    expect(getByText("Loyalty rewards aren't offered at Harbour Walk Plaza yet.")).toBeTruthy();
    expect(queryByText("Points balance")).toBeNull();
    expect(queryByText("Activity")).toBeNull();
  });
});
