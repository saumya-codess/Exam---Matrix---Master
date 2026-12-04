import axios from 'axios';

const API_URL = 'http://localhost:3000';

const createResult = async (resultData) => {
  try {
    const response = await axios.post(`${API_URL}/results`, resultData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getResultsByStudentId = async (id) => {
  const token = localStorage.getItem('token'); // Retrieve the token from localStorage
  const config = {
    headers: {
      Authorization: `Bearer ${token}`, // Add the token to the Authorization header
    },
  }; 

  const response = await axios.get(`${API_URL}/results/${id}`, config); // Send a GET request to fetch all students
  return response.data; // Return the response data
};

export {
  createResult,
  getResultsByStudentId
};










