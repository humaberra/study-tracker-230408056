
import { Link } from 'react-router-dom';

const STATUS_LABELS = {
  todo: 'To do',
  doing: 'In progress',
  done: 'Done',
};

export default function TaskList({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  busy = false,
}) {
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

          {onStatusChange && (
            <label className="task-status-control">
              Change status
              <select
                value={task.status}
                disabled={busy}
                onChange={(event) =>
                  onStatusChange(task.id, event.target.value)
                }
              >
                <option value="todo">To do</option>
                <option value="doing">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
          )}

          <div className="task-actions">
            {onEdit && (
              <button
                className="secondary-button"
                type="button"
                disabled={busy}
                onClick={() => onEdit(task)}
              >
                Edit
              </button>
            )}

            {onDelete && (
              <button
                className="danger-button"
                type="button"
                disabled={busy}
                onClick={() => onDelete(task)}
              >
                Delete
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
