
import { useEffect, useState } from 'react';
import { getCourses } from '../api/courses.js';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../api/tasks.js';

import TaskFilters from '../components/TaskFilters.jsx';
import TaskList from '../components/TaskList.jsx';
import Pagination from '../components/Pagination.jsx';
import TaskForm from '../components/TaskForm.jsx';

const PAGE_SIZE = 5;

export default function TasksPage() {
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState('');
  const [course, setCourse] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courseError, setCourseError] = useState('');
  const [retry, setRetry] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    getCourses()
      .then((data) => {
        if (active) {
          setCourses(data);
          setCourseError('');
        }
      })
      .catch((err) => {
        if (active) {
          setCourseError(err.message);
        }
      });

    return () => {
      active = false;
    };
  }, [retry]);

  useEffect(() => {
    let active = true;

    getTasks({
      status,
      course,
      page,
      limit: PAGE_SIZE,
    })
      .then((data) => {
        if (!active) return;

        const lastPage = Math.max(
          1,
          Math.ceil(data.total / data.limit)
        );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setResult(data);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setResult(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [status, course, page, retry]);

  function refreshTasks() {
    setLoading(true);
    setError('');
    setRetry((value) => value + 1);
  }

  function handleStatusChange(value) {
    if (value === status) return;
    setLoading(true);
    setError('');
    setStatus(value);
    setPage(1);
  }

  function handleCourseChange(value) {
    if (value === course) return;
    setLoading(true);
    setError('');
    setCourse(value);
    setPage(1);
  }

  function handlePageChange(value) {
    if (value === page) return;
    setLoading(true);
    setError('');
    setPage(value);
  }

  function handleRetry() {
    setCourseError('');
    refreshTasks();
  }

  function clearMessages() {
    setActionError('');
    setSuccess('');
  }

  function openCreateForm() {
    clearMessages();
    setEditingTask(null);
    setShowForm(true);
  }

  function openEditForm(task) {
    clearMessages();
    setEditingTask(task);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingTask(null);
  }

  async function handleSave(data) {
    setBusy(true);
    clearMessages();

    try {
      if (editingTask) {
        await updateTask(editingTask.id, data);
        setSuccess('Task updated successfully.');
      } else {
        await createTask(data);
        setSuccess('Task created successfully.');

        setStatus('');
        setCourse('');
        setPage(1);
      }

      closeForm();
      refreshTasks();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(task) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    setBusy(true);
    clearMessages();

    try {
      await deleteTask(task.id);
      setSuccess('Task deleted successfully.');
      refreshTasks();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleTaskStatusChange(id, value) {
    setBusy(true);
    clearMessages();

    try {
      await updateTask(id, { status: value });
      setSuccess('Task status updated successfully.');
      refreshTasks();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <h2>Study Tasks</h2>
          <p>Manage your courses and study tasks.</p>
        </div>

        <button
          className="primary-button"
          type="button"
          disabled={busy || showForm || courses.length === 0}
          onClick={openCreateForm}
        >
          + Add Task
        </button>
      </div>

      {success && (
        <p className="success-state" role="status">
          {success}
        </p>
      )}

      {actionError && (
        <p className="error-state" role="alert">
          {actionError}
        </p>
      )}

      {showForm && (
        <TaskForm
          key={editingTask?.id || 'new'}
          courses={courses}
          task={editingTask}
          busy={busy}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      <TaskFilters
        courses={courses}
        status={status}
        course={course}
        onStatusChange={handleStatusChange}
        onCourseChange={handleCourseChange}
      />

      {courseError && (
        <div className="error-state" role="alert">
          <p>Could not load courses: {courseError}</p>

          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <p className="loading-state" role="status">
          Loading tasks...
        </p>
      ) : error ? (
        <div className="error-state" role="alert">
          <p>{error}</p>

          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      ) : result ? (
        <>
          <TaskList
            tasks={result.items}
            onEdit={openEditForm}
            onDelete={handleDelete}
            onStatusChange={handleTaskStatusChange}
            busy={busy || showForm}
          />

          <Pagination
            page={result.page}
            limit={result.limit}
            total={result.total}
            onPageChange={handlePageChange}
          />
        </>
      ) : null}
    </section>
  );
}
