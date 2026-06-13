import "./App.css";
import UserList from "./components/UserList";
import ProfileForm from "./components/ProfileForm";

function App() {
  return (
    <main>
      <h1>Match Me</h1>
      <ProfileForm />
      <UserList />
    </main>
  );
}

export default App;