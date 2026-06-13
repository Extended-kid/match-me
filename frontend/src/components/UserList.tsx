import { useEffect, useState } from "react";

type User = {
  id: number;
  name: string;
  profilePictureUrl: string | null;
  age: number;
  city: string;
};

function UserList() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    async function loadUsers() {
      const response = await fetch("http://localhost:3000/users");
      const data: User[] = await response.json();

      setUsers(data);
    }

    loadUsers();
  }, []);

  return (
    <section className="users-section">
        <h2>Users</h2>

        <div className="users-list">
        {users.map((user) => (
            <div className="user-card" key={user.id}>
            <div className="user-avatar">
                {user.profilePictureUrl ? "🖼️" : "👤"}
            </div>
            <p className="user-name">{user.name}</p>
            <p className="user-age">{user.age} years old</p>
            <p className="user-city">{user.city}</p>
            </div>
        ))}
        </div>
    </section>
    );
}

export default UserList;