import { createPortal } from "react-dom";
import AuthForms from "./AuthForms";

type AuthModalProps = {
    onClose: () => void;
    onLogin: () => void;
};

function AuthModal({ onClose, onLogin }: AuthModalProps) {
    return createPortal(
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" onClick={(event) => event.stopPropagation()}>
                <button
                    type="button"
                    className="modal-close"
                    onClick={onClose}
                >
                    ×
                </button>

                <AuthForms
                    onLogin={() => {
                        onClose();
                        onLogin();
                    }}
                />
            </div>
        </div>,
        document.body,
    );
}

export default AuthModal;