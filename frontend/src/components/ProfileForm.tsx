import { SyntheticEvent, useState, useEffect } from "react";
import { API_URL } from "../api";
import { Profile } from "../types";

type ProfileFormProps = {
    profile: Profile | null;
    onProfileSaved: (profile: Profile) => void;
};

function ProfileForm({ profile, onProfileSaved }: ProfileFormProps) {
    const [name, setName] = useState(profile?.name ?? "");
    const [age, setAge] = useState(profile?.age?.toString() ?? "");
    const [city, setCity] = useState(profile?.city ?? "");
    const [gender, setGender] = useState(profile?.gender ?? "");
    const [aboutMe, setAboutMe] = useState(profile?.aboutMe ?? "");
    const [message, setMessage] = useState("");
    const [profilePictureUrl, setProfilePictureUrl] = useState(
        profile?.profilePictureUrl ?? "",
    );

    useEffect(() => {
        setName(profile?.name ?? "");
        setAge(
            profile?.age !== null && profile?.age !== undefined
                ? String(profile.age)
                : "",
        );
        setCity(profile?.city ?? "");
        setGender(profile?.gender ?? "");
        setAboutMe(profile?.aboutMe ?? "");
        setMessage("");
        setProfilePictureUrl(profile?.profilePictureUrl ?? "");
    }, [profile]);

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            const response = await fetch(`${API_URL}/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    name: name.trim() || null,
                    age: age ? Number(age) : null,
                    city: city.trim() || null,
                    gender: gender || null,
                    profilePictureUrl: profilePictureUrl.trim() || null,
                    aboutMe: aboutMe.trim() || null,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Failed to update profile");
                return;
            }

            setMessage("Profile updated!");
            onProfileSaved(data.profile);
        } catch (error) {
            console.error("Profile request failed:", error);
            setMessage("Request failed. Check console.");
        }
    }

    return (
        <section className="profile-form">
            <h2>Complete profile</h2>

            <form onSubmit={handleSubmit}>
                <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Name"
                />

                <input
                    value={age}
                    onChange={(event) => setAge(event.target.value)}
                    placeholder="Age"
                    type="number"
                />

                <input
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="City"
                />

                <select
                    value={gender}
                    onChange={(event) => setGender(event.target.value)}
                >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                </select>

                <input
                    value={profilePictureUrl}
                    onChange={(event) =>
                        setProfilePictureUrl(event.target.value)
                    }
                    placeholder="Profile picture URL"
                    type="url"
                />

                <textarea
                    value={aboutMe}
                    onChange={(event) => setAboutMe(event.target.value)}
                    placeholder="About me"
                />

                <button type="submit">Save profile</button>
                <p className="form-message">{message}</p>
            </form>
        </section>
    );
}

export default ProfileForm;
