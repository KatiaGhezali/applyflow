import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  Plus,
  Settings,
  LogOut,
  CalendarDays,
  BriefcaseBusiness,
  X,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import { useApplications } from "../context/useApplications";

function Topbar({ onMenuClick, onAddApplication }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { applications, interviews } = useApplications();

  const [searchTerm, setSearchTerm] = useState("");
  const [activeDropdown, setActiveDropdown] = useState(null);

  const searchRef = useRef(null);
  const dropdownRef = useRef(null);

  const fullName = user?.fullName || "Your account";
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  // Search applications and interviews
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const applicationResults = normalizedSearch
    ? applications
        .filter((application) =>
          [application.company, application.position, application.status].some(
            (value) =>
              String(value || "")
                .toLowerCase()
                .includes(normalizedSearch),
          ),
        )
        .slice(0, 5)
    : [];

  const interviewResults = normalizedSearch
    ? interviews
        .filter((interview) =>
          [interview.company, interview.position, interview.status].some(
            (value) =>
              String(value || "")
                .toLowerCase()
                .includes(normalizedSearch),
          ),
        )
        .slice(0, 5)
    : [];

  // Show upcoming scheduled interviews like notifications
  const upcomingInterviews = interviews
    .filter((interview) => {
      if (interview.status !== "Scheduled" || !interview.date) {
        return false;
      }

      const interviewDate = new Date(
        `${interview.date}T${interview.time || "00:00"}`,
      );
      return (
        !Number.isNaN(interviewDate.getTime()) && interviewDate >= new Date()
      );
    })
    .sort(
      (a, b) =>
        new Date(`${a.date}T${a.time || "00:00"}`) -
        new Date(`${b.date}T${b.time || "00:00"}`),
    );

  const closeDropdown = () => setActiveDropdown(null);

  const handleLogout = () => {
    logout();
    closeDropdown();
    navigate("/login");
  };

  const handleSearchResult = (path) => {
    navigate(path);
    setSearchTerm("");
    closeDropdown();
  };

  // Close menus when clicking outside them
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        !searchRef.current?.contains(event.target)
      ) {
        closeDropdown();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Escape key closes menus and clears search
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeDropdown();
        setSearchTerm("");
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className="topbar">
      <button
        className="mobile-menu-button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        type="button"
      >
        <Menu size={22} />
      </button>

      <div className="topbar-search-wrapper" ref={searchRef}>
        <div className="topbar-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search applications and interviews..."
            aria-label="Search applications and interviews"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setActiveDropdown("search");
            }}
            onFocus={() => {
              if (searchTerm.trim()) {
                setActiveDropdown("search");
              }
            }}
          />

          {searchTerm ? (
            <button
              type="button"
              className="search-clear-button"
              onClick={() => {
                setSearchTerm("");
                closeDropdown();
              }}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          ) : (
            <kbd>⌘ K</kbd>
          )}
        </div>

        {activeDropdown === "search" && normalizedSearch && (
          <div className="topbar-dropdown search-dropdown">
            {applicationResults.length === 0 &&
            interviewResults.length === 0 ? (
              <p className="dropdown-empty">No matching results found.</p>
            ) : (
              <>
                {applicationResults.length > 0 && (
                  <div className="dropdown-section">
                    <span className="dropdown-section-label">Applications</span>

                    {applicationResults.map((application) => (
                      <button
                        type="button"
                        className="dropdown-result"
                        key={application.id}
                        onClick={() => handleSearchResult("/applications")}
                      >
                        <BriefcaseBusiness size={17} />
                        <span>
                          <strong>{application.company}</strong>
                          <small>
                            {application.position} · {application.status}
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {interviewResults.length > 0 && (
                  <div className="dropdown-section">
                    <span className="dropdown-section-label">Interviews</span>

                    {interviewResults.map((interview) => (
                      <button
                        type="button"
                        className="dropdown-result"
                        key={interview.id}
                        onClick={() => handleSearchResult("/interviews")}
                      >
                        <CalendarDays size={17} />
                        <span>
                          <strong>{interview.company}</strong>
                          <small>
                            {interview.position} · {interview.status}
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div className="topbar-actions" ref={dropdownRef}>
        <div className="topbar-menu-wrapper">
          <button
            className="topbar-icon-button notification-button"
            aria-label="Notifications"
            aria-expanded={activeDropdown === "notifications"}
            onClick={() =>
              setActiveDropdown((current) =>
                current === "notifications" ? null : "notifications",
              )
            }
            type="button"
          >
            <Bell size={19} />
            {upcomingInterviews.length > 0 && (
              <span className="notification-dot" />
            )}
          </button>

          {activeDropdown === "notifications" && (
            <div className="topbar-dropdown notification-dropdown">
              <div className="dropdown-heading">
                <strong>Notifications</strong>
                <span>{upcomingInterviews.length} upcoming</span>
              </div>

              {upcomingInterviews.length === 0 ? (
                <p className="dropdown-empty">
                  No upcoming interviews. You're all caught up!
                </p>
              ) : (
                upcomingInterviews.slice(0, 5).map((interview) => (
                  <button
                    type="button"
                    className="dropdown-result"
                    key={interview.id}
                    onClick={() => handleSearchResult("/interviews")}
                  >
                    <CalendarDays size={18} />
                    <span>
                      <strong>{interview.company}</strong>
                      <small>
                        {interview.date} at {interview.time}
                      </small>
                    </span>
                  </button>
                ))
              )}

              <button
                type="button"
                className="dropdown-footer"
                onClick={() => handleSearchResult("/interviews")}
              >
                View all interviews
              </button>
            </div>
          )}
        </div>

        <div className="topbar-divider" />

        <div className="topbar-menu-wrapper">
          <button
            className="topbar-profile"
            type="button"
            aria-expanded={activeDropdown === "profile"}
            onClick={() =>
              setActiveDropdown((current) =>
                current === "profile" ? null : "profile",
              )
            }
          >
            <div className="user-avatar topbar-avatar">{initials || "?"}</div>

            <div className="topbar-profile-info">
              <strong>{fullName}</strong>
              <span>{user?.email || "My account"}</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {activeDropdown === "profile" && (
            <div className="topbar-dropdown profile-dropdown">
              <div className="dropdown-account">
                <strong>{fullName}</strong>
                <span>{user?.email}</span>
              </div>

              <button
                type="button"
                className="dropdown-result"
                onClick={() => handleSearchResult("/settings")}
              >
                <Settings size={17} />
                <span>
                  <strong>Settings</strong>
                  <small>Manage your preferences</small>
                </span>
              </button>

              <button
                type="button"
                className="dropdown-result dropdown-logout"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                <span>
                  <strong>Log out</strong>
                  <small>Sign out of your account</small>
                </span>
              </button>
            </div>
          )}
        </div>

        <button
          className="button button-primary topbar-add-button"
          onClick={onAddApplication}
          type="button"
        >
          <Plus size={17} />
          <span>Add application</span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
