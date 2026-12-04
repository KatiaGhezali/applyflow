import { useEffect, useState } from "react";
import { UserSettingsContext } from "./UserSettingsContext";
import { useAuth } from "./useAuth";

const defaultSettings = {
  jobTitle: "Frontend Developer",
  location: "Remote",
  jobType: "Full-time",
  theme: "system",
  emailNotifications: true,
  interviewReminders: true,
  applicationUpdates: true,
};

export function UserSettingsProvider({ children }) {
  const { user } = useAuth();

  return (
    <UserSettingsState key={user?.id || "guest"} user={user}>
      {children}
    </UserSettingsState>
  );
}

function UserSettingsState({ children, user }) {
  const [settings, setSettings] = useState(() => ({
    ...defaultSettings,
    ...user?.preferences,
  }));

  const updateSettings = (updatedSettings) => {
    setSettings((currentSettings) => ({
      ...currentSettings,
      ...updatedSettings,
    }));
  };

  // Apply the selected theme to the entire application.
  useEffect(() => {
    const root = document.documentElement;
    const systemPreference = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      const isDark =
        settings.theme === "dark" ||
        (settings.theme === "system" && systemPreference.matches);

      root.classList.toggle("dark", isDark);
      root.style.colorScheme = isDark ? "dark" : "light";
    };

    applyTheme();

    if (settings.theme !== "system") {
      return;
    }

    systemPreference.addEventListener("change", applyTheme);

    return () => {
      systemPreference.removeEventListener("change", applyTheme);
    };
  }, [settings.theme]);

  return (
    <UserSettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </UserSettingsContext.Provider>
  );
}
