import { useEffect, useState } from 'react';
import { Plus, Trash2, CheckSquare, FolderKanban } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProjectsPage() {
  const { user, activeTenant } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [newProject, setNewProject] = useState({ name: '', description: '', priority: 'Medium' });
  const [newTaskTitle, setNewTaskTitle] = useState({});
  const canManageProjects = ['Owner', 'Admin'].includes(user?.role);

  const loadData = async () => {
    const { data } = await api.get('/projects', { params: { status: statusFilter, search } });
    setProjects(data.projects);
    setTasks(data.tasks);
  };

  useEffect(() => {
    loadData();
  }, [activeTenant?.tenantId, statusFilter, search]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    await api.post('/projects', newProject);
    setNewProject({ name: '', description: '', priority: 'Medium' });
    loadData();
  };

  const handleProjectStatusChange = async (projectId, status) => {
    try {
      const progress = status === 'Completed' ? 100 : status === 'Planning' ? 10 : 50;
      await api.patch(`/projects/${projectId}`, { status, progress });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Permission denied.');
    }
  };

  const handleAddTask = async (projectId) => {
    const title = newTaskTitle[projectId];
    if (!title?.trim()) return;
    await api.post(`/projects/${projectId}/tasks`, { title });
    setNewTaskTitle({ ...newTaskTitle, [projectId]: '' });
    loadData();
  };

  const handleCycleTaskStatus = async (task) => {
    const next = task.status === 'Todo' ? 'In Progress' : task.status === 'In Progress' ? 'Done' : 'Todo';
    try {
      await api.patch(`/projects/tasks/${task._id}`, { status: next });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Permission denied.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/projects/tasks/${taskId}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Only task creator or Admin/Owner can delete.');
    }
  };

  const priorityBadge = (priority) => {
    if (priority === 'High') return 'bg-rose-500/15 text-rose-500';
    if (priority === 'Low') return 'bg-slate-500/15 text-slate-400';
    return 'bg-amber-500/15 text-amber-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Projects & Tasks</h1>
          <p className="text-xs text-slate-500">Tenant-scoped delivery workspace for {activeTenant?.name}</p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          >
            <option value="All">All Statuses</option>
            <option value="Planning">Planning</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
          </select>
        </div>
      </div>

      <form
        onSubmit={handleCreateProject}
        className="p-5 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 grid sm:grid-cols-4 gap-3"
      >
        <input
          type="text"
          required
          value={newProject.name}
          onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
          placeholder="New project name..."
          className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none"
        />
        <input
          type="text"
          value={newProject.description}
          onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
          placeholder="Short description..."
          className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none"
        />
        <select
          value={newProject.priority}
          onChange={(e) => setNewProject({ ...newProject, priority: e.target.value })}
          className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
        >
          <option value="Low">Low Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="High">High Priority</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Create Project
        </button>
      </form>

      <div className="grid lg:grid-cols-2 gap-5">
        {projects.map((p) => {
          const projectTasks = tasks.filter((t) => t.projectId === p._id);
          const doneCount = projectTasks.filter((t) => t.status === 'Done').length;
          const pct = projectTasks.length > 0 ? Math.round((doneCount / projectTasks.length) * 100) : p.progress || 0;

          return (
            <div
              key={p._id}
              className="p-5 rounded-2xl bg-white dark:bg-[#1E293B]/70 border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-500 mt-0.5">
                    <FolderKanban className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-white">{p.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${priorityBadge(p.priority)}`}>
                        {p.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{p.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {canManageProjects ? (
                    <select
                      value={p.status}
                      onChange={(e) => handleProjectStatusChange(p._id, e.target.value)}
                      className="px-2 py-1 rounded-lg text-[11px] font-medium bg-sky-500/10 text-sky-500 border border-sky-500/20 outline-none"
                    >
                      <option value="Planning">Planning</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/15 text-sky-500">
                      {p.status}
                    </span>
                  )}
                  {canManageProjects && (
                    <button
                      onClick={async () => {
                        await api.delete(`/projects/${p._id}`);
                        loadData();
                      }}
                      className="text-slate-400 hover:text-rose-500"
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                  <span>Progress</span>
                  <span>{pct}% ({doneCount}/{projectTasks.length} tasks)</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                {projectTasks.map((tk) => (
                  <div
                    key={tk._id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 text-xs"
                  >
                    <button onClick={() => handleCycleTaskStatus(tk)} className="flex items-center gap-2 text-left">
                      <CheckSquare className={`w-4 h-4 ${tk.status === 'Done' ? 'text-emerald-500' : 'text-slate-400'}`} />
                      <span className={tk.status === 'Done' ? 'line-through text-slate-400' : ''}>{tk.title}</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px]">{tk.status}</span>
                      <button onClick={() => handleDeleteTask(tk._id)} className="text-slate-400 hover:text-rose-500" title="Delete task">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newTaskTitle[p._id] || ''}
                    onChange={(e) => setNewTaskTitle({ ...newTaskTitle, [p._id]: e.target.value })}
                    placeholder="Add task..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
                  />
                  <button
                    onClick={() => handleAddTask(p._id)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
