import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const saved = localStorage.getItem('sps_user');
  if (saved) {
    const user = JSON.parse(saved);
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// ─── AUTH ──────────────────────────────────────────
export const register = (data: { email: string; pwd: string; role: string }) =>
  api.post('/auth/register', data).then(r => r.data);

export const login = (data: { email: string; pwd: string }) =>
  api.post('/auth/login', data).then(r => r.data);

// ─── PROJECTS ──────────────────────────────────────
export const getProjects = () =>
  api.get('/projects').then(r => r.data);

export const createProject = (data: {
  projectId: string; title: string;
  description: string; studentId: string; supervisorId: string;
}) => api.post('/projects', data).then(r => r.data);

export const updateProjectStatus = (id: string, status: string) =>
  api.patch(`/projects/${id}/status`, { status }).then(r => r.data);

export const deleteProject = (id: string) =>
  api.delete(`/projects/${id}`).then(r => r.data);

// ─── USERS ─────────────────────────────────────────
export const getUsers = () =>
  api.get('/users').then(r => r.data);

export const createUser = (data: {
  name: string; rollNum: string; role: string; department: string;
}) => api.post('/users', data).then(r => r.data);

export const deleteUser = (id: number) =>
  api.delete(`/users/${id}`).then(r => r.data);

// ─── SUBMISSIONS ───────────────────────────────────
export const getSubmissions = (projectId: string) =>
  api.get(`/submissions/project/${projectId}`).then(r => r.data);

export const uploadSubmission = (file: File, projectId: string) => {
  const form = new FormData();
  form.append('file', file);
  form.append('projectId', projectId);
  return api.post('/submissions/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
};