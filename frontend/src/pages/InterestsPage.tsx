import InterestSection from "../components/InterestSection";

function InterestsPage() {
    return (
        <InterestSection
            title="Your interests"
            description="Based on this questionnaire, you will be recommended to other users."
            interestType="own"
            submitText="Add Interest"
        />
    );
}

export default InterestsPage;
