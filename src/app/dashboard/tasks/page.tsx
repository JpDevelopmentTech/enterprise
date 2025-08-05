'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  User,
  Calendar,
  Clock,
  BarChart3,
  Loader2,
  AlertCircle,
  CheckSquare,
  Circle,
  PlayCircle,
  XCircle,
  AlertTriangle,
  Bug,
  BookOpen,
  Zap,
  FileText,
  ChevronDown,
  ChevronUp,
  FolderOpen,
  Activity,
  ArrowUp,
  ArrowDown,
  Minus,
  CheckCircle,
  Eye,
  TestTube,
  Archive
} from 'lucide-react';
import { useTasks, useProjects } from '@/lib/hooks/useSupabase';
import { useAuth } from '@/components/AuthProvider';

interface TaskFormData {
  title: string;
  description: string;
  project_id: string;
  task_type: string;
  status: string;
  priority: string;
  assigned_to: string;
  due_date: string;
  estimated_hours: string;
  story_points: string;
  labels: string[];
  components: string[];
  fix_version: string;
  sprint: string;
  environment: string;
  steps_to_reproduce: string;
  acceptance_criteria: string;
  parent_task_id: string;
}

const TASK_TYPES = [
  { value: 'story', label: 'Story', icon: BookOpen, color: 'bg-green-100 text-green-600', emoji: '📖' },
  { value: 'task', label: 'Task', icon: CheckSquare, color: 'bg-blue-100 text-blue-600', emoji: '✅' },
  { value: 'bug', label: 'Bug', icon: Bug, color: 'bg-red-100 text-red-600', emoji: '🐛' },
  { value: 'epic', label: 'Epic', icon: Zap, color: 'bg-purple-100 text-purple-600', emoji: '⚡' },
  { value: 'subtask', label: 'Sub-task', icon: FileText, color: 'bg-gray-100 text-gray-600', emoji: '📄' }
];

const PRIORITIES = [
  { value: 'lowest', label: 'Lowest', color: 'bg-gray-100 text-gray-600', icon: ArrowDown, emoji: '⬇️' },
  { value: 'low', label: 'Low', color: 'bg-blue-100 text-blue-600', icon: ChevronDown, emoji: '🔽' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-600', icon: Minus, emoji: '➖' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-600', icon: ChevronUp, emoji: '🔼' },
  { value: 'highest', label: 'Highest', color: 'bg-red-100 text-red-600', icon: ArrowUp, emoji: '⬆️' },
  { value: 'critical', label: 'Critical', color: 'bg-red-200 text-red-700', icon: AlertTriangle, emoji: '🚨' },
  { value: 'blocker', label: 'Blocker', color: 'bg-red-300 text-red-800', icon: XCircle, emoji: '🚫' }
];

const STATUSES = [
  { value: 'backlog', label: 'Backlog', color: 'bg-gray-100 text-gray-600', icon: Archive, emoji: '📦' },
  { value: 'todo', label: 'To Do', color: 'bg-blue-100 text-blue-600', icon: Circle, emoji: '⭕' },
  { value: 'in_progress', label: 'In Progress', color: 'bg-yellow-100 text-yellow-600', icon: PlayCircle, emoji: '🔄' },
  { value: 'in_review', label: 'In Review', color: 'bg-purple-100 text-purple-600', icon: Eye, emoji: '👁️' },
  { value: 'testing', label: 'Testing', color: 'bg-orange-100 text-orange-600', icon: TestTube, emoji: '🧪' },
  { value: 'done', label: 'Done', color: 'bg-green-100 text-green-600', icon: CheckCircle, emoji: '✅' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-600', icon: XCircle, emoji: '❌' }
];

const STORY_POINTS = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];

export default function TasksPage() {
  const { user } = useAuth();
  const { 
    tasks, 
    loading, 
    createTask, 
    updateTask, 
    deleteTask 
  } = useTasks();
  const { projects } = useProjects();
  
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [assignedFilter, setAssignedFilter] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    project_id: '',
    task_type: 'task',
    status: 'todo',
    priority: 'medium',
    assigned_to: '',
    due_date: '',
    estimated_hours: '',
    story_points: '',
    labels: [],
    components: [],
    fix_version: '',
    sprint: '',
    environment: '',
    steps_to_reproduce: '',
    acceptance_criteria: '',
    parent_task_id: ''
  });

  // Filtrar tareas
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.task_key?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.project_name?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      const matchesProject = projectFilter === 'all' || task.project_id === projectFilter;
      const matchesType = typeFilter === 'all' || task.task_type === typeFilter;
      const matchesAssigned = assignedFilter === 'all' || 
        (assignedFilter === 'me' && task.assigned_to === user?.id) ||
        (assignedFilter === 'unassigned' && !task.assigned_to);
      
      return matchesSearch && matchesStatus && matchesPriority && matchesProject && matchesType && matchesAssigned;
    });
  }, [tasks, searchTerm, statusFilter, priorityFilter, projectFilter, typeFilter, assignedFilter, user?.id]);

  // Agrupar tareas por estado para vista Kanban
  const tasksByStatus = useMemo(() => {
    const grouped = STATUSES.reduce((acc, status) => {
      acc[status.value] = filteredTasks.filter(task => task.status === status.value);
      return acc;
    }, {} as Record<string, any[]>);
    return grouped;
  }, [filteredTasks]);

  // Estadísticas
  const stats = useMemo(() => {
    const total = tasks.length;
    const todo = tasks.filter(t => t.status === 'todo').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const done = tasks.filter(t => t.status === 'done').length;
    const overdue = tasks.filter(t => t.due_status === 'overdue').length;
    const myTasks = tasks.filter(t => t.assigned_to === user?.id).length;
    
    return { total, todo, inProgress, done, overdue, myTasks };
  }, [tasks, user?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    setError('');
    
    try {
      const taskData = {
        title: formData.title,
        description: formData.description || null,
        project_id: formData.project_id || null,
        task_type: formData.task_type,
        status: formData.status,
        priority: formData.priority,
        assigned_to: formData.assigned_to || null,
        due_date: formData.due_date || null,
        estimated_hours: formData.estimated_hours ? parseFloat(formData.estimated_hours) : null,
        story_points: formData.story_points ? parseInt(formData.story_points) : null,
        labels: formData.labels.length > 0 ? formData.labels : null,
        components: formData.components.length > 0 ? formData.components : null,
        fix_version: formData.fix_version || null,
        sprint: formData.sprint || null,
        environment: formData.environment || null,
        steps_to_reproduce: formData.steps_to_reproduce || null,
        acceptance_criteria: formData.acceptance_criteria || null,
        parent_task_id: formData.parent_task_id || null,
        reporter_id: user.id,
        user_id: user.id
      };

      if (editingTask) {
        const { error } = await updateTask(editingTask.id, taskData);
        if (error) {
          setError(error.message);
          return;
        }
        setEditingTask(null);
      } else {
        const { error } = await createTask(taskData);
        if (error) {
          setError(error.message);
          return;
        }
      }

      // Reset form
      setFormData({
        title: '',
        description: '',
        project_id: '',
        task_type: 'task',
        status: 'todo',
        priority: 'medium',
        assigned_to: '',
        due_date: '',
        estimated_hours: '',
        story_points: '',
        labels: [],
        components: [],
        fix_version: '',
        sprint: '',
        environment: '',
        steps_to_reproduce: '',
        acceptance_criteria: '',
        parent_task_id: ''
      });
      setShowForm(false);
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (task: any) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      project_id: task.project_id || '',
      task_type: task.task_type || 'task',
      status: task.status,
      priority: task.priority || 'medium',
      assigned_to: task.assigned_to || '',
      due_date: task.due_date || '',
      estimated_hours: task.estimated_hours?.toString() || '',
      story_points: task.story_points?.toString() || '',
      labels: task.labels || [],
      components: task.components || [],
      fix_version: task.fix_version || '',
      sprint: task.sprint || '',
      environment: task.environment || '',
      steps_to_reproduce: task.steps_to_reproduce || '',
      acceptance_criteria: task.acceptance_criteria || '',
      parent_task_id: task.parent_task_id || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) return;
    
    try {
      const { error } = await deleteTask(id);
      if (error) {
        setError(error.message);
      }
    } catch {
      setError('Failed to delete task');
    }
  };

 

  const getTaskTypeConfig = (type: string) => {
    return TASK_TYPES.find(t => t.value === type) || TASK_TYPES[1];
  };

  const getPriorityConfig = (priority: string) => {
    return PRIORITIES.find(p => p.value === priority) || PRIORITIES[2];
  };

  const getStatusConfig = (status: string) => {
    return STATUSES.find(s => s.value === status) || STATUSES[1];
  };

  const getDueStatusColor = (dueStatus: string) => {
    switch (dueStatus) {
      case 'overdue': return 'text-red-600 bg-red-100';
      case 'due_today': return 'text-orange-600 bg-orange-100';
      case 'due_soon': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center space-y-4"
        >
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading tasks...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-center space-x-3"
        >
          <AlertCircle className="w-5 h-5 text-red-500" />
          <div className="flex-1">
            <span className="text-red-700 dark:text-red-300">{error}</span>
          </div>
          <button
            onClick={() => setError('')}
            className="ml-auto text-red-500 hover:text-red-700 transition-colors"
          >
            ×
          </button>
        </motion.div>
      )}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Tasks</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Manage your project tasks</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(true)}
          className="mt-4 sm:mt-0 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Create Task</span>
        </motion.button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Tasks</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.total}</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/20">
              <CheckSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">To Do</p>
              <p className="text-3xl font-bold text-gray-600 mt-2">{stats.todo}</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-100 dark:bg-gray-900/20">
              <Circle className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Progress</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.inProgress}</p>
            </div>
            <div className="p-3 rounded-xl bg-yellow-100 dark:bg-yellow-900/20">
              <PlayCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Done</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.done}</p>
            </div>
            <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/20">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Overdue</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.overdue}</p>
            </div>
            <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/20">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">My Tasks</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{stats.myTasks}</p>
            </div>
            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/20">
              <User className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-600 transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 w-full"
              />
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white text-sm"
            >
              <option value="all">All Status</option>
              {STATUSES.map(status => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
            
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white text-sm"
            >
              <option value="all">All Priority</option>
              {PRIORITIES.map(priority => (
                <option key={priority.value} value={priority.value}>{priority.label}</option>
              ))}
            </select>

            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white text-sm"
            >
              <option value="all">All Projects</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.project_key || project.name}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white text-sm"
            >
              <option value="all">All Types</option>
              {TASK_TYPES.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>

            <select
              value={assignedFilter}
              onChange={(e) => setAssignedFilter(e.target.value)}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white text-sm"
            >
              <option value="all">All Assigned</option>
              <option value="me">My Tasks</option>
              <option value="unassigned">Unassigned</option>
            </select>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('kanban')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'kanban' 
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <Activity className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tasks Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
      >
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <CheckSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || projectFilter !== 'all' || typeFilter !== 'all' || assignedFilter !== 'all' 
                ? 'No tasks found' 
                : 'No tasks yet'
              }
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || projectFilter !== 'all' || typeFilter !== 'all' || assignedFilter !== 'all'
                ? 'Try adjusting your search terms or filters'
                : 'Create your first task to get started'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && priorityFilter === 'all' && projectFilter === 'all' && typeFilter === 'all' && assignedFilter === 'all' && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowForm(true)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Create Your First Task</span>
              </motion.button>
            )}
          </div>
        ) : viewMode === 'kanban' ? (
          // Kanban View
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7 gap-6">
            {STATUSES.map((status, statusIndex) => (
              <div key={status.value} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <status.icon className={`w-4 h-4 ${status.color.split(' ')[1]}`} />
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {status.label}
                    </h3>
                  </div>
                  <span className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded">
                    {tasksByStatus[status.value]?.length || 0}
                  </span>
                </div>
                
                <div className="space-y-3 min-h-[200px]">
                  {tasksByStatus[status.value]?.map((task, taskIndex) => {
                    const typeConfig = getTaskTypeConfig(task.task_type);
                    const priorityConfig = getPriorityConfig(task.priority);
                    const TypeIcon = typeConfig.icon;
                    const PriorityIcon = priorityConfig.icon;
                    
                    return (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 + statusIndex * 0.1 + taskIndex * 0.05 }}
                        className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors border border-gray-200 dark:border-gray-600 cursor-pointer"
                        onClick={() => setExpandedTask(expandedTask === task.id ? null : task.id)}
                      >
                        {/* Task Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <div className={`p-1 rounded ${typeConfig.color}`}>
                              <TypeIcon className="w-3 h-3" />
                            </div>
                            <span className="text-xs font-mono text-gray-500">
                              {task.task_key}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <div className={`p-1 rounded ${priorityConfig.color}`}>
                              <PriorityIcon className="w-3 h-3" />
                            </div>
                            <div className="flex items-center space-x-1">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(task);
                                }}
                                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                              >
                                <Edit className="w-3 h-3" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(task.id);
                                }}
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </motion.button>
                            </div>
                          </div>
                        </div>

                        {/* Task Title */}
                        <h4 className="font-medium text-gray-900 dark:text-white mb-2 line-clamp-2">
                          {task.title}
                        </h4>

                        {/* Project Info */}
                        {task.project_name && (
                          <div className="flex items-center space-x-1 mb-2">
                            <FolderOpen className="w-3 h-3 text-gray-400" />
                            <span className="text-xs text-gray-600 dark:text-gray-400">
                              {task.project_name}
                            </span>
                          </div>
                        )}

                        {/* Due Date */}
                        {task.due_date && (
                          <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-xs ${getDueStatusColor(task.due_status)}`}>
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(task.due_date).toLocaleDateString()}</span>
                          </div>
                        )}

                        {/* Story Points */}
                        {task.story_points && (
                          <div className="mt-2">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-600">
                              {task.story_points} SP
                            </span>
                          </div>
                        )}

                        {/* Expanded Details */}
                        <AnimatePresence>
                          {expandedTask === task.id && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600 space-y-2"
                            >
                              {task.description && (
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {task.description}
                                </p>
                              )}
                              
                              {task.assigned_email && (
                                <div className="flex items-center space-x-1">
                                  <User className="w-3 h-3 text-gray-400" />
                                  <span className="text-xs text-gray-600 dark:text-gray-400">
                                    {task.assigned_email}
                                  </span>
                                </div>
                              )}

                              {task.estimated_hours && (
                                <div className="flex items-center space-x-1">
                                  <Clock className="w-3 h-3 text-gray-400" />
                                  <span className="text-xs text-gray-600 dark:text-gray-400">
                                    {task.estimated_hours}h estimated
                                  </span>
                                </div>
                              )}

                              {task.labels && task.labels.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {task.labels.map((label: string, index: number) => (
                                    <span
                                      key={index}
                                      className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded"
                                    >
                                      {label}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          // List View
          <div className="space-y-2">
            {filteredTasks.map((task, index) => {
              const typeConfig = getTaskTypeConfig(task.task_type);
              const priorityConfig = getPriorityConfig(task.priority);
              const statusConfig = getStatusConfig(task.status);
              const TypeIcon = typeConfig.icon;
              const PriorityIcon = priorityConfig.icon;
              const StatusIcon = statusConfig.icon;
              
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors border border-gray-200 dark:border-gray-600"
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <div className={`p-2 rounded ${typeConfig.color}`}>
                      <TypeIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono text-gray-500">
                          {task.task_key}
                        </span>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {task.title}
                        </h4>
                      </div>
                      {task.project_name && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {task.project_name}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${statusConfig.color} flex items-center space-x-1`}>
                        <StatusIcon className="w-3 h-3" />
                        <span>{statusConfig.label}</span>
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full ${priorityConfig.color} flex items-center space-x-1`}>
                        <PriorityIcon className="w-3 h-3" />
                        <span>{priorityConfig.label}</span>
                      </span>
                      {task.due_date && (
                        <span className={`px-2 py-1 text-xs rounded ${getDueStatusColor(task.due_status)}`}>
                          {new Date(task.due_date).toLocaleDateString()}
                        </span>
                      )}
                      {task.story_points && (
                        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded">
                          {task.story_points} SP
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleEdit(task)}
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(task.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Add/Edit Task Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => {
              setShowForm(false);
              setEditingTask(null);
              setFormData({
                title: '',
                description: '',
                project_id: '',
                task_type: 'task',
                status: 'todo',
                priority: 'medium',
                assigned_to: '',
                due_date: '',
                estimated_hours: '',
                story_points: '',
                labels: [],
                components: [],
                fix_version: '',
                sprint: '',
                environment: '',
                steps_to_reproduce: '',
                acceptance_criteria: '',
                parent_task_id: ''
              });
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-4xl shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h3>

              {/* Form Error */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex items-center space-x-2 mb-4">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Info */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white">Basic Information</h4>
                    
                    {/* Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Task Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="Enter task title"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        rows={3}
                        placeholder="Task description"
                      />
                    </div>

                    {/* Project */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Project
                      </label>
                      <select
                        value={formData.project_id}
                        onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      >
                        <option value="">Select a project</option>
                        {projects.map(project => (
                          <option key={project.id} value={project.id}>
                            {project.project_key || project.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Task Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Task Type
                      </label>
                      <select
                        value={formData.task_type}
                        onChange={(e) => setFormData({ ...formData, task_type: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      >
                        {TASK_TYPES.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.emoji} {type.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Task Details */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white">Task Details</h4>
                    
                    {/* Status and Priority */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Status
                        </label>
                        <select
                          value={formData.status}
                          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                          {STATUSES.map(status => (
                            <option key={status.value} value={status.value}>
                              {status.emoji} {status.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Priority
                        </label>
                        <select
                          value={formData.priority}
                          onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                          {PRIORITIES.map(priority => (
                            <option key={priority.value} value={priority.value}>
                              {priority.emoji} {priority.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Due Date and Story Points */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Due Date
                        </label>
                        <input
                          type="date"
                          value={formData.due_date}
                          onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Story Points
                        </label>
                        <select
                          value={formData.story_points}
                          onChange={(e) => setFormData({ ...formData, story_points: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                          <option value="">Select points</option>
                          {STORY_POINTS.map(points => (
                            <option key={points} value={points}>
                              {points}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Estimated Hours */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Estimated Hours
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={formData.estimated_hours}
                        onChange={(e) => setFormData({ ...formData, estimated_hours: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="0.0"
                      />
                    </div>

                    {/* Sprint and Fix Version */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Sprint
                        </label>
                        <input
                          type="text"
                          value={formData.sprint}
                          onChange={(e) => setFormData({ ...formData, sprint: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          placeholder="Sprint name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Fix Version
                        </label>
                        <input
                          type="text"
                          value={formData.fix_version}
                          onChange={(e) => setFormData({ ...formData, fix_version: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          placeholder="Version number"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Fields for Bugs */}
                {formData.task_type === 'bug' && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white">Bug Details</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Environment
                        </label>
                        <input
                          type="text"
                          value={formData.environment}
                          onChange={(e) => setFormData({ ...formData, environment: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          placeholder="Production, Staging, Development..."
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Steps to Reproduce
                      </label>
                      <textarea
                        value={formData.steps_to_reproduce}
                        onChange={(e) => setFormData({ ...formData, steps_to_reproduce: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        rows={4}
                        placeholder="1. Go to...&#10;2. Click on...&#10;3. Expected: ...&#10;4. Actual: ..."
                      />
                    </div>
                  </div>
                )}

                {/* Acceptance Criteria for Stories */}
                {formData.task_type === 'story' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Acceptance Criteria
                    </label>
                    <textarea
                      value={formData.acceptance_criteria}
                      onChange={(e) => setFormData({ ...formData, acceptance_criteria: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      rows={4}
                      placeholder="Given...&#10;When...&#10;Then..."
                    />
                  </div>
                )}

                {/* Buttons */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingTask(null);
                      setFormData({
                        title: '',
                        description: '',
                        project_id: '',
                        task_type: 'task',
                        status: 'todo',
                        priority: 'medium',
                        assigned_to: '',
                        due_date: '',
                        estimated_hours: '',
                        story_points: '',
                        labels: [],
                        components: [],
                        fix_version: '',
                        sprint: '',
                        environment: '',
                        steps_to_reproduce: '',
                        acceptance_criteria: '',
                        parent_task_id: ''
                      });
                    }}
                    className="flex-1 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{editingTask ? 'Update' : 'Create'} Task</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}