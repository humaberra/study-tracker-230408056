
import { useState } from 'react';

export default function TaskForm({
  courses,
  task = null,
  onSubmit,
  onCancel,
  busy,
}) {
  const [title, setTitle] = useState(task?.title || '');
  const [course, setCourse] = useState(task?.course?.id || '');
  const [status, setStatus] = useState(task?.status || 'todo');
  const [dueDate, setDueDate] = useState(
    task?.dueDate ? task.dueDate.slice(0, 10) : ''
  );
  const [error, setError] = useState('');

  const isEditing = Boolean(task);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const cleanTitle = title.trim();

    if (!cleanTitle || cleanTitle.length > 120) {
      setError('Title must contain between 1 and 120 characters.');
      return;
    }

    if (!isEditing && !course) {
      setError('Please select a course.');
      return;
    }

    const data = {
      title: cleanTitle,
      status,
      dueDate: dueDate || null,
    };

    if (!isEditing) {
      data.course = course;

      if (!dueDate) {
        delete data.dueDate;
      }
    }

    try {
      await onSubmit(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h3>{isEditing ? 'Edit task' : 'Add new task'}</h3>

      {error && (
        <p className="error-state" role="alert">
          {error}
        </p>
      )}

      <fieldset disabled={busy}>
        <div className="form-grid">
          <label className="form-field">
            Task title
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter task title"
              maxLength={120}
              required
            />
          </label>

          <label className="form-field">
            Course
            <select
              value={course}
              onChange={(event) => setCourse(event.target.value)}
              disabled={isEditing}
              required={!isEditing}
            >
              <option value="">Select a course</option>

              {courses.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code} - {item.name}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            Status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="todo">To do</option>
              <option value="doing">In progress</option>
              <option value="done">Done</option>
            </select>
          </label>

          <label className="form-field">
            Due date (optional)
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </label>
        </div>

        <div className="form-actions">
          <button
            className="primary-button"
            type="submit"
            disabled={!isEditing && courses.length === 0}
          >
            {busy
              ? 'Saving...'
              : isEditing
                ? 'Save changes'
                : 'Create task'}
          </button>

          <button
            className="secondary-button"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  );
}
