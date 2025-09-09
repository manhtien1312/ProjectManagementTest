export interface Project {
  id: string;
  name: string;
  start_day: string;
  estimated_time: number;
  created_at: string;
  user_id: string;
}

export interface Task {
  id: string;
  project_id: string;
  name: string;
  description: string;
  completed: boolean;
  due_date: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface CreateProjectData {
  name: string;
  start_day: string;
  estimated_time: number;
}

export interface CreateTaskData {
  project_id: string;
  name: string;
  description?: string;
  due_date?: string;
}