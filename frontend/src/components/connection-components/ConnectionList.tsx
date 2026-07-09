import ConnectedUserPreview from "./ConnectedUserPreview";

type ConnectionListProps = {
    connectedUserIds: number[];
};

function ConnectionList({ connectedUserIds }: ConnectionListProps) {
    return (
        <div className="connection-list">
            {connectedUserIds.map((userId) => (
                <ConnectedUserPreview key={userId} userId={userId} />
            ))}
        </div>
    );
}

export default ConnectionList;
