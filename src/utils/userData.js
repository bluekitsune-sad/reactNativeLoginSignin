import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

import { StorageService } from "../services";

const UserContext = createContext(null);

/**
 * Shared signed-in user state. On mount it hydrates from AsyncStorage so a
 * persisted session survives relaunch (owner decision, issue #12: "if there
 * is user data in persistent memory then load into the main page"), and the
 * navigator boots into Main when one exists. `hydrated` is false until the
 * storage read settles so the navigator can hold a loading frame instead of
 * flashing Signin. Sign-out (resetUser) clears state + storage, so the next
 * launch boots at Signin again.
 */
export const UserProvider = ({ children }) => {
  const [userData, setUserData] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  // True once updateUser/resetUser ran — an in-flight hydration read must not
  // clobber a newer write that happened while it was still resolving.
  const wroteRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    StorageService.getUser()
      .then((stored) => {
        if (cancelled) {
          return;
        }
        setUserData((current) => (wroteRef.current ? current : stored));
        setHydrated(true);
      })
      .catch(() => {
        if (!cancelled) {
          setHydrated(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateUser = useCallback((userInfo) => {
    wroteRef.current = true;
    setUserData(userInfo ?? null);
    StorageService.setUser(userInfo ?? null);
  }, []);

  const resetUser = useCallback(() => {
    wroteRef.current = true;
    setUserData(null);
    StorageService.removeUser();
  }, []);

  return (
    <UserContext.Provider value={{ userData, hydrated, updateUser, resetUser }}>
      {children}
    </UserContext.Provider>
  );
};

const useUserManagement = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUserManagement must be used within a <UserProvider> (see src/navigators)");
  }
  return context;
};

export default useUserManagement;
