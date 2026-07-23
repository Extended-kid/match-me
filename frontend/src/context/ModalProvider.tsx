import { createContext, useContext, useState } from "react";
import UserProfileModal from "../components/profile-components/UserProfileModal";

type ActiveModal =
    | {
          type: "profile";
          userId: number;
      }
    | {
          type: null;
      };

type ModalContextType = {
    openProfileModal: (userId: number) => void;
    closeModal: () => void;
    onMessage?: (chatId: number) => void;
};

const ModalContext = createContext<ModalContextType | null>(null);

type ModalProviderProps = {
    children: React.ReactNode;
    onMessage?: (chatId: number) => void;
};

function ModalProvider({ children, onMessage }: ModalProviderProps) {
    const [activeModal, setActiveModal] = useState<ActiveModal>({
        type: null,
    });

    function openProfileModal(userId: number) {
        setActiveModal({
            type: "profile",
            userId,
        });
    }

    function closeModal() {
        setActiveModal({
            type: null,
        });
    }

    return (
        <ModalContext.Provider value={{ openProfileModal, closeModal }}>
            {children}

            {activeModal.type === "profile" && (
                <UserProfileModal
                    userId={activeModal.userId}
                    onClose={closeModal}
                    onMessage={onMessage}
                />
            )}
        </ModalContext.Provider>
    );
}

export function useModal() {
    const context = useContext(ModalContext);

    if (!context) {
        throw new Error("useModal must be used inside ModalProvider");
    }

    return context;
}

export default ModalProvider;
