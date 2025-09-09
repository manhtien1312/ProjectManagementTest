import { Project, Task, CreateProjectData, CreateTaskData } from '../types';
import { getAuthHeaders } from '../lib/supabase';

const API_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;

// Check if environment variables are properly configured
const checkEnvironment = () => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  if (!supabaseUrl || supabaseUrl === 'https://your-project-ref.supabase.co') {
    throw new Error('Supabase is not configured. Please click "Connect to Supabase" button to set up your database connection.');
  }
};

// Projects API
export const projectsApi = {
  async getAll(): Promise<Project[]> {
    checkEnvironment();
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE}/projects`, { headers });
    if (!response.ok) throw new Error('Failed to fetch projects');
    return response.json();
  },

  async getById(id: string): Promise<Project> {
    checkEnvironment();
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE}/projects?id=${id}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch project');
    return response.json();
  },

  async create(data: CreateProjectData): Promise<Project> {
    checkEnvironment();
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create project');
    return response.json();
  },

  async delete(id: string): Promise<void> {
    checkEnvironment();
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE}/projects?id=${id}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) throw new Error('Failed to delete project');
  },
};

// Tasks API
export const tasksApi = {
  async getByProjectId(projectId: string): Promise<Task[]> {
    checkEnvironment();
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE}/tasks?project_id=${projectId}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch tasks');
    return response.json();
  },

  async create(data: CreateTaskData): Promise<Task> {
    checkEnvironment();
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create task');
    return response.json();
  },

  async update(id: string, data: Partial<Task>): Promise<Task> {
    checkEnvironment();
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE}/tasks?id=${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update task');
    return response.json();
  },

  async delete(id: string): Promise<void> {
    checkEnvironment();
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE}/tasks?id=${id}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) throw new Error('Failed to delete task');
  },
};