import { useState } from "react";
import "./App.css";
import UsersList from "./components/UsersList.jsx";
import AddUserForm from "./components/AddUserForm.jsx";

function App() {
  return (
    <>
      <div className="App">
        <h1>Welcome Back</h1>
        <AddUserForm></AddUserForm>
        <hr />
        <UsersList></UsersList>
      </div>
    </>
  );
}

export default App;
