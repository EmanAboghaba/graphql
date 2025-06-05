import React, { useState } from "react";
import { useMutation, useQuery, gql } from "@apollo/client"; // <--- Add useQuery
import { GET_USERS_QUERY } from "./UsersList.jsx";
import "./AddUserForm.css";

export const ADD_USER_MUTATION = gql`
  mutation AddUser(
    $firstName: String!
    $age: Int!
    $email: String!
    $companyId: ID
  ) {
    addUser(
      firstName: $firstName
      age: $age
      email: $email
      companyId: $companyId
    ) {
      id
      firstName
      email
      company {
        id
        name
      }
    }
  }
`;

export const GET_COMPANIES_QUERY = gql`
  query GetCompanies {
    companies {
      id
      name
    }
  }
`;

function AddUserForm() {
  const [firstName, setFirstName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [companyId, setCompanyId] = useState("");

  const [addUser, { data, loading, error }] = useMutation(ADD_USER_MUTATION, {
    refetchQueries: [{ query: GET_USERS_QUERY }],
  });

  const {
    loading: companiesLoading,
    error: companiesError,
    data: companiesData,
  } = useQuery(GET_COMPANIES_QUERY);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addUser({
        variables: {
          firstName,
          age: parseInt(age),
          email,
          companyId: companyId || null,
        },
      });

      setFirstName("");
      setAge("");
      setEmail("");
      setCompanyId("");
    } catch (err) {
      console.log("error");
    }
  };

  return (
    <div className="add-user-form-container">
      {" "}
      <h2>Add New User</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>First Name:</label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Age:</label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Company (Optional):</label>
          {companiesLoading ? (
            <p className="loading-companies-message">Loading companies...</p>
          ) : companiesError ? (
            <p className="error-message">
              Error loading companies: {companiesError.message}
            </p>
          ) : (
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
            >
              <option value="">-- Select a company --</option>
              {companiesData.companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name} (ID: {company.id})
                </option>
              ))}
            </select>
          )}
        </div>
        <button type="submit" disabled={loading || companiesLoading}>
          {loading ? "Adding..." : "Add User"}
        </button>
      </form>
      {data && (
        <p className="success-message">
          User "{data.addUser.firstName}" added successfully!
        </p>
      )}
    </div>
  );
}

export default AddUserForm;
