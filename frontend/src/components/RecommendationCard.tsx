function RecommendationCard({ index } : { index: number }) {
    return (
        <div className="recommendation-card">
            <h2>Recommendation #{index + 1}</h2>
            <p>Check out these personalized recommendations based on your interests.</p>
        </div>
    );
}

export default RecommendationCard;