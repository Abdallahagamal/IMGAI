import { createContext, useContext, useMemo, useState } from "react";

const AuthModalContext = createContext(null);

export const AuthModalProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState("signin");

  const openSignIn = () => {
    setMode("signin");
    setIsOpen(true);
  };

  const openSignUp = () => {
    setMode("signup");
    setIsOpen(true);
  };

  const openForgotPassword = () => {
    setMode("forgot");
    setIsOpen(true);
  };

  const switchMode = (nextMode) => {
    if (nextMode === "signup" || nextMode === "forgot") {
      setMode(nextMode);
      return;
    }
    setMode("signin");
  };

  const closeModal = () => setIsOpen(false);

  const value = useMemo(
    () => ({
      isOpen,
      mode,
      openSignIn,
      openSignUp,
      openForgotPassword,
      switchMode,
      closeModal,
    }),
    [isOpen, mode],
  );

  return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>;
};

export const useAuthModal = () => {
  const context = useContext(AuthModalContext);
  if (!context) {
    throw new Error("useAuthModal must be used within AuthModalProvider");
  }
  return context;
};
