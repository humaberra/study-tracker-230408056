
export default function TaskFilters({
  courses,
  status,
  course,
  onStatusChange,
  onCourseChange,
}) {
  return (
    <div className="filters">
      <label>
        Status
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="todo">To do</option>
          <option value="doing">In progress</option>
          <option value="done">Done</option>
        </select>
      </label>

      <label>
        Course
        <select
          value={course}
          onChange={(event) => onCourseChange(event.target.value)}
        >
          <option value="">All courses</option>

          {courses.map((item) => (
            <option key={item.id} value={item.id}>
              {item.code} - {item.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
