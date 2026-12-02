/* eslint-env jest */
import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import { getOfferById, getOfferValidity } from "../../mock";
import OfferDetailScreen from "../offer/OfferDetailScreen";

jest.mock("../../mock", () => {
  const actual = jest.requireActual("../../mock");
  return { ...actual, getOfferById: jest.fn(actual.getOfferById) };
});

const actualGetOfferById = jest.requireActual("../../mock").getOfferById;

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const renderScreen = (navigation, offerId) =>
  render(<OfferDetailScreen navigation={navigation} route={{ params: { offerId } }} />);

const singleLineOffer = (overrides) => ({
  id: "single-line-offer",
  merchantId: "lucky-m-1",
  merchantName: "Spice Route Kitchen",
  type: "PERCENTAGE",
  value: 10,
  label: "10% OFF",
  title: "Single line offer",
  description: "Fixture with empty eligibility.",
  validFrom: "2020-01-01T00:00:00Z",
  endsAt: "2099-12-31T23:59:59Z",
  eligibility: [],
  terms: ["Only one rule applies."],
  ...overrides,
});

describe("OfferDetailScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    getOfferById.mockImplementation(actualGetOfferById);
  });

  it("renders the full detail for a percentage offer", () => {
    const navigation = createNavigation();
    const { getByRole, getByText } = renderScreen(navigation, "lucky-discount-1");
    const offer = getOfferById("lucky-discount-1");

    expect(getByText("Offer details")).toBeTruthy();
    expect(getByRole("header", { name: "20% off" })).toBeTruthy();
    expect(getByText("20% off lunch combos")).toBeTruthy();
    expect(getByRole("button", { name: "Open Spice Route Kitchen" })).toBeTruthy();
    expect(
      getByText("Save on lunch combos at Spice Route Kitchen, weekdays from 12 to 4 PM."),
    ).toBeTruthy();
    expect(getByText("Active offer")).toBeTruthy();
    expect(getByText(getOfferValidity(offer))).toBeTruthy();

    expect(getByRole("header", { name: "Eligibility" })).toBeTruthy();
    expect(getByText("Dine-in and pickup orders")).toBeTruthy();
    expect(getByText("One use per customer per day")).toBeTruthy();
    expect(getByText("Lunch combo items only")).toBeTruthy();

    expect(getByRole("header", { name: "Terms" })).toBeTruthy();
    expect(getByText("View full terms")).toBeTruthy();
    expect(getByText("3 terms")).toBeTruthy();
    expect(
      getByText(
        "Offers are validated at checkout when ordering is enabled — this screen is display-only.",
      ),
    ).toBeTruthy();
  });

  it("renders the BOGO and fixed-amount headlines", () => {
    const navigation = createNavigation();
    const first = renderScreen(navigation, "lucky-discount-2");
    expect(first.getByRole("header", { name: "Buy 1 get 1" })).toBeTruthy();
    expect(first.getByText("Buy 1 get 1 on select footwear")).toBeTruthy();
    first.unmount();

    const second = renderScreen(navigation, "lucky-m-7-off-1");
    expect(second.getByRole("header", { name: "PKR 100 off" })).toBeTruthy();
    expect(second.getByText("PKR 100 off combo meals")).toBeTruthy();
  });

  it("hands the merchant row off to the merchant detail screen", () => {
    const navigation = createNavigation();
    const { getByRole } = renderScreen(navigation, "lucky-discount-1");

    fireEvent.press(getByRole("button", { name: "Open Spice Route Kitchen" }));
    expect(navigation.navigate).toHaveBeenCalledWith("MerchantDetail", {
      merchantId: "lucky-m-1",
    });
  });

  it("opens and closes the terms sheet", () => {
    const navigation = createNavigation();
    const { getByRole, getByText, queryByRole } = renderScreen(navigation, "lucky-discount-1");
    const offer = getOfferById("lucky-discount-1");

    expect(queryByRole("header", { name: "Offer terms" })).toBeNull();

    fireEvent.press(getByRole("button", { name: "View full terms" }));
    expect(getByRole("header", { name: "Offer terms" })).toBeTruthy();
    expect(getByText("Cannot be combined with other offers or promotions.")).toBeTruthy();
    expect(getByText(`Validity: ${getOfferValidity(offer)}`)).toBeTruthy();

    fireEvent.press(getByRole("button", { name: "Close" }));
    expect(queryByRole("header", { name: "Offer terms" })).toBeNull();
  });

  it("drops the eligibility section and counts a single term", () => {
    getOfferById.mockImplementation(() => singleLineOffer());
    const navigation = createNavigation();
    const { getByRole, getByText, queryByRole } = renderScreen(navigation, "single-line-offer");

    expect(queryByRole("header", { name: "Eligibility" })).toBeNull();
    expect(getByRole("header", { name: "Terms" })).toBeTruthy();
    expect(getByText("1 term")).toBeTruthy();

    fireEvent.press(getByRole("button", { name: "View full terms" }));
    expect(getByText("Only one rule applies.")).toBeTruthy();
  });

  it("shows the no-extra-terms copy in the sheet when an offer has no terms", () => {
    getOfferById.mockImplementation(() => singleLineOffer({ terms: [] }));
    const navigation = createNavigation();
    const { getByRole, getByText } = renderScreen(navigation, "single-line-offer");

    expect(getByText("0 terms")).toBeTruthy();
    fireEvent.press(getByRole("button", { name: "View full terms" }));
    expect(getByText("No extra terms for this offer.")).toBeTruthy();
  });

  it("shows the unavailable state for an unknown id", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation, "no-such-offer");

    expect(getByText("Offer no longer available")).toBeTruthy();
    expect(
      getByText(
        "This offer has expired or doesn't exist. Browse active offers on the home screen.",
      ),
    ).toBeTruthy();
  });

  it("shows the unavailable state for an expired offer", () => {
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation, "lucky-discount-expired");

    expect(getByText("Offer no longer available")).toBeTruthy();
  });

  it("wires the back button", () => {
    const navigation = createNavigation();
    const { getByLabelText } = renderScreen(navigation, "lucky-discount-1");

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
