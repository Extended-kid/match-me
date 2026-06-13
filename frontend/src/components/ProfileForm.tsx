import { SyntheticEvent, useState } from "react";
import { API_URL } from "../api";

function ProfileForm() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [city, setCity] = useState("");
  const [aboutMe, setAboutMe] = useState("");
  const [message, setMessage] = useState("");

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
                    name,
                    age: age ? Number(age) : null,
                    city,
                    profilePictureUrl: null,
                    aboutMe,
                }),
            });

            const data = await response.json();

            console.log("Profile response:", response.status, data);

            if (!response.ok) {
                setMessage(data.message || "Failed to update profile");
                return;
            }

            setMessage("Profile updated!");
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