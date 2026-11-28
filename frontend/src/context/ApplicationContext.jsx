import { useEffect, useState } from "react";
import { ApplicationContext } from "./ApplicationContext";
import { initialInterviews } from "../data/interviews";
import { useAuth } from "./useAuth";
import apiRequest from "../services/api";

// Convert MongoDB application documents into the format
// already expected by the frontend components.
const mapApplication = (application) => ({
  ...application,
  id: String(application._id),
  dateApplied: application.dateApplied
    ? String(application.dateApplied).slice(0, 10)
    : "",
});

export function ApplicationProvider({ children }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id;

  const [applications, setApplications] = useState([]);
  const [isApplicationsLoading, setIsApplicationsLoading] = useState(true);
  const [applicationsError, setApplicationsError] = useState("");

  // Interviews will be connected to MongoDB in the next integration step.
  const [interviews, setInterviews] = useState(initialInterviews);

  // Load the logged-in user's applications.
  useEffect(() => {
    if (isAuthLoading || !userId) return;

    let isActive = true;

    const fetchApplications = async () => {
      setIsApplicationsLoading(true);
      setApplicationsError("");

      try {
        const data = await apiRequest("/applications");

        if (isActive) {
          setApplications(data.applications.map(mapApplication));
        }
      } catch (error) {
        if (isActive) {
          setApplications([]);
          setApplicationsError(error.message);
        }
      } finally {
        if (isActive) {
          setIsApplicationsLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      isActive = false;
    };
  }, [isAuthLoading, userId]);

  // Create an application in MongoDB.
  const addApplication = async (formData) => {
    try {
      const data = await apiRequest("/applications", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      const newApplication = mapApplication(data.application);

      setApplications((current) => [newApplication, ...current]);
      setApplicationsError("");

      return newApplication;
    } catch (error) {
      setApplicationsError(error.message);
      throw error;
    }
  };

  // Update an application in MongoDB.
  const updateApplication = async (id, updatedData) => {
    try {
      const data = await apiRequest(`/applications/${id}`, {
        method: "PUT",
        body: JSON.stringify(updatedData),
      });

      const updatedApplication = mapApplication(data.application);

      setApplications((current) =>
        current.map((application) =>
          application.id === id ? updatedApplication : application,
        ),
      );

      setApplicationsError("");

      return updatedApplication;
    } catch (error) {
      setApplicationsError(error.message);
      throw error;
    }
  };

  // Delete an application from MongoDB.
  const deleteApplication = async (id) => {
    try {
      await apiRequest(`/applications/${id}`, {
        method: "DELETE",
      });

      setApplications((current) =>
        current.filter((application) => application.id !== id),
      );

      // The backend also deletes interviews associated with this application.
      setInterviews((current) =>
        current.filter((interview) => interview.applicationId !== id),
      );

      setApplicationsError("");
    } catch (error) {
      setApplicationsError(error.message);
      throw error;
    }
  };

  // Temporary local interview actions.
  const addInterview = (formData) => {
    const newInterview = {
      ...formData,
      id: Date.now(),
    };

    setInterviews((current) => [newInterview, ...current]);
  };

  const updateInterview = (id, updatedData) => {
    setInterviews((current) =>
      current.map((interview) =>
        interview.id === id ? { ...updatedData, id } : interview,
      ),
    );
  };

  const deleteInterview = (id) => {
    setInterviews((current) =>
      current.filter((interview) => interview.id !== id),
    );
  };

  return (
    <ApplicationContext.Provider
      value={{
        applications: userId ? applications : [],
        isApplicationsLoading:
          isAuthLoading || (Boolean(userId) && isApplicationsLoading),
        applicationsError: userId ? applicationsError : "",
        addApplication,
        updateApplication,
        deleteApplication,
        interviews,
        addInterview,
        updateInterview,
        deleteInterview,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}
