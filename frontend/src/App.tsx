import "./App.css";
import UserList from "./components/UserList";
import ProfileForm from "./components/ProfileForm";
import LoginForm from "./components/LoginForm";

function App() {
  return (
    <main>
      <h1>Match Me</h1>
      <LoginForm />
      <ProfileForm />
      <UserList />
    </main>
  );
}

export default App;