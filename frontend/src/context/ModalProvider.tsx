import { createContext, useContext, useState } from "react";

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
};

const ModalContext = createContext<ModalContextType | null>(null);

type ModalProviderProps = {
    children: React.ReactNode;
};

function ModalProvider({ children }: ModalProviderProps) {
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
                <div>
                    Profile modal for user {activeModal.userId}
                    <button type="button" onClick={closeModal}>
                        Close
                    </button>
                </div>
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
