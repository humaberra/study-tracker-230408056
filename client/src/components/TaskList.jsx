
import { Link } from 'react-router-dom';

const STATUS_LABELS = {
  todo: 'To do',
  doing: 'In progress',
  done: 'Done',
};

export default function TaskList({ tasks }) {
  if (tasks.length === 0) {
    return (
      <p className="empty-state">
        No tasks found. Try changing the filters.
      </p>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <article className="task-card" key={task.id}>
          <div className="task-card-header">
            <h3>{task.title}</h3>

            <span className={`status-badge status-${task.status}`}>
              {STATUS_LABELS[task.status] || task.status}
            </span>
          </div>

          <p>
            <strong>Course: </strong>
            {task.course ? (
              <Link to={`/courses/${task.course.id}`}>
                {task.course.code} - {task.course.name}
              </Link>
            ) : (
              'Unknown course'
            )}
          </p>

          <p>
            <strong>Due date: </strong>
            {task.dueDate
              ? new Date(task.dueDate).toLocaleDateString('en-GB', {
                  timeZone: 'UTC',
                })
              : 'No due date'}
          </p>
        </article>
      ))}
    </div>
  );
}
