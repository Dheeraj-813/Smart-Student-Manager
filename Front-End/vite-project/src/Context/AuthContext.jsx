import { createContext, useContext } from "react";
import { useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const getStoredAuth = () => {
    try {
      const localToken = localStorage.getItem("token");
      const localUser = localStorage.getItem("user");

      const storage = localToken && localUser ? localStorage : sessionStorage;

      const storedToken = storage.getItem("token");
      const storedUser = JSON.parse(storage.getItem("user"));

      if (
        !storedToken ||
        !storedUser ||
        typeof storedUser !== "object" ||
        Array.isArray(storedUser) ||
        typeof storedUser.name !== "string" ||
        typeof storedUser.role !== "string" ||
        !storedUser.name.trim() ||
        !storedUser.role.trim()
      ) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("token");

        return { user: null, token: null };
      }

      return { user: storedUser, token: storedToken };
    } catch {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("token");

      return { user: null, token: null };
    }
  };

  const [authData] = useState(getStoredAuth);
  const [user, setUser] = useState(authData.user);
  const [token, setToken] = useState(authData.token);

  const login = (newToken, newUser, rememberMe = false) => {
    if (
      typeof newToken !== "string" ||
      !newToken.trim() ||
      !newUser ||
      typeof newUser !== "object" ||
      Array.isArray(newUser) ||
      typeof newUser.role !== "string" ||
      typeof newUser.name !== "string" ||
      !newUser.role.trim() ||
      !newUser.name.trim()
    ) {
      throw new Error("Invalid authentication data.");
    }
    // Clear any previous session
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    const storage = rememberMe ? localStorage : sessionStorage;

    storage.setItem("token", newToken);
    storage.setItem("user", JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  return useContext(AuthContext);
};
