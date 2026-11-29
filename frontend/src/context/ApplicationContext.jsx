import { useEffect, useState } from "react";
import { ApplicationContext } from "./ApplicationContext";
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

// Convert MongoDB interview documents into the frontend format.
const mapInterview = (interview) => ({
  ...interview,
  id: String(interview._id),
  applicationId: String(interview.application?._id ?? interview.application),
  company: interview.application?.company || "",
  position: interview.application?.position || "",
  date: interview.date ? String(interview.date).slice(0, 10) : "",
});

// Convert the frontend's applicationId into the backend's application field.
const toInterviewPayload = (formData) => {
  const { applicationId, ...rest } = formData;

  return {
    ...rest,
    application: applicationId,
  };
};

export function ApplicationProvider({ children }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id;

  const [applications, setApplications] = useState([]);
  const [isApplicationsLoading, setIsApplicationsLoading] = useState(true);
  const [applicationsError, setApplicationsError] = useState("");

  const [interviews, setInterviews] = useState([]);
  const [isInterviewsLoading, setIsInterviewsLoading] = useState(true);
  const [interviewsError, setInterviewsError] = useState("");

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

  // Load the logged-in user's interviews.
  useEffect(() => {
    if (isAuthLoading || !userId) return;

    let isActive = true;

    const fetchInterviews = async () => {
      setIsInterviewsLoading(true);
      setInterviewsError("");

      try {
        const data = await apiRequest("/interviews");

        if (isActive) {
          setInterviews(data.interviews.map(mapInterview));
        }
      } catch (error) {
        if (isActive) {
          setInterviews([]);
          setInterviewsError(error.message);
        }
      } finally {
        if (isActive) {
          setIsInterviewsLoading(false);
        }
      }
    };

    fetchInterviews();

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

  // Create an interview in MongoDB.
  const addInterview = async (formData) => {
    try {
      const data = await apiRequest("/interviews", {
        method: "POST",
        body: JSON.stringify(toInterviewPayload(formData)),
      });

      const newInterview = mapInterview(data.interview);

      setInterviews((current) => [newInterview, ...current]);
      setInterviewsError("");

      return newInterview;
    } catch (error) {
      setInterviewsError(error.message);
      throw error;
    }
  };

  // Update an interview in MongoDB.
  const updateInterview = async (id, updatedData) => {
    try {
      const data = await apiRequest(`/interviews/${id}`, {
        method: "PUT",
        body: JSON.stringify(toInterviewPayload(updatedData)),
      });

      const updatedInterview = mapInterview(data.interview);

      setInterviews((current) =>
        current.map((interview) =>
          interview.id === id ? updatedInterview : interview,
        ),
      );

      setInterviewsError("");

      return updatedInterview;
    } catch (error) {
      setInterviewsError(error.message);
      throw error;
    }
  };

  // Delete an interview from MongoDB.
  const deleteInterview = async (id) => {
    try {
      await apiRequest(`/interviews/${id}`, {
        method: "DELETE",
      });

      setInterviews((current) =>
        current.filter((interview) => interview.id !== id),
      );

      setInterviewsError("");
    } catch (error) {
      setInterviewsError(error.message);
      throw error;
    }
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

        interviews: userId ? interviews : [],
        isInterviewsLoading:
          isAuthLoading || (Boolean(userId) && isInterviewsLoading),
        interviewsError: userId ? interviewsError : "",
        addInterview,
        updateInterview,
        deleteInterview,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}
