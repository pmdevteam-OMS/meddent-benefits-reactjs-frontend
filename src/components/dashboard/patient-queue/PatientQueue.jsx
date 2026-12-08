import { ArrowRight, MoreVertical } from "lucide-react";
import QueueData from "../../../data/QueueData";
import { TOTAL_STEPS } from "../../../utils/tools";

export default function PatientQueue({
  runningPatient,
  runId,
  currentStep = 0,
  processStatus = "waiting",
  workflowStatus = null,
  activeScreen = "benefits",
}) {
  const apiRequestId = workflowStatus?.requestId;
  const apiCurrentStep = workflowStatus?.currentStep;
  const apiStatus = workflowStatus?.status;
  const apiUpdatedAt = workflowStatus?.updatedAt?.trim() || "-";
  const isBenefitsScreen = activeScreen === "benefits";

  const apiHasStarted =
    runId > 0 &&
    workflowStatus !== null &&
    workflowStatus?.status !== "waiting";

  const queuePatients = QueueData.map((item) => {
    const isApiPatient =
      apiRequestId != null &&
      String(item.id) === String(apiRequestId);

    const isRunningPatient =
      runningPatient &&
      String(item.id) === String(runningPatient.value);

    if (isApiPatient) {
      const normalizedStatus =
        apiStatus?.toLowerCase() === "error"
          ? "Query"
          : apiStatus
            ? apiStatus.charAt(0).toUpperCase() + apiStatus.slice(1)
            : item.status;

      const stepNumber = apiCurrentStep || currentStep || 0;

      return {
        ...item,
        status: normalizedStatus,
        statusType: apiStatus === "error" ? "query" : apiStatus || item.statusType,
        step: stepNumber > 0 ? `Step ${stepNumber}` : "-",
        updated: apiUpdatedAt,
      };
    }

    // Show the selected patient while waiting for the API response.
    if (isRunningPatient) {
      if (!apiHasStarted) {
        return {
          ...item,
          status: "Waiting",
          statusType: "waiting",
          step: "-",
          updated: "-",
        };
      }

      const isCompleted = apiStatus === "completed" || processStatus === "completed";
      const isError = apiStatus === "query" || processStatus === "query";

      return {
        ...item,
        status: isCompleted
          ? "Completed"
          : isError
            ? "Query"
            : "Running",
        statusType: isCompleted
          ? "completed"
          : isError
            ? "query"
            : "running",
        step: isCompleted
          ? `Step ${TOTAL_STEPS}`
          : apiCurrentStep > 0
            ? `Step ${apiCurrentStep}`
            : "-",
        updated: apiUpdatedAt?.trim() || "-",
      };
    }

    return item;
  });

  // console.log("apiUpdatedAt=====>>", apiUpdatedAt);
  // console.log("workflowStatus=====>>", workflowStatus);
  // console.log("queuePatients=====>>", queuePatients);

  return (
    <div className="card">
      <div className="queue-header">
        <div className="queue-title-row">
          <div className="queue-title-wrapper">
            <h3 className="common-title-primary">
              Patient Process Queue
            </h3>

            <span className="queue-step-counter">
              {apiHasStarted
                ? apiCurrentStep ?? currentStep ?? 0
                : 0} / {TOTAL_STEPS}
            </span>
          </div>

          <a
            href="#"
            className="view-all-link"
            onClick={(event) => event.preventDefault()}
          >
            View All
            <ArrowRight size={14} />
          </a>
        </div>
      </div>

      <div
        className={`queue-table-container ${isBenefitsScreen ? "" : "benefits-queue-container"
          }`}
      >
        <table className="queue-table">
          <thead>
            <tr>
              <th className="th-sno">#</th>
              <th>Patient</th>
              <th>Current Step</th>
              <th>Status</th>
              <th>Updated</th>
              <th className="th-action">Action</th>
            </tr>
          </thead>

          <tbody>
            {queuePatients.map((item) => (
              <tr key={item.id}>
                <td className="pid">{item.id}</td>

                <td>
                  <div className="patient-cell">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="p-avatar"
                    />
                    <span className="p-name">{item.name}</span>
                  </div>
                </td>

                <td className="step-cell">
                  <span className={`step-dot ${item.statusType}`} />
                  {item.step}
                </td>

                <td>
                  <span className={`status-pill ${item.statusType}`}>
                    {item.status}
                  </span>
                </td>

                <td className="updated-cell">{item.updated}</td>

                <td className="action-cell">
                  <MoreVertical
                    size={14}
                    className="action-icon"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};