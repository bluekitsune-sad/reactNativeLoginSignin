/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";

import StorageService from "../StorageService";

describe("StorageService user JSON round-trip", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it("round-trips a user object through JSON stringify/parse", async () => {
    const user = { username: "alice", email: "alice@example.com", mockSession: true };
    await StorageService.setUser(user);
    await expect(StorageService.getUser()).resolves.toEqual(user);
  });

  it("stores user as a JSON string under the shared 'user' key", async () => {
    await StorageService.setUser({ username: "alice" });
    await expect(AsyncStorage.getItem("user")).resolves.toBe(JSON.stringify({ username: "alice" }));
  });

  it("normalizes a missing user to null", async () => {
    await expect(StorageService.getUser()).resolves.toBeNull();
  });

  it("parses a stored JSON null as null (setUser(undefined))", async () => {
    await StorageService.setUser(undefined);
    await expect(StorageService.getUser()).resolves.toBeNull();
  });

  it("removeUser clears the stored key", async () => {
    await StorageService.setUser({ username: "alice" });
    await StorageService.removeUser();
    await expect(AsyncStorage.getItem("user")).resolves.toBeNull();
    await expect(StorageService.getUser()).resolves.toBeNull();
  });
});

describe("StorageService favorite-ids validation", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("round-trips an array of merchant ids", async () => {
    await StorageService.setFavoriteIds(["lucky-m-1", "harbour-m-3"]);
    await expect(StorageService.getFavoriteIds()).resolves.toEqual(["lucky-m-1", "harbour-m-3"]);
  });

  it("returns [] when nothing is stored", async () => {
    await expect(StorageService.getFavoriteIds()).resolves.toEqual([]);
  });

  it("drops non-string entries from a stored array", async () => {
    await AsyncStorage.setItem("favoriteMerchantIds", JSON.stringify(["lucky-m-1", 42, null, {}]));
    await expect(StorageService.getFavoriteIds()).resolves.toEqual(["lucky-m-1"]);
  });

  it("returns [] when the stored value is not an array", async () => {
    await AsyncStorage.setItem("favoriteMerchantIds", JSON.stringify({ bad: true }));
    await expect(StorageService.getFavoriteIds()).resolves.toEqual([]);
  });

  it("returns [] when the stored value is corrupt JSON", async () => {
    await AsyncStorage.setItem("favoriteMerchantIds", "{not-json");
    await expect(StorageService.getFavoriteIds()).resolves.toEqual([]);
  });

  it("setFavoriteIds(null) stores [] and reads back as []", async () => {
    await StorageService.setFavoriteIds(null);
    await expect(AsyncStorage.getItem("favoriteMerchantIds")).resolves.toBe("[]");
    await expect(StorageService.getFavoriteIds()).resolves.toEqual([]);
  });
});

describe("StorageService remembered username", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("round-trips a remembered username", async () => {
    await StorageService.setRememberedUsername("alice");
    await expect(StorageService.getRememberedUsername()).resolves.toBe("alice");
  });

  it("returns null when nothing is remembered", async () => {
    await expect(StorageService.getRememberedUsername()).resolves.toBeNull();
  });

  it("removeRememberedUsername clears the stored value", async () => {
    await StorageService.setRememberedUsername("alice");
    StorageService.removeRememberedUsername();
    await expect(StorageService.getRememberedUsername()).resolves.toBeNull();
  });
});

describe("StorageService mall slug", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("round-trips the selected mall slug as a plain string", async () => {
    await StorageService.setSelectedMallSlug("harbourwalk");
    await expect(AsyncStorage.getItem("selectedMallSlug")).resolves.toBe("harbourwalk");
    await expect(StorageService.getSelectedMallSlug()).resolves.toBe("harbourwalk");
  });

  it("resolves null when no mall has been selected", async () => {
    await expect(StorageService.getSelectedMallSlug()).resolves.toBeNull();
  });
});

describe("StorageService onboarding seen flag", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it("resolves false when the intro has never been seen", async () => {
    await expect(StorageService.getOnboardingSeen()).resolves.toBe(false);
  });

  it("round-trips the seen flag as '1' under the shared key", async () => {
    await StorageService.setOnboardingSeen();
    await expect(AsyncStorage.getItem("onboardingSeen")).resolves.toBe("1");
    await expect(StorageService.getOnboardingSeen()).resolves.toBe(true);
  });

  it("resolves false for an unexpected stored value", async () => {
    await AsyncStorage.setItem("onboardingSeen", "nope");
    await expect(StorageService.getOnboardingSeen()).resolves.toBe(false);
  });
});

describe("StorageService never rejects (fire-and-forget safe)", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it("setUser resolves when AsyncStorage.setItem rejects", async () => {
    AsyncStorage.setItem.mockRejectedValueOnce(new Error("disk full"));
    await expect(StorageService.setUser({ username: "alice" })).resolves.toBeUndefined();
  });

  it("removeUser resolves when AsyncStorage.removeItem rejects", async () => {
    AsyncStorage.removeItem.mockRejectedValueOnce(new Error("disk full"));
    await expect(StorageService.removeUser()).resolves.toBeUndefined();
  });

  it("setSelectedMallSlug resolves when AsyncStorage.setItem rejects", async () => {
    AsyncStorage.setItem.mockRejectedValueOnce(new Error("disk full"));
    await expect(StorageService.setSelectedMallSlug("luckyone")).resolves.toBeUndefined();
  });

  it("setFavoriteIds resolves when AsyncStorage.setItem rejects", async () => {
    AsyncStorage.setItem.mockRejectedValueOnce(new Error("disk full"));
    await expect(StorageService.setFavoriteIds(["lucky-m-1"])).resolves.toBeUndefined();
  });

  it("setRememberedUsername resolves when AsyncStorage.setItem rejects", async () => {
    AsyncStorage.setItem.mockRejectedValueOnce(new Error("disk full"));
    await expect(StorageService.setRememberedUsername("alice")).resolves.toBeUndefined();
  });

  it("removeRememberedUsername resolves when AsyncStorage.removeItem rejects", async () => {
    AsyncStorage.removeItem.mockRejectedValueOnce(new Error("disk full"));
    await expect(StorageService.removeRememberedUsername()).resolves.toBeUndefined();
  });

  it("getUser resolves null when AsyncStorage.getItem rejects", async () => {
    AsyncStorage.getItem.mockRejectedValueOnce(new Error("read failed"));
    await expect(StorageService.getUser()).resolves.toBeNull();
  });

  it("getUser resolves null when the stored value is corrupt JSON", async () => {
    await AsyncStorage.setItem("user", "{not-json");
    await expect(StorageService.getUser()).resolves.toBeNull();
  });

  it("getSelectedMallSlug resolves null when AsyncStorage.getItem rejects", async () => {
    AsyncStorage.getItem.mockRejectedValueOnce(new Error("read failed"));
    await expect(StorageService.getSelectedMallSlug()).resolves.toBeNull();
  });

  it("getFavoriteIds resolves [] when AsyncStorage.getItem rejects", async () => {
    AsyncStorage.getItem.mockRejectedValueOnce(new Error("read failed"));
    await expect(StorageService.getFavoriteIds()).resolves.toEqual([]);
  });

  it("getRememberedUsername resolves null when AsyncStorage.getItem rejects", async () => {
    AsyncStorage.getItem.mockRejectedValueOnce(new Error("read failed"));
    await expect(StorageService.getRememberedUsername()).resolves.toBeNull();
  });

  it("setOnboardingSeen resolves when AsyncStorage.setItem rejects", async () => {
    AsyncStorage.setItem.mockRejectedValueOnce(new Error("disk full"));
    await expect(StorageService.setOnboardingSeen()).resolves.toBeUndefined();
  });

  it("getOnboardingSeen resolves false when AsyncStorage.getItem rejects", async () => {
    AsyncStorage.getItem.mockRejectedValueOnce(new Error("read failed"));
    await expect(StorageService.getOnboardingSeen()).resolves.toBe(false);
  });
});
