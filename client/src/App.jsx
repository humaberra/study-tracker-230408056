
import { Link, Routes, Route } from 'react-router-dom';
import TasksPage from './pages/TasksPage.jsx';
import CoursePage from './pages/CoursePage.jsx';

export default function App() {
  return (
    <>
      <header>
        <h1>Study Tracker</h1>
        <nav>
          <Link to="/">All Tasks</Link>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<TasksPage />} />
          <Route path="/courses/:id" element={<CoursePage />} />
          <Route
            path="*"
            element={
              <section>
                <h2>Page not found</h2>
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
