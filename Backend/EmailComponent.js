import React, { useState, useEffect } from 'react';
import axios from 'axios';

const EmailComponent = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get('http://localhost:3000/email');
        setUsers(response.data);
        console.log('Fetched users:', response.data); // Fixed: use response.data instead of users
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
  }, []); // Fixed: removed users.length dependency to avoid infinite re-renders

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post('http://localhost:3000/email/bulk', users);
      console.log('Users registered successfully:', response.data);
      alert(`Success! ${response.data.data.length} users registered.`);
    } catch (error) {
      console.error('Error registering users:', error);
      alert('Failed to register users. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Your form content here */}
      <button type="submit" className="bg-green-500">
        Handle Submit
      </button>
    </form>
  );
};

export default EmailComponent;
