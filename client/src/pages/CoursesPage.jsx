import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../api/courses.js';
import CourseForm from '../components/CourseForm.jsx';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    getCourses()
      .then((data) => {
        if (active) {
          setCourses(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [retry]);

  function handleRetry() {
    setLoading(true);
    setError('');
    setRetry((value) => value + 1);
  }

  function handleAdd() {
    setEditingCourse(null);
    setError('');
    setSuccess('');
    setShowForm(true);
  }

  function handleEdit(course) {
    setEditingCourse(course);
    setError('');
    setSuccess('');
    setShowForm(true);
  }

  function handleCancel() {
    setShowForm(false);
    setEditingCourse(null);
  }

  async function handleSubmit(data) {
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      if (editingCourse) {
        const updated = await updateCourse(editingCourse.id, data);

        setCourses((current) =>
          current
            .map((item) =>
              item.id === updated.id ? updated : item
            )
            .sort((a, b) => a.code.localeCompare(b.code))
        );

        setSuccess('Course updated successfully.');
      } else {
        const created = await createCourse(data);

        setCourses((current) =>
          [...current, created].sort((a, b) =>
            a.code.localeCompare(b.code)
          )
        );

        setSuccess('Course created successfully.');
      }

      setShowForm(false);
      setEditingCourse(null);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(course) {
    const confirmed = window.confirm(
      `Delete course ${course.code} - ${course.name}?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await deleteCourse(course.id);

      setCourses((current) =>
        current.filter((item) => item.id !== course.id)
      );

      setSuccess('Course deleted successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <h2>Courses</h2>
          <p>Manage your courses and view their study tasks.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={handleAdd}
          disabled={busy || showForm || loading}
        >
          + Add Course
        </button>
      </div>

      {success && (
        <p className="success-state" role="status">
          {success}
        </p>
      )}

      {error && (
        <div className="error-state" role="alert">
          <p>{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            disabled={busy}
          >
            Retry
          </button>
        </div>
      )}

      {showForm && (
        <CourseForm
          key={editingCourse?.id || 'new'}
          course={editingCourse}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          busy={busy}
        />
      )}

      {loading ? (
        <p className="loading-state" role="status">
          Loading courses...
        </p>
      ) : courses.length === 0 ? (
        !error && (
          <p className="empty-state">
            No courses found. Add a course to get started.
          </p>
        )
      ) : (
        <div className="course-list">
          {courses.map((course) => (
            <article className="course-card" key={course.id}>
              <span className="course-code">
                {course.code}
              </span>

              <h3>{course.name}</h3>

              <Link to={`/courses/${course.id}`}>
                View course tasks
              </Link>

              <div className="task-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => handleEdit(course)}
                  disabled={busy || showForm}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="danger-button"
                  onClick={() => handleDelete(course)}
                  disabled={busy || showForm}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}