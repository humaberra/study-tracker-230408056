
import { request } from './request.js';

export function getTasks({
  status = '',
  course = '',
  page = 1,
  limit = 10,
} = {}) {
  const params = new URLSearchParams();

  if (status) {
    params.set('status', status);
  }

  if (course) {
    params.set('course', course);
  }

  params.set('page', String(page));
  params.set('limit', String(limit));

  return request(`/tasks?${params.toString()}`);
}

export function getTask(id) {
  return request(`/tasks/${id}`);
}

export function createTask(data) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTask(id, data) {
  return request(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function deleteTask(id) {
  return request(`/tasks/${id}`, {
    method: 'DELETE',
  });
}
