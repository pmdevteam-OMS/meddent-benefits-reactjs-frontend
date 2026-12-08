export const notifications = [];

export const pushErrorNotification = (data) => {
  const notification = {
    id: `${data.requestId}`,
    patientName: data.requestPatientName || "Unknown Patient",
    patientId: String(data.requestId || ""),
    title:
      data.steps?.[`step${data.currentStep}`]?.name ||
      "Benefits Automation Error",
    message: `${data.error?.message || "Benefits automation failed"}`,
    time: new Date().toLocaleTimeString(),
  };

  notifications.unshift(notification);

  console.log("[NOTIFICATION] Added:", notification);

  return notification;
};