import ProfileForm from "../components/ProfileForm";
import type { Profile } from "../types";

type ProfilePageProps = {
    onProfileSaved: (profile: Profile) => void;
};

function ProfilePage({ onProfileSaved }: ProfilePageProps) {
    return (
        <section className="profile-section">
            <h2>Profile</h2>
            <ProfileForm onProfileSaved={onProfileSaved} />
        </section>
    );
}

export default ProfilePage;
