import { Modal } from "antd";
import { LogOut } from "lucide-react";

const LogoutConfirm = ({ open, onCancel, onConfirm }) => {
    return (
        <Modal
            open={open}
            onCancel={onCancel}
            onOk={onConfirm}
            title={
                <span className="logout-modal-title">
                    <LogOut size={20} />
                    Confirm Logout
                </span>
            }
            okText="Logout"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
            centered
            destroyOnHidden
        >
            <p>Are you sure you want to log out of your account?</p>
            <p className="logout-modal-description">
                You may need to sign in again to access the dashboard.
            </p>
        </Modal>
    );
};

export default LogoutConfirm;