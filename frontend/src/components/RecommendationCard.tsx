type RecommendationCardProps = {
    index: number;
    onClick: () => void;
    imageUrl: string | null;
    name: string | null;
    age: number | null;
    interests: string[];
};

function RecommendationCard({ index, onClick, imageUrl, name, age, interests }: RecommendationCardProps) {
    return (
        <div className="recommendation-card" onClick={onClick} style={{ cursor: "pointer" }}>
            {imageUrl ? (
                <img className="rec-card-avatar" src={imageUrl} alt={name ?? "User"} />
            ) : (
                <div className="rec-card-avatar rec-card-avatar-placeholder">
                    {name?.charAt(0).toUpperCase() ?? "?"}
                </div>
            )}

            <p className="rec-card-name-age">
    {name ?? "Unknown"}, {age != null ? age : "?"}
</p>

            <div className="rec-card-interests">
                {interests.map((interest) => (
                    <span key={interest} className="rec-card-tag">{interest}</span>
                ))}
            </div>
        </div>
    );
}

export default RecommendationCard;
