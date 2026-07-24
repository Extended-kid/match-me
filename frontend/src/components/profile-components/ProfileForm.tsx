import { SyntheticEvent, useState, useEffect, ChangeEvent } from "react";
import { API_URL } from "../../api";
import { Gender, Profile, ProfileFormData, UserLocation } from "../../types";
import { from } from "node:stream/iter";

type ProfileFormProps = {
    profile: Profile | null;
    userLocation: UserLocation | null;
    onProfileSaved: (profile: Profile) => void;
};

type GeolocationPosition = {
    latitude: number;
    longitude: number;
    accuracy: number;
};

function ProfileForm({
    profile,
    userLocation,
    onProfileSaved,
}: ProfileFormProps) {
    const [message, setMessage] = useState("");

    const [formData, setFormData] = useState<ProfileFormData>({
        name: profile?.name ?? "",
        age: profile?.age?.toString() ?? "",
        city: profile?.city ?? "",
        gender: profile?.gender ?? "",
        profilePictureUrl: profile?.profilePictureUrl ?? "",
        preferredGenders: profile?.preferredGenders ?? [],
        aboutMe: profile?.aboutMe ?? "",
        locationName: "",
        locationLatitude: null,
        locationLongitude: null,
    });

    const isLatitudeInvalid =
        formData.locationLatitude === null ||
        formData.locationLatitude < -90 ||
        formData.locationLatitude > 90;

    const isLongitudeInvalid =
        formData.locationLongitude === null ||
        formData.locationLongitude < -180 ||
        formData.locationLongitude > 180;

    const validationRules = [
        {
            isInvalid: formData.name.trim().length === 0,
            message: "Enter your name",
        },
        {
            isInvalid:
                formData.age.trim().length === 0 || Number(formData.age) <= 0,
            message: "Enter a valid age",
        },
        {
            isInvalid: formData.city.trim().length === 0,
            message: "Enter your city",
        },
        {
            isInvalid: formData.gender === "",
            message: "Select your gender",
        },
        {
            isInvalid: formData.preferredGenders.length === 0,
            message: "Select at least one preferred gender",
        },
        {
            isInvalid: isLatitudeInvalid || isLongitudeInvalid,
            message: "Select valid location",
        },
    ];

    useEffect(() => {
        setFormData({
            name: profile?.name ?? "",
            age: profile?.age?.toString() ?? "",
            city: profile?.city ?? "",
            gender: profile?.gender ?? "",
            profilePictureUrl: profile?.profilePictureUrl ?? "",
            preferredGenders: profile?.preferredGenders ?? [],
            aboutMe: profile?.aboutMe ?? "",
            locationName: userLocation?.name ?? "",
            locationLatitude: userLocation?.latitude ?? null,
            locationLongitude: userLocation?.longitude ?? null,
        });

        setMessage("");
    }, [profile, userLocation]);

    function handleInputChange(
        event: ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
    ) {
        const { name, value } = event.currentTarget;

        setFormData((previuousData) => ({
            ...previuousData,
            [name]: value,
        }));
    }

    function handleCoordinateChange(event: ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.currentTarget;

        setFormData((previuousData) => ({
            ...previuousData,
            [name]: value === "" ? null : Number(value),
        }));
    }

    function togglePreferredGender(gender: Gender) {
        setFormData((previousData) => {
            const isSelected = previousData.preferredGenders.includes(gender);

            return {
                ...previousData,
                preferredGenders: isSelected
                    ? previousData.preferredGenders.filter(
                          (preferredGender: Gender) =>
                              preferredGender !== gender,
                      )
                    : [...previousData.preferredGenders, gender],
            };
        });
    }

    function handleGeolocationSuccess(position: any): void {
        const { latitude, longitude } = position.coords;
        console.log(latitude, longitude);

        setFormData((previousData) => ({
            ...previousData,
            locationName: "",
            locationLatitude: latitude.toFixed(3),
            locationLongitude: longitude.toFixed(3),
        }));
    }

    function handleGeolocationError(error: any): void {
        console.error(error);

        if (error.code === error.PERMISSION_DENIED) {
            setMessage("Location permission denied");
        }

        if (error.code === error.POSITION_UNAVAILABLE) {
            setMessage("Location is unavailable");
        }

        if (error.code === error.TIMEOUT) {
            setMessage("Location request timed out");
        }
    }

    async function handleUseCurrentLocation() {
        if (!navigator.geolocation) {
            setMessage("Your browser does not support geolocation");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            handleGeolocationSuccess,
            handleGeolocationError,
        );
    }

    function validateForm(): string | null {
        return validationRules.find((rule) => rule.isInvalid)?.message ?? null;
    }

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault();

        const validationMessage = validateForm();

        if (validationMessage) {
            setMessage(validationMessage);
            return;
        }

        try {
            const profileResponse = await fetch(`${API_URL}/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    name: formData.name.trim() || null,
                    age: formData.age ? Number(formData.age) : null,
                    city: formData.city.trim() || null,
                    gender: formData.gender || null,
                    profilePictureUrl:
                        formData.profilePictureUrl.trim() || null,
                    aboutMe: formData.aboutMe.trim() || null,
                    preferredGenders: formData.preferredGenders,
                }),
            });

            const profileData = await profileResponse.json();

            if (!profileResponse.ok) {
                setMessage(profileData.message || "Failed to update profile");
                return;
            }

            const locationResponse = await fetch(`${API_URL}/locations/`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    name: formData.locationName.trim(),
                    latitude: formData.locationLatitude,
                    longitude: formData.locationLongitude,
                }),
            });

            const locationData = await locationResponse.json();
            if (!locationResponse.ok) {
                setMessage(locationData.message || "Failed to update profile");
                return;
            }

            setMessage("Profile updated!");
            onProfileSaved(profileData.profile);
        } catch (error) {
            console.error("Profile request failed:", error);
            setMessage("Request failed. Check console.");
        }
    }

    return (
        <section className="profile-form">
            <h2>Complete profile</h2>

            <form onSubmit={handleSubmit} className="profile-form-container">
                <section className="profile-form-profile-fields">
                    <h4 className="profile-form-title">profile</h4>
                    <input
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Name"
                    />

                    <input
                        name="age"
                        value={formData.age}
                        onChange={handleInputChange}

                        placeholder="Age"
                        type="number"
                    />

                    <input
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="City"
                    />

                    <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                    >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Non-binary">Non-binary</option>
                    </select>

                    <input
                        name="profilePictureUrl"
                        value={formData.profilePictureUrl}
                        onChange={handleInputChange}
                        placeholder="Profile picture URL"
                        type="url"
                    />

                    <textarea
                        name="aboutMe"
                        value={formData.aboutMe}
                        onChange={handleInputChange}
                        placeholder="About me"
                    />
                </section>

                <section className="profile-form-location-fields">
                    <div className="profile-form-location-header">
                        <h4 className="profile-form-title">Location</h4>
                        <button
                            type="button"
                            className="profile-form-location-button"
                            onClick={() => handleUseCurrentLocation()}
                        >
                            Use current location
                        </button>
                    </div>

                    <input
                        name="locationName"
                        value={formData.locationName}
                        onChange={handleInputChange}
                        placeholder="Location Name"
                    />

                    <input
                        name="locationLatitude"
                        type="number"
                        value={formData.locationLatitude ?? ""}
                        onChange={handleCoordinateChange}
                        placeholder="Latitude"
                    />

                    <input
                        name="locationLongitude"
                        type="number"
                        value={formData.locationLongitude ?? ""}
                        onChange={handleCoordinateChange}
                        placeholder="Longitude"
                    />
                </section>

                <section className="profile-form-gender-fields">
                    <h4 className="profile-form-title">Gender Preference</h4>
                    <div className="profile-form-genders">
                        <label>
                            <input
                                type="checkbox"
                                name="preferredGenders"
                                value="Male"
                                checked={formData.preferredGenders.includes(
                                    "Male",
                                )}
                                onChange={() => togglePreferredGender("Male")}
                            />
                            Male
                        </label>
                        <label>
                            <input
                                type="checkbox"
                                name="preferredGenders"
                                value="Female"
                                checked={formData.preferredGenders.includes(
                                    "Female",
                                )}
                                onChange={() => togglePreferredGender("Female")}
                            />
                            Female
                        </label>
                        <label>
                            <input
                                type="checkbox"
                                name="preferredGenders"
                                value="Non-binary"
                                checked={formData.preferredGenders.includes(
                                    "Non-binary",
                                )}
                                onChange={() =>
                                    togglePreferredGender("Non-binary")
                                }
                            />
                            Non-binary
                        </label>
                    </div>
                </section>

                <div className="profile-form-submit-container">
                    <p
                        className={`form-message ${
                            message ? "form-message-visible" : ""
                        }`}
                    >
                        {message}
                    </p>
                    <button type="submit">Save profile</button>
                </div>
            </form>
        </section>
    );
}

export default ProfileForm;
