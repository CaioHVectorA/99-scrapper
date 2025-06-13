// API service to connect to our backend
import axios from 'axios';

// Define the base URL for API requests - Using the Vite proxy in development
const API_BASE_URL = '/api';

// Create an axios instance with the base URL
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Types based on the existing backend data structure
export interface Client {
  name: string;
  rating: number;
  reviews: number;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  level: string;
  publishedAt: string;
  timeRemaining: string;
  proposals: number;
  interested: number;
  description: string;
  client: Client;
}

export interface Proposal {
  id: number;
  nota: number;
  min: number;
  max: number;
  prazo: string;
  project_id: string;
  proposta: string;
  createdAt: string;
  project_title: string;
  project_description: string;
}

// API functions
export const fetchProjects = async (): Promise<Project[]> => {
  const response = await api.get<Project[]>('/projects');
  return response.data;
};

export const fetchProposals = async (): Promise<Proposal[]> => {
  const response = await api.get<Proposal[]>('/proposals');
  return response.data;
};

export default api;
