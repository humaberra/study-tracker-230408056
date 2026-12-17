import { useState } from 'react';

export default function CourseForm({
  course = null,
  onSubmit,
  onCancel,
  busy,
}) {
  const [name, setName] = useState(course?.name || '');
  const [code, setCode] = useState(course?.code || '');
  const [error, setError] = useState('');

  const isEditing = Boolean(course);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanCode = code.trim().toUpperCase();

    if (cleanName.length < 2 || cleanName.length > 80) {
      setError('Course name must contain between 2 and 80 characters.');
      return;
    }

    if (!cleanCode) {
      setError('Course code is required.');
      return;
    }

    try {
      await onSubmit({
        name: cleanName,
        code: cleanCode,
      });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h3>{isEditing ? 'Edit course' : 'Add new course'}</h3>

      {error && (
        <p className="error-state" role="alert">
          {error}
        </p>
      )}

      <fieldset disabled={busy}>
        <div className="form-grid">
          <label className="form-field">
            Course name
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter course name"
              minLength={2}
              maxLength={80}
              required
            />
          </label>

          <label className="form-field">
            Course code
            <input
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="e.g. CS101"
              required
            />
          </label>
        </div>

        <div className="form-actions">
          <button className="primary-button" type="submit">
            {busy
              ? 'Saving...'
              : isEditing
                ? 'Save changes'
                : 'Create course'}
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