
import { Link, useParams } from 'react-router-dom';

export default function CoursePage() {
  const { id } = useParams();

  return (
    <section>
      <Link to="/">Back to tasks</Link>
      <h2>Course Details</h2>
      <p>Course ID: {id}</p>
    </section>
  );
}
