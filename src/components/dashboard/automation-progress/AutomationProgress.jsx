import { useEffect, useState, useRef } from "react";
import { Progress } from "antd";
import {
  SettingOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";

import { BenefitsWorkFlowSteps } from "../../../data/WorkFlowSteps";
import { stepColors } from "../../../utils/tools";

const TOTAL_STEPS = 4;
const RUNNING_STEP_PROGRESS_RATE = 0.25;

// Parse API duration: "2:12s", "1.00s", "12s"
const parseDuration = (duration) => {
  if (!duration) return 0;

  const value = String(duration).replace(/s$/i, "").trim();

  if (value.includes(":")) {
    const [minutes, seconds] = value.split(":").map(Number);
    return (minutes * 60 + seconds) * 1000;
  }

  return (parseFloat(value) || 0) * 1000;
};

const AutomationProgress = ({
  runId,
  elapsedTime = 0,
  workflowStatus = null,
}) => {
  const [frozenValues, setFrozenValues] = useState(null);

  // Preserve the last valid progress before an error.
  const lastLiveProgress = useRef({
    percent: 0,
    elapsedTime: 0,
    stepPercentages: [0, 0, 0, 0],
  });

  // API execution must be started before displaying progress.
  const apiHasStarted =
    runId > 0 &&
    workflowStatus !== null &&
    workflowStatus.status !== "waiting";

  // Get four API steps in the correct order.
  const steps = Array.from({ length: TOTAL_STEPS }, (_, index) => {
    const stepKey = `step${index + 1}`;

    return (
      workflowStatus?.steps?.[stepKey] || {
        status: "waiting",
        duration: "",
      }
    );
  });

  // Detect workflow errors.
  const hasStepError = steps.some(
    (step) => step.status === "query"
  );

  const hasError = workflowStatus?.status === "query" || hasStepError;
  // const isCompleted = workflowStatus?.status === "completed";
  const isCompleted =
  workflowStatus?.status === "completed" ||
  (steps.length === TOTAL_STEPS &&
    steps.every((step) => step.status === "completed"));

  // Do not allow elapsed time before API startup.
  const safeElapsedTime = apiHasStarted
    ? Math.max(0, Number(elapsedTime) || 0)
    : 0;

  // Count completed steps.
  const completedCount = steps.filter(
    (step) => step.status === "completed"
  ).length;

  // Calculate actual completed step durations.
  const completedDuration = steps.reduce((total, step) => {
    return step.status === "completed"
      ? total + parseDuration(step.duration)
      : total;
  }, 0);

  // Current running step elapsed time.
  const currentStepElapsed = Math.max(
    0,
    safeElapsedTime - completedDuration
  );

  // Calculate individual step progress.
  const stepPercentages = steps.map((step) => {
    if (isCompleted || step.status === "completed") {
      return 100;
    }

    if (!apiHasStarted) {
      return 0;
    }

    if (step.status === "running") {
      return Math.min(
        90,
        Math.max(
          1,
          Math.round(
            (currentStepElapsed / 1000) *
              RUNNING_STEP_PROGRESS_RATE
          )
        )
      );
    }

    return 0;
  });

  // Find currently running step.
  const runningStepIndex = steps.findIndex(
    (step) => step.status === "running"
  );

  // Calculate overall percentage.
  const runningStepProgress =
    runningStepIndex !== -1
      ? stepPercentages[runningStepIndex] * 0.25
      : 0;

  const calculatedPercent = isCompleted
    ? 100
    : completedCount * 25 + runningStepProgress;

    // console.log("Time",workflowStatus)

  // Reset all frozen values for a new run.
  useEffect(() => {
    setFrozenValues(null);

    lastLiveProgress.current = {
      percent: 0,
      elapsedTime: 0,
      stepPercentages: [0, 0, 0, 0],
    };
  }, [runId]);

  // Store the latest valid percentage, timer and step progress.
  useEffect(() => {
    // if (apiHasStarted && !hasError) {
    if (apiHasStarted && !hasError && !isCompleted) {
      lastLiveProgress.current = {
        percent: Math.round(calculatedPercent),
        elapsedTime: safeElapsedTime,
        stepPercentages: [...stepPercentages],
      };
    }
  }, [
    apiHasStarted,
    hasError,
    calculatedPercent,
    safeElapsedTime,
  ]);

  // Freeze values when an error occurs.
  // useEffect(() => {
  //   if (hasError && frozenValues === null) {
  //     setFrozenValues({
  //       percent: lastLiveProgress.current.percent,
  //       elapsedTime: lastLiveProgress.current.elapsedTime,
  //       stepPercentages: [
  //         ...lastLiveProgress.current.stepPercentages,
  //       ],
  //     });
  //   }
  // }, [hasError, frozenValues]);

  useEffect(() => {
    if ((hasError || isCompleted) && frozenValues === null) {
      setFrozenValues({
        percent: isCompleted
          ? 100
          : lastLiveProgress.current.percent,

        elapsedTime: lastLiveProgress.current.elapsedTime,

        stepPercentages: isCompleted
          ? [100, 100, 100, 100]
          : [...lastLiveProgress.current.stepPercentages],
      });
    }
  }, [hasError, isCompleted, frozenValues]);

  // Display frozen or live elapsed time.
  // const displayedElapsedTime = !apiHasStarted
  //   ? 0
  //   : hasError
  //     ? frozenValues?.elapsedTime ??
  //       lastLiveProgress.current.elapsedTime
  //     : safeElapsedTime;
  // Display frozen or live elapsed time.
const displayedElapsedTime =
  !apiHasStarted
    ? 0
    : hasError || isCompleted
      ? frozenValues?.elapsedTime ??
        lastLiveProgress.current.elapsedTime
      : safeElapsedTime;

  // Display frozen or live percentage.
  const displayedPercent = !apiHasStarted
    ? 0
    : hasError
      ? frozenValues?.percent ??
        lastLiveProgress.current.percent
      : Math.round(calculatedPercent);

  // Format elapsed time.
  const elapsedSeconds = Math.floor(
    displayedElapsedTime / 1000
  );

  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;

  const formattedTime = `${String(minutes).padStart(
    2,
    "0"
  )}:${String(seconds).padStart(2, "0")}`;

  return (
    <div className="automation-card card">
      <div className="icon-badge">
        <SettingOutlined className="gear-icon" />
      </div>

      <div className="progress-content">
        <h3 className="common-title-primary progress-title">
          Agentic Automation Progress
        </h3>

        <div className="workflow-progress">
          {BenefitsWorkFlowSteps.slice(0, TOTAL_STEPS).map(
            (step, index) => (
              <div
                key={step.id}
                className="workflow-progress-segment"
                style={{
                  flex: "1 1 0",
                  minWidth: 0,
                }}
              >
                <Progress
                  percent={
                    hasError && apiHasStarted
                      ? 100
                      : stepPercentages[index] ?? 0
                  }
                  showInfo={false}
                  strokeColor={
                    hasError ? "#EF4444" : stepColors[index]
                  }
                  railColor="#e2e8f0"
                  size={{ height: 8 }}
                  strokeLinecap="round"
                  status={hasError ? "exception" : "normal"}
                />
              </div>
            )
          )}
        </div>

        <div className="progress-stats">
          <span
            className="stat-value-22"
            style={hasError ? { color: "#EF4444" } : undefined}
          >
            {displayedPercent}%
          </span>

          <div className="estimated-time-container">
            <ClockCircleOutlined
              className="time-icon"
              style={hasError ? { color: "#EF4444" } : undefined}
            />

            <div className="time-text-group">
              <span className="time-label">ELAPSED TIME</span>

              <span
                className="time-value"
                style={hasError ? { color: "#EF4444" } : undefined}
              >
                {formattedTime}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutomationProgress;
