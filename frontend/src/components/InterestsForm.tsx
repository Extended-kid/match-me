import InterestSection from "./InterestSection";

function InterestsForm() {
    return (
        <>
            <InterestSection
                title="Your Interests"
                description="Based on this questionnaire, you will be recommended to other users."
                interestType="own"
                submitText="Add Interest"
            />

            <InterestSection
                title="Partner Preferences"
                description="Based on this questionnaire, we will recommend other users to you."
                interestType="wanted"
                submitText="Add Preference"
            />
        </>
    );
}

export default InterestsForm;
