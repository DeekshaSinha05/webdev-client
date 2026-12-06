"use client";
import { useEffect, useState } from "react";
import * as client from "../../(kambaz)/account/client";

type User = {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  email?: string;
  role: string;
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<User | null>(null);
  const [message, setMessage] = useState("");

  const fetchUsers = async () => {
    try {
      const users = name
        ? await client.findUsersByPartialName(name)
        : role
          ? await client.findUsersByRole(role)
          : await client.findAllUsers();

      setUsers(
        role
          ? users.filter((u: User) => u.role === role)
          : users
      );
      setMessage("");
    } catch {
      setMessage("Sign in to Kambaz to retrieve users.");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [role, name]);

  const createUser = async () => {
    try {
      await client.createUser({
        firstName: "New",
        lastName: "User",
        username: `newuser${Date.now()}`,
        password: "password123",
        section: "S101",
        role: "STUDENT",
      });
      await fetchUsers();
    } catch {
      setMessage("Sign in as ADMIN to create users.");
    }
  };

  const selectUser = async (id: string) => {
    setSelected(await client.findUserById(id));
  };

  const updateUser = async () => {
    if (!selected) return;
    try {
      await client.updateUser(selected);
      setSelected(null);
      await fetchUsers();
    } catch {
      setMessage("Unable to update user.");
    }
  };

  const deleteUser = async () => {
    if (!selected) return;
    try {
      await client.deleteUser(selected._id);
      setSelected(null);
      await fetchUsers();
    } catch {
      setMessage("Sign in as ADMIN to delete users.");
    }
  };

  return (
    <div id="wd-lab6-users" className="mb-4">
      <h3 className="text-xl font-bold">Users</h3>

      <div className="my-2 flex flex-wrap gap-2">
        <button
          className="rounded bg-blue-600 px-3 py-2 text-white"
          onClick={createUser}
        >
          + Users
        </button>

        <input
          className="rounded border p-2"
          placeholder="Search people"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <select
          className="rounded border p-2"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="STUDENT">Student</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Admin</option>
          <option value="TA">TA</option>
          <option value="USER">User</option>
        </select>
      </div>

      {message && (
        <p className="my-2 text-red-600">{message}</p>
      )}

      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Email</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td
                className="cursor-pointer p-2 text-blue-600"
                onClick={() => selectUser(user._id)}
              >
                {user.firstName} {user.lastName}
              </td>
              <td className="p-2">{user.role}</td>
              <td className="p-2">{user.email}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {selected && (
        <div className="my-3 rounded border p-3">
          <h4 className="font-bold">User Details</h4>

          <input
            className="my-2 block rounded border p-2"
            value={selected.firstName}
            onChange={(e) =>
              setSelected({
                ...selected,
                firstName: e.target.value,
              })
            }
          />

          <input
            className="my-2 block rounded border p-2"
            value={selected.lastName}
            onChange={(e) =>
              setSelected({
                ...selected,
                lastName: e.target.value,
              })
            }
          />

          <div className="flex gap-2">
            <button
              className="rounded bg-blue-600 px-3 py-2 text-white"
              onClick={updateUser}
            >
              Save
            </button>
            <button
              className="rounded bg-red-600 px-3 py-2 text-white"
              onClick={deleteUser}
            >
              Delete
            </button>
            <button
              className="rounded bg-gray-500 px-3 py-2 text-white"
              onClick={() => setSelected(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <hr />
    </div>
  );
}