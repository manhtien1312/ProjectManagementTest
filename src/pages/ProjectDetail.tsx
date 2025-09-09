import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Calendar, Clock, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import { Project, Task, CreateTaskData } from '../types';
import { projectsApi, tasksApi } from '../services/api';
import { TaskModal } from '../components/TaskModal';

export const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);

  useEffect(() => {
    if (id) {
      loadProjectData();
    }
  }, [id]);

  const loadProjectData = async () => {
    if (!id) return;
    
    try {
      const [projectData, tasksData] = await Promise.all([
        projectsApi.getById(id),
        tasksApi.getByProjectId(id),
      ]);
      setProject(projectData);
      setTasks(tasksData);
    } catch (error) {
      console.error('Failed to load project data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (data: CreateTaskData) => {
    await tasksApi.create(data);
    await loadProjectData();
  };

  const handleToggleTask = async (taskId: string, completed: boolean) => {
    try {
      await tasksApi.update(taskId, { completed });
      await loadProjectData();
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksApi.delete(taskId);
        await loadProjectData();
      } catch (error) {
        console.error('Failed to delete task:', error);
      }
    }
  };

  const getWeeklyReport = () => {
    const now = new Date();
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
    const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);

    const weeklyTasks = tasks.filter(task => {
      const taskDate = new Date(task.created_at);
      return taskDate >= weekStart && taskDate <= weekEnd;
    });

    const completedThisWeek = weeklyTasks.filter(task => task.completed).length;
    const totalThisWeek = weeklyTasks.length;

    return { completedThisWeek, totalThisWeek, weeklyTasks };
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Project not found</h2>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            Back to projects
          </Link>
        </div>
      </div>
    );
  }

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  
  const { completedThisWeek, totalThisWeek } = getWeeklyReport();
  const weeklyCompletionRate = totalThisWeek > 0 ? (completedThisWeek / totalThisWeek) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Link
            to="/"
            className="p-2 text-gray-600 hover:bg-white/50 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">{project.name}</h1>
            <div className="flex items-center gap-6 text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar size={16} />
                <span>Started {formatDate(project.start_day)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} />
                <span>{project.estimated_time} hours estimated</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Progress Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Overall Progress</h3>
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Completed</span>
                <span>{completedTasks}/{totalTasks} tasks</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${completionRate}%` }}
                ></div>
              </div>
              <div className="text-right text-sm text-gray-600 mt-1">
                {Math.round(completionRate)}%
              </div>
            </div>
          </div>

          {/* Weekly Report Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">This Week</h3>
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Weekly Progress</span>
                <span>{completedThisWeek}/{totalThisWeek} tasks</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${weeklyCompletionRate}%` }}
                ></div>
              </div>
              <div className="text-right text-sm text-gray-600 mt-1">
                {Math.round(weeklyCompletionRate)}%
              </div>
            </div>
          </div>

          {/* Add Task Card */}
          <div className="bg-gradient-to-br from-green-600 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-4">Add New Task</h3>
            <button
              onClick={() => setShowTaskModal(true)}
              className="flex items-center gap-2 w-full py-3 px-4 bg-white/20 hover:bg-white/30 rounded-lg transition-colors font-medium"
            >
              <Plus size={20} />
              Create Task
            </button>
          </div>
        </div>

        {/* Tasks List */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-2xl font-semibold text-gray-800">Tasks</h2>
          </div>
          
          {tasks.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus size={24} className="text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No tasks yet</h3>
              <p className="text-gray-500 mb-6">Add your first task to get started</p>
              <button
                onClick={() => setShowTaskModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200"
              >
                Create Task
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {tasks.map((task) => (
                <div key={task.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <button
                        onClick={() => handleToggleTask(task.id, !task.completed)}
                        className={`mt-1 transition-colors ${
                          task.completed ? 'text-green-500' : 'text-gray-400 hover:text-green-500'
                        }`}
                      >
                        {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                      </button>
                      <div className="flex-1">
                        <h3 className={`font-medium ${
                          task.completed ? 'line-through text-gray-500' : 'text-gray-800'
                        }`}>
                          {task.name}
                        </h3>
                        {task.description && (
                          <p className="text-gray-600 mt-1 text-sm">{task.description}</p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span>Created {formatDate(task.created_at)}</span>
                          {task.due_date && (
                            <span>Due {formatDate(task.due_date)}</span>
                          )}
                          {task.completed_at && (
                            <span>Completed {formatDate(task.completed_at)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-4"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        onSubmit={handleCreateTask}
        projectId={id!}
      />
    </div>
  );
};