import IncomingRequestsList from "../components/connection-components/IncomingRequestsList";
import SentRequestsList from "../components/connection-components/SentRequestsList";
import { useEffect, useState, useMemo } from "react";
import { API_URL } from "../api";
import ProfileAvatar from "../components/profile-components/ProfileAvatar";
import { useModal } from "../context/ModalProvider";
import UserProfileModal from "../components/profile-components/UserProfileModal";

type DashboardProps = {
    connectionsUpdateTrigger: number;
};

type FriendCard = {
    userId: number;
    name: string;
    profilePictureUrl: string | null;
};

function Dashboard({ connectionsUpdateTrigger }: DashboardProps) {
    const [friends, setFriends] = useState<FriendCard[]>([]);
    const [page, setPage] = useState(0);
    const [profileUserId, setProfileUserId] = useState<number | null>(null);
    const [cardsPerPage, setCardsPerPage] = useState(() =>
        window.innerWidth <= 640 ? 2 : 8,
    );
    const { openProfileModal } = useModal();

    const totalPages = Math.ceil(friends.length / cardsPerPage);

    function handleOpenModal(userId: number) {
        setProfileUserId(userId);
    }

    useEffect(() => {
        async function loadFriends() {
            const connectionsResponse = await fetch(`${API_URL}/connections`, {
                credentials: "include",
            });
            if (!connectionsResponse.ok) return;

            const connectionsData = await connectionsResponse.json();

            const friendCards = await Promise.all(
                (connectionsData.connectedUsers ?? []).map(
                    async (userId: number) => {
                        const userResponse = await fetch(
                            `${API_URL}/users/${userId}`,
                            {
                                credentials: "include",
                            },
                        );
                        if (!userResponse.ok) return null;

                        const userData = await userResponse.json();
                        return {
                            userId,
                            name: userData.user?.displayName ?? "?",
                            profilePictureUrl:
                                userData.user?.profilePictureUrl ?? null,
                        } as FriendCard;
                    },
                ),
            );

            setFriends(
                friendCards.filter(
                    (friend): friend is FriendCard => friend !== null,
                ),
            );
        }

        loadFriends();
    }, [connectionsUpdateTrigger]);

    useEffect(() => {
        function handleResize() {
            setCardsPerPage(window.innerWidth <= 640 ? 2 : 8);
        }
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        if (totalPages === 0) {
            setPage(0);
            return;
        }
        if (page > totalPages - 1) {
            setPage(totalPages - 1);
        }
    }, [page, totalPages]);

    const visibleFriends = useMemo(() => {
        const start = page * cardsPerPage;
        return friends.slice(start, start + cardsPerPage);
    }, [friends, page, cardsPerPage]);

    return (
        <section className="dashboard">
            <h3>Friends</h3>

            <div className="friends-carousel-wrapper">
                <button
                    type="button"
                    className="carousel-arrow"
                    onClick={() => setPage((previousPage) => previousPage - 1)}
                    disabled={page === 0}
                >
                    ‹
                </button>

                <div className="friends-carousel">
                    {visibleFriends.map((friend) => (
                        <button
                            key={friend.userId}
                            type="button"
                            className="dashboard-friend-card"
                            onClick={() => openProfileModal(friend.userId)}
                        >
                            <ProfileAvatar
                                userName={friend.name}
                                userPictureUrl={friend.profilePictureUrl}
                                className="dashboard-friend-avatar"
                            />
                            <span className="dashboard-friend-name">
                                {friend.name}
                            </span>
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    className="carousel-arrow"
                    onClick={() => setPage((previousPage) => previousPage + 1)}
                    disabled={page >= totalPages - 1 || totalPages === 0}
                >
                    ›
                </button>
            </div>

            <div className="incoming-requests">
                <IncomingRequestsList
                    connectionsUpdateTrigger={connectionsUpdateTrigger}
                    onSelectUser={handleOpenModal}
                />
            </div>

            <div className="sent-requests">
                <SentRequestsList
                    connectionsUpdateTrigger={connectionsUpdateTrigger}
                    onSelectUser={handleOpenModal}
                />
            </div>
            {profileUserId !== null && (
                <UserProfileModal
                    userId={profileUserId}
                    onClose={() => setProfileUserId(null)}
                />
            )}
        </section>
    );
}

export default Dashboard;
