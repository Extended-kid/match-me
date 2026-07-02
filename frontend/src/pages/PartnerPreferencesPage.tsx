import InterestSection from "../components/InterestSection";

function PartnerPreferencesPage() {
    return (
        <InterestSection
            title="Partner preferences"
            description="Based on this questionnaire, we will recommend other users to you."
            interestType="wanted"
            submitText="Add Preference"
        />
    );
}

export default PartnerPreferencesPage;
