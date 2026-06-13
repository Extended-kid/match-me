import "./App.css";
import UserList from "./components/UserList";
import ProfileForm from "./components/ProfileForm";
import LoginForm from "./components/LoginForm";
import LogoutButton from "./components/LogoutButton";

function App() {
  return (
    <main className="app">
      <header>
        <h1 className="app-title">Match Me</h1>
        <LogoutButton />
      </header>
      <h1>Match Me</h1>
      <LoginForm />
      <ProfileForm />
      <UserList />
    </main>
  );
}

export default App;