import { useEffect, useRef, useState } from "react";
import WorkflowVisualization from "../components/dashboard/workflow-visualization/WorkflowVisualization";
import AutomationProgress from "../components/dashboard/automation-progress/AutomationProgress";
import WorkflowControls from "../components/dashboard/workflow-controls/WorkflowControls";
import PatientQueue from "../components/dashboard/patient-queue/PatientQueue";
import BenefitsCheckForm from "../components/dashboard/benefits-form/BenefitsCheckForm";

import {
  // TOTAL_WORKFLOW_TIME,
  getCurrentWorkflowStep,
} from "../utils/tools";

import { toast } from "react-toastify";
import { pushErrorNotification } from "../data/notifications";
import ErrorDetailsModal from "../utils/ErrorDetailsModal";

const STATUS_API = "http://localhost:3001/api/benefits/status";
const START_API = "http://localhost:3001/api/benefits/start";

export default function Dashboard({ activeScreen }) {
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [runId, setRunId] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [processStatus, setProcessStatus] = useState("waiting");
  const [workflowStatus, setWorkflowStatus] = useState(null);
  const [apiStarted, setApiStarted] = useState(false);

  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorDetails, setErrorDetails] = useState(null);

  const statusIntervalRef = useRef(null);
  const delayTimerRef = useRef(null);
  const isFetchingRef = useRef(false);
  const isPollingRef = useRef(false);
  const patientIdRef = useRef(null);
  const apiStartedRef = useRef(false);

  // Cumulative timer tracking
  const elapsedAccumulatedRef = useRef(0);
  const runningSinceRef = useRef(null);

  const showErrorNotification = (errorData) => {
    // Push the error into your existing notification list.
    pushErrorNotification(errorData);

    // Open the detailed error modal immediately.
    setErrorDetails(errorData);
    setErrorModalOpen(true);
  };

  // Start the benefits check.
  const handleRunBenefitsCheck = async (patient) => {
    if (!patient) {
      toast.error("Please select or enter a patient.");
      return;
    }

    const patientID = String(patient.value);
    const patientName = patient.label;

    // Stop previous polling.
    isPollingRef.current = false;

    if (statusIntervalRef.current) {
      clearInterval(statusIntervalRef.current);
      statusIntervalRef.current = null;
    }

    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }

    patientIdRef.current = patientID;
    apiStartedRef.current = false;
    isFetchingRef.current = false;

    // Reset workflow state.
    setSelectedPatient(patient);
    // setElapsedTime(0);
    setCurrentStep(0);
    setProcessStatus("starting");
    setWorkflowStatus(null);
    setApiStarted(false);

    // Reset cumulative timer for a new run.
    elapsedAccumulatedRef.current = 0;
    runningSinceRef.current = null;

setElapsedTime(0);

    console.log("[BENEFITS] Starting patient:", patientName);

    try {
      const response = await fetch(START_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patientID,
          patientName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to start Benefits Check"
        );
      }

      console.log("[BENEFITS] Started; waiting for status API.");

      setProcessStatus("waiting-for-api");
    } catch (error) {
      console.error("[BENEFITS] Start failed:", error.message);

      isPollingRef.current = false;

      toast.error(error.message || "Failed to start Benefits Check");
      setProcessStatus("query");
    }
  };

  // Poll the workflow status API.
  useEffect(() => {
    if (!selectedPatient || processStatus !== "waiting-for-api") {
      return;
    }

    let isMounted = true;
    let hasCompleted = false;

    const patientID = String(selectedPatient.value);

    isPollingRef.current = true;

    const fetchWorkflowStatus = async () => {
      if (!isMounted || !isPollingRef.current || hasCompleted || isFetchingRef.current) {
        return;
      }

      isFetchingRef.current = true;

      try {
        const response = await fetch(STATUS_API, {
          cache: "no-store",
        });
        // console.log("[STATUS API] HTTP status:", response.status);

        // Read the JSON body even when the HTTP status is 422 or 500.
        const data = await response.json();

        if (!isMounted || !isPollingRef.current || patientIdRef.current !== patientID) {
          console.log("[STATUS API] Ignoring stale request.");
          return;
        }

        // Handle workflow errors returned by the GET API.
        if (data.error) {
          showErrorNotification(data);
          const errorCode = data.error.code || "WORKFLOW_ERROR";
          const errorMessage = data.error.message || "Benefits automation failed";

          console.error("[WORKFLOW] Error:", errorCode, errorMessage);
          console.log("[WORKFLOW] data====================>:", data);

          setWorkflowStatus(data);
          setCurrentStep(Number(data.currentStep ?? 0));
          setProcessStatus("query");

          hasCompleted = true;
          isPollingRef.current = false;

          if (statusIntervalRef.current) {
            clearInterval(statusIntervalRef.current);
            statusIntervalRef.current = null;
          }

          // toast.error(`${errorCode}: ${errorMessage}`);

          const errorToastMessages = {
            PATIENT_VALIDATION_ERROR: "Patient Not Found",
            // WORKFLOW_ERROR: "Workflow Error",
            WORKFLOW_ERROR: "Workflow Error",
          };

          toast.error(errorToastMessages[errorCode] || "Something went wrong");
          return;
        }

        // Ignore responses for other patients.
        if (data.requestId != null && String(data.requestId) !== patientID) {
          console.warn("[STATUS API] Result belongs to another patient.", {
            expectedPatientID: patientID,
            receivedRequestId: data.requestId,
          });
          return;
        }

        if (!response.ok) {
          console.error("[STATUS API] HTTP error:", response.status, data);
          return;
        }

        setWorkflowStatus(data);

        // Start the workflow UI only once valid workflow data arrives.
        if (!apiStartedRef.current) {
          apiStartedRef.current = true;

          setApiStarted(true);
          setRunId((previous) => previous + 1);
          setElapsedTime(0);

          console.log("[WORKFLOW] Started for patient:", patientID);
        }

        if (data.currentStep != null) {
          setCurrentStep(Number(data.currentStep));
        }

        // Handle successful completion.
        if (data.status === "completed") {
          hasCompleted = true;
          isPollingRef.current = false;

          if (statusIntervalRef.current) {
            clearInterval(statusIntervalRef.current);
            statusIntervalRef.current = null;
          }

          setProcessStatus("completed");
          console.log("[WORKFLOW] Completed.");
        }
      } catch (error) {
        console.error("[STATUS API] Request failed:", error.message);
      } finally {
        isFetchingRef.current = false;
      }
    };

    // Start polling after a 2-second delay.
    delayTimerRef.current = setTimeout(() => {
      if (!isMounted || !isPollingRef.current) {
        return;
      }

      // console.log("[STATUS API] Polling every 1 second.");

      fetchWorkflowStatus();

      statusIntervalRef.current = setInterval(() => {
        if (isPollingRef.current && !hasCompleted) {
          // console.log("[STATUS API] Polling tick:", new Date().toLocaleTimeString());
          fetchWorkflowStatus();
        }
      }, 1000);
    }, 2000);

    // Clean up polling timers.
    return () => {
      isMounted = false;
      isPollingRef.current = false;

      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }

      if (statusIntervalRef.current) {
        clearInterval(statusIntervalRef.current);
        statusIntervalRef.current = null;
      }
    };
  }, [selectedPatient, processStatus]);

  // Update the frontend workflow timer.
  // useEffect(() => {
  //   if (!apiStarted || runId === 0 || !selectedPatient) {
  //     return;
  //   }

  //   const startTime = Date.now();

  //   setElapsedTime(0);

  //   const updateWorkflowTimer = () => {
  //     const elapsed = Date.now() - startTime;

  //     const actualElapsed = Math.min(
  //       elapsed,
  //       TOTAL_WORKFLOW_TIME
  //     );

  //     setElapsedTime(actualElapsed);

  //     if (!workflowStatus?.currentStep) {
  //       setCurrentStep(getCurrentWorkflowStep(actualElapsed));
  //     }

  //     if (actualElapsed >= TOTAL_WORKFLOW_TIME) {
  //       clearInterval(timer);
  //     }
  //   };

  //   const timer = setInterval(updateWorkflowTimer, 250);

  //   return () => {
  //     clearInterval(timer);
  //   };
  // }, [apiStarted, runId, selectedPatient]);

  // Update timer based on actual UiPath step status.
  useEffect(() => {
    if (!apiStarted || runId === 0 || !selectedPatient) {
      return;
    }

    const steps = Object.values(workflowStatus?.steps || {});

      const isCompleted =
      workflowStatus?.status === "completed" ||
      (
        Object.keys(workflowStatus?.steps || {}).length === 4 &&
        Object.values(workflowStatus.steps).every(
          (step) => step.status === "completed"
        )
      );

    const hasError =
      workflowStatus?.status === "query" ||
      Boolean(workflowStatus?.error) ||
      Object.values(workflowStatus?.steps || {}).some(
        (step) =>
          step.status === "query" ||
          step.status === "failed"
      );

    const isRunning = Object.values(
      workflowStatus?.steps || {}
    ).some((step) => step.status === "running");

    if (isCompleted || hasError || !isRunning) {
      if (runningSinceRef.current !== null) {
        elapsedAccumulatedRef.current +=
          Date.now() - runningSinceRef.current;

        runningSinceRef.current = null;
      }

      setElapsedTime(elapsedAccumulatedRef.current);
      return;
    }
    // Start timer when a step enters running status.
    if (isRunning && runningSinceRef.current === null) {
      runningSinceRef.current = Date.now();
    }

    const updateWorkflowTimer = () => {
      if (runningSinceRef.current === null) {
        return;
      }

      const currentElapsed =
        elapsedAccumulatedRef.current +
        (Date.now() - runningSinceRef.current);

      setElapsedTime(currentElapsed);
    };

    updateWorkflowTimer();

    const timer = setInterval(updateWorkflowTimer, 250);

    return () => {
      clearInterval(timer);
    };

  }, [apiStarted, runId, selectedPatient, workflowStatus]);

  return (
    <div className="dashboard-container">
      {/* Error Details Modal */}
      <ErrorDetailsModal
        open={errorModalOpen}
        errorDetails={errorDetails}
        onClose={() => setErrorModalOpen(false)}
      />
      <main className="dashboard-content">
        <section className="benefits-card">
          <AutomationProgress
            runId={runId}
            elapsedTime={elapsedTime}
            workflowStatus={workflowStatus}
            activeScreen={activeScreen}
          />

          <BenefitsCheckForm
            selectedPatient={selectedPatient}
            onRunBenefitsCheck={handleRunBenefitsCheck}
          />
        </section>

        <section className="grid-main">
          <div className="grid-left">
            <WorkflowVisualization
              patientName={selectedPatient?.label}
              runId={runId}
              processStatus={processStatus}
              workflowStatus={workflowStatus}
              activeScreen={activeScreen}
            />
          </div>

          <div className="grid-right">
            <WorkflowControls />

            <PatientQueue
              runningPatient={selectedPatient}
              runId={runId}
              currentStep={currentStep}
              processStatus={processStatus}
              workflowStatus={workflowStatus}
              activeScreen={activeScreen}
            />
          </div>
        </section>
      </main>
    </div>
  );
};