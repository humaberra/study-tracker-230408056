import { Link, NavLink, Routes, Route } from 'react-router-dom';
import TasksPage from './pages/TasksPage.jsx';
import CoursePage from './pages/CoursePage.jsx';
import CoursesPage from './pages/CoursesPage.jsx';

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header>
        <div className="header-content">
          <h1>Study Tracker</h1>

          <nav className="main-nav" aria-label="Main navigation">
            <NavLink to="/" end>
              All Tasks
            </NavLink>

            <NavLink to="/courses">
              Courses
            </NavLink>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<TasksPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:id" element={<CoursePage />} />

          <Route
            path="*"
            element={
              <section>
                <h2>Page not found</h2>
                <p>The requested page could not be found.</p>
                <Link to="/">Back to home</Link>
              </section>
            }
          />
        </Routes>
      </main>

      <footer>
        <p>Study Tracker | Web Programming</p>
      </footer>
    </>
  );
}