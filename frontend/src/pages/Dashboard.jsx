import {
  BriefcaseBusiness,
  CalendarDays,
  Trophy,
  XCircle,
  ArrowUpRight,
  ArrowRight,
  MoreHorizontal,
} from "lucide-react";
import { useApplications } from "../context/useApplications";
import { Link } from "react-router-dom";
import { useUserSettings } from "../context/useUserSettings";

function Dashboard() {
  const { settings } = useUserSettings();
  const { applications, interviews } = useApplications();

  const firstName = settings.fullName.trim().split(/\s+/)[0] || "there";

  const stats = [
    {
      label: "Total applications",
      value: applications.length,
      icon: BriefcaseBusiness,
      color: "purple",
      description: "All time",
    },
    {
      label: "Applications in interview stage",
      value: applications.filter((item) => item.status === "Interview").length,
      icon: ArrowUpRight,
      color: "blue",
      description: "Application pipeline",
    },
    {
      label: "Interviews scheduled",
      value: interviews.filter((item) => item.status === "Scheduled").length,
      icon: CalendarDays,
      color: "purple",
      description: "Scheduled appointments",
    },
    {
      label: "Offers received",
      value: applications.filter((item) => item.status === "Offer").length,
      icon: Trophy,
      color: "green",
      description: "All time",
    },
    {
      label: "Rejected",
      value: applications.filter((item) => item.status === "Rejected").length,
      icon: XCircle,
      color: "orange",
      description: "All time",
    },
  ];

  const recentApplications = [...applications]
    .sort((a, b) => new Date(b.dateApplied || 0) - new Date(a.dateApplied || 0))
    .slice(0, 4);

  const formatApplicationDate = (date) => {
    if (!date) return "—";

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      },
    );
  };
  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <p className="welcome-eyebrow">
            {new Date()
              .toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })
              .toUpperCase()}
          </p>
          <h1>
            Good morning, {firstName} <span>✦</span>
          </h1>
          <p className="welcome-description">
            Here's what's happening with your job search today.
          </p>
        </div>

        <div className="welcome-badge">
          <span className="welcome-badge-dot" />
          Your job search is in progress
        </div>
      </section>

      <section className="stats-grid" aria-label="Application statistics">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="stat-card" key={stat.label}>
              <div className="stat-card-top">
                <div className={`stat-icon stat-icon-${stat.color}`}>
                  <Icon size={20} />
                </div>
                <button
                  className="card-more-button"
                  aria-label={`More options for ${stat.label}`}
                  type="button"
                >
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <p className="stat-label">{stat.label}</p>

              <div className="stat-value-row">
                <h2>{stat.value}</h2>
              </div>

              <p className="stat-description">{stat.description}</p>
            </article>
          );
        })}
      </section>

      <section className="dashboard-content-grid">
        <article className="panel applications-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent applications</h2>
              <p>Keep track of your latest opportunities.</p>
            </div>

            <Link to="/applications" className="text-link">
              View all <ArrowRight size={16} />
            </Link>
          </div>

          <div className="applications-table-wrapper">
            <table className="applications-table">
              <thead>
                <tr>
                  <th>COMPANY</th>
                  <th>ROLE</th>
                  <th>DATE APPLIED</th>
                  <th>STATUS</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {recentApplications.map((application) => (
                  <tr key={application.id}>
                    <td>
                      <div className="company-cell">
                        <div className="company-logo">
                          {application.company.charAt(0).toUpperCase()}
                        </div>
                        <strong>{application.company}</strong>
                      </div>
                    </td>

                    <td>{application.position}</td>
                    <td>{formatApplicationDate(application.dateApplied)}</td>

                    <td>
                      <span
                        className={`status-badge status-${application.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {application.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="table-more-button"
                        aria-label={`More options for ${application.company}`}
                        type="button"
                      >
                        <MoreHorizontal size={19} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Link to="/applications" className="mobile-view-all">
            View all applications <ArrowRight size={16} />
          </Link>
        </article>

        <article className="panel interviews-panel">
          <div className="panel-heading">
            <div>
              <h2>Upcoming interviews</h2>
              <p>Get ready for your next opportunity.</p>
            </div>

            <button
              className="card-more-button"
              aria-label="More interview options"
              type="button"
            >
              <MoreHorizontal size={20} />
            </button>
          </div>

          <div className="interviews-list">
            {interviews.filter((interview) => interview.status === "Scheduled")
              .length === 0 ? (
              <div className="applications-empty-state">
                <CalendarDays size={24} />
                <p>No upcoming interviews yet.</p>
                <span>Your scheduled interviews will appear here.</span>
              </div>
            ) : (
              interviews
                .filter((interview) => interview.status === "Scheduled")
                .map((interview) => (
                  <div className="interview-item" key={interview.id}>
                    <div className="company-logo">
                      {interview.company?.charAt(0).toUpperCase() || "?"}
                    </div>

                    <div className="interview-details">
                      <strong>{interview.company}</strong>
                      <span>{interview.position}</span>
                      <small>{interview.interviewType}</small>
                    </div>

                    <div className="interview-date">
                      <strong>
                        {formatApplicationDate(
                          String(interview.date).slice(0, 10),
                        )}
                      </strong>
                      <span>{interview.time}</span>
                    </div>
                  </div>
                ))
            )}
          </div>

          <a href="/interviews" className="text-link interview-link">
            View calendar <ArrowUpRight size={16} />
          </a>
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
