import axios from "axios";
import accidentData from "./accident.json"; // Pre-stored JSON file

// Base URL of your Laravel API
const API_BASE_URL = "http://localhost:8000/api"; // replace with your Laravel API URL

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Generic GET with fallback
export const getData = async (endpoint) => {
  try {
    const response = await api.get(endpoint);
    return response.data;
  } catch (error) {
    console.warn("GET Error: Server offline. Using local data.", error);
    // Return pre-stored JSON for a specific endpoint
    if (endpoint === "/accidents") {
      return accidentData; // fallback
    }
    return { success: false, message: "Server connection failed." };
  }
};

// Generic POST
export const postData = async (endpoint, payload) => {
  try {
    const response = await api.post(endpoint, payload);
    return response.data;
  } catch (error) {
    console.error("POST Error:", error);
    return { success: false, message: "Server connection failed." };
  }
};

// Generic PUT
export const putData = async (endpoint, payload) => {
  try {
    const response = await api.put(endpoint, payload);
    return response.data;
  } catch (error) {
    console.error("PUT Error:", error);
    return { success: false, message: "Server connection failed." };
  }
};

// Generic DELETE
export const deleteData = async (endpoint, payload) => {
  try {
    const response = await api.delete(endpoint, { data: payload });
    return response.data;
  } catch (error) {
    console.error("DELETE Error:", error);
    return { success: false, message: "Server connection failed." };
  }
};
