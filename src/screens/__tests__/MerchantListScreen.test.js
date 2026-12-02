/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";
import { FlatList } from "react-native";

import { fetchMerchantListPage } from "../../mock";
import { StorageService } from "../../services";
import { MallProvider } from "../../utils";
import MerchantListScreen from "../explore/MerchantListScreen";

jest.mock("../../mock", () => {
  const actual = jest.requireActual("../../mock");
  return { ...actual, fetchMerchantListPage: jest.fn() };
});

const createNavigation = () => ({
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
});

const merchant = (id, overrides = {}) => ({
  id,
  name: `Merchant ${id}`,
  category: "Restaurants",
  cuisine: "Pakistani",
  floor: "Level 2 · Food court",
  priceBand: "mid",
  openNow: true,
  capability: "restaurant_discovery",
  ...overrides,
});

const okPage = (items, { page = 1, hasMore = false, total = items.length } = {}) => ({
  status: true,
  message: "ok",
  data: { items, page, pageSize: 4, hasMore, total },
});

const renderScreen = (navigation, params) =>
  render(
    <MallProvider>
      <MerchantListScreen navigation={navigation} route={{ params }} />
    </MallProvider>,
  );

const endReached = async () => {
  const list = screen.UNSAFE_getByType(FlatList);
  await act(async () => {
    list.props.onEndReached();
  });
};

describe("MerchantListScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    // mockReset (unlike clearAllMocks) also drops any once-queue values a
    // previous test left unconsumed when it failed mid-flight.
    fetchMerchantListPage.mockReset().mockResolvedValue(okPage([]));
  });

  it("loads the first page into rows with open/closed chips and an end-of-list footer", async () => {
    fetchMerchantListPage.mockResolvedValueOnce(
      okPage([
        merchant("m-1", { name: "Spice Route Kitchen" }),
        merchant("m-2", {
          name: "Noodle Bar Express",
          cuisine: null,
          openNow: false,
          floor: "Level 1 · Main wing",
        }),
      ]),
    );
    const navigation = createNavigation();
    const { getByRole, getByText } = renderScreen(navigation);

    expect(getByText("Loading restaurants…")).toBeTruthy();

    await waitFor(() => expect(getByText("Spice Route Kitchen")).toBeTruthy());
    expect(getByRole("header", { name: "Restaurants" })).toBeTruthy();
    expect(getByText("LuckyOne Mall")).toBeTruthy();
    expect(getByText("Restaurants · Pakistani · Level 2 · Food court")).toBeTruthy();
    expect(getByText("Restaurants · Level 1 · Main wing")).toBeTruthy();
    expect(getByText("Open")).toBeTruthy();
    expect(getByText("Closed")).toBeTruthy();
    expect(getByText("That's all 2 places at LuckyOne Mall")).toBeTruthy();
  });

  it("opens the merchant detail from a row and wires the back button", async () => {
    fetchMerchantListPage.mockResolvedValueOnce(
      okPage([merchant("m-1", { name: "Spice Route Kitchen" })]),
    );
    const navigation = createNavigation();
    const { getByLabelText, getByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("Spice Route Kitchen")).toBeTruthy());

    fireEvent.press(getByText("Spice Route Kitchen"));
    expect(navigation.navigate).toHaveBeenCalledWith("MerchantDetail", { merchantId: "m-1" });

    fireEvent.press(getByLabelText("Go back"));
    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });

  it("shows the load error and recovers through the retry button", async () => {
    fetchMerchantListPage.mockResolvedValueOnce({ status: false, message: "Network hiccup" });
    const navigation = createNavigation();
    const { getByRole, getByText, queryByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("Couldn't load restaurants")).toBeTruthy());
    expect(getByText("Network hiccup")).toBeTruthy();
    expect(queryByText("Spice Route Kitchen")).toBeNull();

    fetchMerchantListPage.mockResolvedValueOnce(
      okPage([merchant("m-1", { name: "Spice Route Kitchen" })]),
    );
    fireEvent.press(getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(getByText("Spice Route Kitchen")).toBeTruthy());
    expect(fetchMerchantListPage).toHaveBeenCalledTimes(2);
    expect(fetchMerchantListPage).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }));
  });

  it("shows the empty-list state when the mall has no rows", async () => {
    fetchMerchantListPage.mockResolvedValueOnce(okPage([]));
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("No restaurants listed")).toBeTruthy());
    expect(getByText("No restaurants are listed at LuckyOne Mall yet.")).toBeTruthy();
  });

  it("shows the capability-unavailable state at Harbour Walk for restaurants", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    const navigation = createNavigation();
    const { getByText, queryByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("Restaurants unavailable")).toBeTruthy());
    expect(getByText("Restaurant listings aren't available at Harbour Walk Plaza.")).toBeTruthy();
    expect(queryByText("No restaurants listed")).toBeNull();
    expect(queryByText("That's all")).toBeNull();
  });

  it("fetches the next page on end-reached and appends the rows", async () => {
    fetchMerchantListPage
      .mockResolvedValueOnce(
        okPage([merchant("m-1", { name: "Alpha" })], {
          hasMore: true,
          total: 3,
        }),
      )
      .mockResolvedValueOnce(
        okPage([merchant("m-2", { name: "Beta" }), merchant("m-3", { name: "Gamma" })], {
          page: 2,
          total: 3,
        }),
      );
    const navigation = createNavigation();
    const { getByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("Alpha")).toBeTruthy());

    await endReached();

    await waitFor(() => expect(getByText("Beta")).toBeTruthy());
    expect(getByText("Gamma")).toBeTruthy();
    expect(fetchMerchantListPage).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    await waitFor(() => expect(getByText("That's all 3 places at LuckyOne Mall")).toBeTruthy());
  });

  it("shows the inline load-more error and recovers on retry", async () => {
    fetchMerchantListPage
      .mockResolvedValueOnce(
        okPage([merchant("m-1", { name: "Alpha" })], {
          hasMore: true,
          total: 2,
        }),
      )
      .mockResolvedValueOnce({ status: false, message: "Paging failed" });
    const navigation = createNavigation();
    const { getByLabelText, getByText } = renderScreen(navigation);

    await waitFor(() => expect(getByText("Alpha")).toBeTruthy());

    await endReached();

    await waitFor(() => expect(getByText("Paging failed")).toBeTruthy());
    const retry = getByLabelText("Retry loading more results");

    fetchMerchantListPage.mockResolvedValueOnce(
      okPage([merchant("m-2", { name: "Beta" })], { page: 2, total: 2 }),
    );
    fireEvent.press(retry);
    await waitFor(() => expect(getByText("Beta")).toBeTruthy());
    expect(fetchMerchantListPage).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    expect(getByText("That's all 2 places at LuckyOne Mall")).toBeTruthy();
  });

  it("renders the outlets list for the OutletList route", async () => {
    fetchMerchantListPage.mockResolvedValueOnce(
      okPage([
        merchant("h-1", {
          name: "Harbour Boutique",
          category: "Fashion",
          cuisine: null,
          capability: "retail_discovery",
        }),
      ]),
    );
    const navigation = createNavigation();
    const { getByRole, getByText } = renderScreen(navigation, { kind: "outlets" });

    await waitFor(() => expect(getByText("Harbour Boutique")).toBeTruthy());
    expect(getByRole("header", { name: "Outlets" })).toBeTruthy();
    expect(getByText("Fashion · Level 2 · Food court")).toBeTruthy();
    expect(fetchMerchantListPage).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "outlets" }),
    );
  });
});
