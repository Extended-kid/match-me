export type User = {
    id: number;
    email: string;
};

export type Profile = {
    id: number;
    email: string;
    name: string | null;
    age: number | null;
    city: string | null;
    gender: Gender | null;
    profilePictureUrl: string | null;
    aboutMe: string | null;
    isComplete: boolean | null;
    preferredGenders: Gender[];
};

export type ProfileResponse = {
    userId: number;
    displayName: string;
    age: number | null;
    city: string | null;
    gender: string | null;
    profilePictureUrl: string | null;
    aboutMe: string | null;
    isComplete: boolean;
    preferredGenders: string[];
};

export type ProfileFormData = {
    name: string;
    age: string;
    city: string;
    gender: Gender | "";
    profilePictureUrl: string;
    preferredGenders: Gender[];
    aboutMe: string;
    locationName: string;
    locationLatitude: number | null;
    locationLongitude: number | null;
};

export type Gender = "Male" | "Female" | "Non-binary";

export type Interest = {
    id: number;
    name: string;
    category: string;
};

export type UserInterest = {
    id: number;
    name: string;
    category: string | null;
    importance: number;
    interest_type: string;
};

export type Chat = {
    id: number;
    user_one_id: number;
    user_two_id: number;
    created_at: string;
};

export type ChatData = {
    chatId: number;
    receiverUserId: number;
    lastMessage: string | null;
    lastMessageTime: string | null;
    unreadCount: number;
};

export type ChatUserData = {
    userId: number;
    userName: string;
    userPictureUrl: string | null;
    lastSeen?: string;
};

export type Message = {
    id: number;
    chat_id: number;
    sender_id: number;
    text: string;
    created_at: string;
};
export type InterestType = "own" | "wanted";

export type ConnectionRequest = {
    id: number;
    userId: number;
    declined: boolean;
};

//Todo [KAN-4]: Add more types as needed for the application, such as for messages, matches, etc.
export type Page =
    | "dashboard"
    | "recommendations"
    | "chats"
    | "interests"
    | "preferences"
    | "profile"
    | "test";

export type RelationshipStatus =
    | "own"
    | "recommended"
    | "request_sent"
    | "request_received"
    | "connected"
    | "none";

export type UserProfileCardData = {
    profile: ProfileResponse;
    interests: UserInterest[];
    relationshipStatus: RelationshipStatus;
    requestId: number | null;
};

export type UserLocation = {
    userId: number;
    name: string;
    latitude: number;
    longitude: number;
};

export type UserLocationResponse = {
    location: UserLocation;
};

export type LocationFromData = Omit<UserLocation, "userId">;
