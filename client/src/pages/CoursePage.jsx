import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCourse } from '../api/courses.js';
import { getTasks } from '../api/tasks.js';
import TaskList from '../components/TaskList.jsx';
import Pagination from '../components/Pagination.jsx';

const PAGE_SIZE = 5;
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

export default function CoursePage() {
  const { id } = useParams();

  if (!OBJECT_ID_PATTERN.test(id || '')) {
    return (
      <section>
        <Link to="/">Back to tasks</Link>
        <h2>Course Details</h2>
        <div className="error-state" role="alert">
          <p>Invalid course ID.</p>
        </div>
      </section>
    );
  }

  return <CourseDetails key={id} id={id} />;
}

function CourseDetails({ id }) {
  const [course, setCourse] = useState(null);
  const [courseLoading, setCourseLoading] = useState(true);
  const [courseError, setCourseError] = useState('');

  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    getCourse(id)
      .then((data) => {
        if (active) {
          setCourse(data);
          setCourseError('');
        }
      })
      .catch((err) => {
        if (active) {
          setCourse(null);
          setCourseError(
            err.status === 404
              ? 'Course not found.'
              : err.message
          );
        }
      })
      .finally(() => {
        if (active) {
          setCourseLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id, retry]);

  useEffect(() => {
    let active = true;

    getTasks({
      course: id,
      status,
      page,
      limit: PAGE_SIZE,
    })
      .then((data) => {
        if (active) {
          setResult(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setResult(null);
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
  }, [id, status, page, retry]);

  function handleStatusChange(value) {
    if (value === status) return;

    setLoading(true);
    setError('');
    setStatus(value);
    setPage(1);
  }

  function handlePageChange(value) {
    if (value === page) return;

    setLoading(true);
    setError('');
    setPage(value);
  }

  function handleRetry() {
    setCourseLoading(true);
    setLoading(true);
    setCourseError('');
    setError('');
    setRetry((value) => value + 1);
  }

  return (
    <section>
      <Link className="back-link" to="/">
        &larr; Back to tasks
      </Link>

      <h2>Course Details</h2>

      {courseLoading ? (
        <p className="loading-state" role="status">
          Loading course...
        </p>
      ) : courseError ? (
        <div className="error-state" role="alert">
          <p>{courseError}</p>
          <button type="button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      ) : course ? (
        <>
          <div className="course-details-card">
            <span className="course-code">
              {course.code}
            </span>

            <h3>{course.name}</h3>

            <p>View and filter study tasks for this course.</p>
          </div>

          <h3>Course Tasks</h3>

          <div className="filters course-filters">
            <label>
              Status
              <select
                value={status}
                onChange={(event) =>
                  handleStatusChange(event.target.value)
                }
              >
                <option value="">All statuses</option>
                <option value="todo">To do</option>
                <option value="doing">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
          </div>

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
              {result.items.length === 0 ? (
                <p className="empty-state">
                  No tasks found for this course.
                </p>
              ) : (
                <TaskList tasks={result.items} />
              )}

              <Pagination
                page={result.page}
                limit={result.limit}
                total={result.total}
                onPageChange={handlePageChange}
              />
            </>
          ) : null}
        </>
      ) : null}
    </section>
  );
}