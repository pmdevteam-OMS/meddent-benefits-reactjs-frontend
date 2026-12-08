import { useEffect, useState } from "react";
import { Check, CircleX, RotateCw, Clock3 } from "lucide-react";

import {
  BenefitsWorkFlowSteps,
  PostingWorkFlowSteps,
} from "../../../data/WorkFlowSteps";
import {
  capitalizeFirstLetter,
  stepColors,
} from "../../../utils/tools";

const WorkflowVisualization = ({
  patientName = "",
  runId,
  processStatus,
  workflowStatus,
  activeScreen = "benefits",
}) => {

  // console.log("RESULT====>", workflowStatus);

  // Initialize workflow steps.
  // Select workflow configuration based on active screen

  const isBenefitsScreen = activeScreen === "benefits";
  const currentWorkflowSteps = isBenefitsScreen
    ? BenefitsWorkFlowSteps
    : PostingWorkFlowSteps;

  // Create initial workflow state
  const createInitialSteps = () =>
    currentWorkflowSteps.map((step) => ({
      ...step,
      status: "waiting",
      startTime: null,
      endTime: null,
      duration: null,
    }));

  const [workflowSteps, setWorkflowSteps] = useState(createInitialSteps);

  // Reset workflow
  const resetWorkflow = () => {
    setWorkflowSteps(createInitialSteps());
  };

  // Reset when switching between Benefits and Posting
  useEffect(() => {
    if (runId === 0) {
      resetWorkflow();
    }
  }, [runId, activeScreen]);

  // Reset when no workflow has started
  useEffect(() => {
    if (processStatus !== "starting") {
      return;
    }

    resetWorkflow();

    console.log("Benefits workflow started. Waiting 2 seconds...");

    const delayTimer = setTimeout(() => {
      console.log("Workflow visualization ready for API data.");
    }, 2000);

    return () => {
      clearTimeout(delayTimer);
    };
  }, [processStatus, activeScreen]);

  // Update workflow steps from the latest API response.
  useEffect(() => {
    if (!workflowStatus) {
      return;
    }

    const { steps } = workflowStatus;

    if (!steps) {
      return;
    }

    setWorkflowSteps(
      currentWorkflowSteps.map((defaultStep, index) => {
        const apiStep = steps[`step${index + 1}`];

        if (!apiStep) {
          return {
            ...defaultStep,
            status: "waiting",
            startTime: null,
            endTime: null,
            duration: null,
          };
        }

        return {
          ...defaultStep,
          status: apiStep.status || "waiting",
          startTime: apiStep.startTime || null,
          endTime: apiStep.endTime || null,
          duration: apiStep.duration || null,
        };
      })
    );
  }, [workflowStatus, activeScreen]);

  return (
    <div className="card">
      {/* Workflow header */}
      <div className="workflow-header">
        <h3 className="common-title-primary">WORKFLOW</h3>

        <div className="patient-tag">
          <span className="patient-tag-dot"></span>
          {runId > 0
            ? `Processing ${patientName || "Patient Name"}`
            : "Waiting to start"}
        </div>
      </div>

      {/* Workflow timeline */}
      <div className="workflow-timeline">
        {workflowSteps.map((step, index) => {
          const isCompleted = step.status === "completed";
          const isRunning = step.status === "running";
          const isQuery = step.status === "query";
          const isWaiting = step.status === "waiting";
          const isFailed = step.status === "failed";
          const stepColor = stepColors[index];

          return (
            <div key={step.id} className="workflow-step-row">
              {/* Timeline node and connector */}
              <div className="workflow-node-container">
                {index !== workflowSteps.length - 1 && (
                  <div
                    className="workflow-line"
                    style={{
                      backgroundColor:
                        isWaiting || isRunning ? "#e2e8f0" : stepColor,
                    }}
                  />
                )}

                <div
                  className={`workflow-node ${step.status}`}
                  style={{
                    borderColor: isWaiting ? "#cbd5e1" : stepColor,
                    color: isWaiting ? "#94a3b8" : stepColor,
                  }}
                >
                  {isCompleted && (
                    <Check size={18} strokeWidth={2.5} />
                  )}

                  {isRunning && (
                    <RotateCw
                      size={16}
                      className="spin"
                      strokeWidth={2.5}
                    />
                  )}

                  {(isQuery || isFailed) && (
                    <CircleX size={18} strokeWidth={2.5} />
                  )}

                  {isWaiting && (
                    <Clock3 size={16} strokeWidth={2} />
                  )}
                </div>
              </div>

              {/* Workflow step details */}
              <div className={`workflow-card ${step.status}`}>
                <div className="workflow-card-left">
                  <div className="common-text-grey-12">
                    STEP {step.stepNumber}
                  </div>

                  <h3 className="common-sub-primary">
                    {step.name}
                  </h3>

                  <div className="common-text-grey-12">
                    <span>
                      Started: {step.startTime || "00:00:00"}
                    </span>

                    {step.endTime && (
                      <>
                        <span className="dot"> • </span>
                        <span>Ended: {step.endTime}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="workflow-card-right">
                  {isCompleted && step.duration && (
                    <div className="workflow-stat">
                      <span className="common-text-grey-11">
                        DURATION
                      </span>

                      <span className="common-sub-primary">
                        {step.duration}
                      </span>
                    </div>
                  )}

                  {isRunning && (
                    <div className="workflow-stat active">
                      <span className="common-text-grey-11">
                        ACTIVE TASK
                      </span>

                      <span className="common-sub-primary active-text">
                        Processing...
                      </span>
                    </div>
                  )}

                  <span className={`workflow-badge ${step.status}`}>
                    {capitalizeFirstLetter(step.status)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WorkflowVisualization;