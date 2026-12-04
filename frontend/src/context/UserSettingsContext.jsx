import { useState } from "react";
import { UserSettingsContext } from "./UserSettingsContext";
import { useAuth } from "./useAuth";

const defaultSettings = {
  jobTitle: "Frontend Developer",
  location: "Remote",
  jobType: "Full-time",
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

  return (
    <UserSettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </UserSettingsContext.Provider>
  );
}
