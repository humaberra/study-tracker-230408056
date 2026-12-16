
import { useEffect, useState } from 'react';
import { getCourses } from '../api/courses.js';
import { getTasks } from '../api/tasks.js';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskList from '../components/TaskList.jsx';
import Pagination from '../components/Pagination.jsx';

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
        if (active) {
          setResult(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setResult(null);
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
  }, [status, course, page, retry]);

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
    setLoading(true);
    setError('');
    setCourseError('');
    setRetry((value) => value + 1);
  }

  return (
    <section>
      <h2>Study Tasks</h2>
      <p>Manage your courses and study tasks.</p>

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
          <TaskList tasks={result.items} />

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
