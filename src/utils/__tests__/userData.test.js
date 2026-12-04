/* eslint-env jest */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";
import { Button, Text } from "react-native";

import { StorageService } from "../../services";
import useUserManagement, { UserProvider } from "../userData";

const Probe = () => {
  const { userData, hydrated, updateUser, resetUser } = useUserManagement();
  return (
    <>
      <Text testID="hydrated">{hydrated ? "yes" : "no"}</Text>
      <Text testID="user">{userData ? userData.username : "none"}</Text>
      <Button testID="update" title="update" onPress={() => updateUser({ username: "alice" })} />
      <Button testID="update-undefined" title="update undefined" onPress={() => updateUser()} />
      <Button testID="reset" title="reset" onPress={() => resetUser()} />
    </>
  );
};

const renderWithProvider = async () => {
  const utils = render(
    <UserProvider>
      <Probe />
    </UserProvider>,
  );
  // Flush the provider's storage hydration inside act so its state update
  // cannot escape the test's act scope.
  await act(async () => {});
  return utils;
};

describe("UserProvider", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it("starts with no user", async () => {
    await renderWithProvider();
    expect(screen.getByTestId("user").props.children).toBe("none");
  });

  it("hydrates a persisted user from storage on mount", async () => {
    await AsyncStorage.setItem("user", JSON.stringify({ username: "alice" }));

    await renderWithProvider();

    await waitFor(() => expect(screen.getByTestId("hydrated").props.children).toBe("yes"));
    expect(screen.getByTestId("user").props.children).toBe("alice");
  });

  it("stays unhydrated until the storage read settles", async () => {
    let resolveRead;
    const getUserSpy = jest
      .spyOn(StorageService, "getUser")
      .mockReturnValue(new Promise((resolve) => (resolveRead = resolve)));

    await renderWithProvider();

    expect(screen.getByTestId("hydrated").props.children).toBe("no");
    resolveRead(null);
    await waitFor(() => expect(screen.getByTestId("hydrated").props.children).toBe("yes"));
    expect(screen.getByTestId("user").props.children).toBe("none");
    getUserSpy.mockRestore();
  });

  it("does not let an in-flight hydration read clobber an update made first", async () => {
    let resolveRead;
    const getUserSpy = jest
      .spyOn(StorageService, "getUser")
      .mockReturnValue(new Promise((resolve) => (resolveRead = resolve)));

    await renderWithProvider();

    fireEvent.press(screen.getByTestId("update"));
    expect(screen.getByTestId("user").props.children).toBe("alice");

    resolveRead({ username: "stale-stored-user" });
    await waitFor(() => expect(screen.getByTestId("hydrated").props.children).toBe("yes"));
    expect(screen.getByTestId("user").props.children).toBe("alice");
    getUserSpy.mockRestore();
  });

  it("hydrates to the no-user state when the storage read rejects", async () => {
    const getUserSpy = jest
      .spyOn(StorageService, "getUser")
      .mockRejectedValue(new Error("disk error"));

    await renderWithProvider();

    await waitFor(() => expect(screen.getByTestId("hydrated").props.children).toBe("yes"));
    expect(screen.getByTestId("user").props.children).toBe("none");
    getUserSpy.mockRestore();
  });

  it("updateUser sets userData and persists it via setUser", async () => {
    const setUserSpy = jest.spyOn(StorageService, "setUser");
    await renderWithProvider();

    fireEvent.press(screen.getByTestId("update"));

    expect(screen.getByTestId("user").props.children).toBe("alice");
    expect(setUserSpy).toHaveBeenCalledWith({ username: "alice" });
    setUserSpy.mockRestore();
  });

  it("updateUser persists the written user to AsyncStorage under the user key", async () => {
    await renderWithProvider();

    fireEvent.press(screen.getByTestId("update"));

    await waitFor(() =>
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "user",
        JSON.stringify({ username: "alice" }),
      ),
    );
  });

  it("updateUser with no argument coerces state and persistence to null", async () => {
    const setUserSpy = jest.spyOn(StorageService, "setUser");
    await renderWithProvider();

    fireEvent.press(screen.getByTestId("update"));
    fireEvent.press(screen.getByTestId("update-undefined"));

    expect(screen.getByTestId("user").props.children).toBe("none");
    expect(setUserSpy).toHaveBeenLastCalledWith(null);
    await waitFor(() => expect(AsyncStorage.setItem).toHaveBeenLastCalledWith("user", "null"));
    setUserSpy.mockRestore();
  });

  it("resetUser clears state and calls removeUser", async () => {
    const removeUserSpy = jest.spyOn(StorageService, "removeUser");
    await renderWithProvider();

    fireEvent.press(screen.getByTestId("update"));
    expect(screen.getByTestId("user").props.children).toBe("alice");

    fireEvent.press(screen.getByTestId("reset"));

    expect(screen.getByTestId("user").props.children).toBe("none");
    expect(removeUserSpy).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(AsyncStorage.removeItem).toHaveBeenCalledWith("user"));
    removeUserSpy.mockRestore();
  });

  it("throws when useUserManagement is used outside the provider", () => {
    const Orphan = () => {
      useUserManagement();
      return null;
    };
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Orphan />)).toThrow(/UserProvider/);
    spy.mockRestore();
  });
});
