import { Modal, Button } from "antd";
import { AlertCircle } from "lucide-react";

export default function ErrorDetailsModal({
    open,
    errorDetails,
    onClose,
}) {
    // console.log("ErrorDetailsModal errorDetails:", errorDetails);
    const patientName = errorDetails?.requestPatientName || "Unknown Patient";

    const errorCode =  errorDetails?.error?.code;
    const errorMessage =  errorDetails?.error?.message;

    const isPatientNotFound = errorCode === "PATIENT_VALIDATION_ERROR";
    const isManualStep2Error = errorCode === "Step 2 failed for Patient ID";

    const patientNotFoundMessage = "The patient could not be found. Please verify the patient ID and name, then try again.";
    const workflowErrorMessage = "Step 2 failed: Unable to verify patient details with the payer portal. Please try again.";

    const finalErrorMessage = isPatientNotFound
        ? patientNotFoundMessage
        : isManualStep2Error
            ? workflowErrorMessage
            : errorMessage ||
            "We couldn't process this patient. Please try again.";

    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            centered
            width={400}
            closable={false}
            destroyOnHidden
            className="modern-error-modal"
        >
            <div className="error-modal-content">
                <div className="error-icon-wrapper">
                    <AlertCircle size={25} />
                </div>

                <h2>Oops! Something went wrong</h2>

                <p className="error-patient-name">
                    Patient: <strong>{patientName}</strong>
                </p>

                <p className="error-message">{finalErrorMessage}</p>

                <Button
                    type="primary"
                    danger
                    block
                    size="large"
                    onClick={onClose}
                >
                    Got it
                </Button>
            </div>
        </Modal>
    );
};