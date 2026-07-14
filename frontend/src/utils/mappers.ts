import { ProfileResponse, Profile } from "../types.ts";

export function mapProfileResponseToProfile(profile: ProfileResponse): Profile {
    return {
        id: profile.userId,
        email: "",
        name: profile.displayName,
        age: profile.age,
        city: profile.city,
        gender: profile.gender,
        profilePictureUrl: profile.profilePictureUrl,
        aboutMe: profile.aboutMe,
        isComplete: profile.isComplete,
        preferredGenders: profile.preferredGenders || [],
    };
}
