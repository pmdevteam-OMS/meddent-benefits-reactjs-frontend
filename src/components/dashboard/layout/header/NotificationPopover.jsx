import { useState } from "react";
import { Bell, AlertCircle } from "lucide-react";
import { Popover } from "antd";
import { notifications } from "../../../../data/notifications";

const NotificationPopover = () => {
    const [visible, setVisible] = useState(false);
    const [readNotifications, setReadNotifications] = useState([]);

    const markAllAsRead = () => {
        setReadNotifications(notifications.map((notification) => notification.id));
    };

    const unreadCount = notifications.filter(
        (notification) => !readNotifications.includes(notification.id)
    ).length;

    const notificationContent = (
        <div className="notification-popover-content">
            <div className="notification-popover-header">
                <h3>Notifications</h3>

                <button
                    className="mark-read-btn"
                    onClick={markAllAsRead}
                >
                    Mark all as read
                </button>
            </div>

            <div className="notification-list">
                {notifications.map((notification) => {
                    const isRead = readNotifications.includes(notification.id);

                    return (
                        <div
                            className={`notification-item ${isRead ? "read" : ""}`}
                            key={notification.id}
                        >
                            <div className="notification-error-icon">
                                <AlertCircle size={17} />
                            </div>

                            <div className="notification-content">
                                <div className="notification-patient">
                                    {notification.patientName}
                                </div>

                                <h4>{notification.title}</h4>

                                <p>{notification.message}</p>

                                <span className="notification-time">
                                    {notification.time}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="notification-footer">
                <button onClick={() => setVisible(false)}>
                    View all notifications
                </button>
            </div>
        </div>
    );

    return (
        <Popover
            content={notificationContent}
            trigger="click"
            placement="bottomRight"
            arrow
            open={visible}
            onOpenChange={setVisible}
        >
            <button
                className="notification-btn"
                aria-label="Notifications"
            >
                <Bell size={18} className="notification-icon" />

                {unreadCount > 0 && (
                    <span className="badge">{unreadCount}</span>
                )}
            </button>
        </Popover>
    );
};

export default NotificationPopover;