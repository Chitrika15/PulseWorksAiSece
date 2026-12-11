
import { useEffect, useState } from "react";
import api from "../api";

const Users = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get("/api/tasks")
      .then(res => {
        const tasks = res.data;
        const userList = tasks.map(task => task.owner);
        const uniqueUsers = [...new Set(userList)];
        setUsers(uniqueUsers);
      })
      .catch(err => console.log(err));
  }, []);

  return (
    <div>
      <h2>User Module</h2>
      <p>Users assigned to tasks</p>

      <table>
        <thead>
          <tr>
            <th>S.No</th>
            <th>User Name</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user, index) => (
            <tr key={index}>
              <td>{index + 1}</td>
              <td>{user}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Users;
