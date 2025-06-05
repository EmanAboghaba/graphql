import React from "react";
import "./UsersList.css";
import { useQuery, gql } from "@apollo/client";
export const GET_USERS_QUERY = gql`
  query GetUsers {
    users {
      id
      firstName
      email
      age
      company {
        id
        name
        slogan
      }
    }
  }
`;

function UsersList() {
  const { loading, error, data } = useQuery(GET_USERS_QUERY);

  if (loading) return <p>Loading users...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div className="users-list-container">
      {" "}
      <h2>Users List</h2>
      {data.users && data.users.length > 0 ? (
        <ul>
          {data.users.map((user) => (
            <li key={user.id}>
              <strong>{user.firstName}</strong> ({user.email}, {user.age} years
              old)
              {user.company && (
                <span>
                  {" "}
                  - Works at {user.company.name} ({user.company.slogan})
                </span>
              )}
              {!user.company && <span> - No company assigned</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p>No users found.</p>
      )}
    </div>
  );
}

export default UsersList;
