const API_URL = "http://localhost:3000/api/auth";

const guestView = document.getElementById("guest-view");
const userView = document.getElementById("user-view");
const helloText = document.getElementById("hello-text");
const messageEl = document.getElementById("message");

const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");
const logoutButton = document.getElementById("logout-button");

let currentUser = null;

function showGuestView() {
    currentUser = null;

    guestView.hidden = false;
    userView.hidden = true;
    helloText.textContent = "";
}

function showUserView(user) {
    currentUser = user;

    guestView.hidden = true;
    userView.hidden = false;
    helloText.textContent = `Hello, ${user.email}`;
}

function showMessage(text) {
    messageEl.textContent = text;
}

async function checkAuth() {
    const response = await fetch(`${API_URL}/me`, {
        credentials: "include",
    });

    if (!response.ok) {
        showGuestView();
        return;
    }

    const data = await response.json();

    if (data.user) {
        showUserView(data.user);
    } else {
        showGuestView();
    }
}

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
        showMessage(data.message);
        return;
    }

    showMessage(data.message);
    showUserView(data.user);
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
        showMessage(data.message);
        return;
    }

    showMessage(data.message);
    showUserView(data.user);
});

logoutButton.addEventListener("click", async () => {
    const response = await fetch(`${API_URL}/logout`, {
        method: "POST",
        credentials: "include",
    });

    const data = await response.json();

    showMessage(data.message);
    showGuestView();
});

checkAuth();
