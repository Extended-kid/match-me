import ConnectedUserPreview from "./ConnectedUserPreview"

type ConnectionListProps = {
    connectedUserIds: number[]
}


function ConnectionList({connectedUserIds}: ConnectionListProps) {
    return (
        <div className="connection-list">
            {connectedUserIds.map((userId) => (
                <ConnectedUserPreview userId={userId} />
            ))}
        </div>
    )
}