import { fromKey, getMonthCells } from "../utils/dates";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_DOTS = 3;

function CalendarGrid({ year, month, today, selected, tasksByDate, onSelect }) {
  return (
    <div className="cal-grid">
      {WEEKDAYS.map((day) => (
        <div key={day} className="cal-weekday">
          {day}
        </div>
      ))}

      {getMonthCells(year, month).map((key, index) => {
        if (!key) return <div key={`blank-${index}`} />;

        const tasks = tasksByDate[key] || [];
        const classes = ["cal-day"];
        if (key === today) classes.push("today");
        if (key === selected) classes.push("selected");

        return (
          <button
            type="button"
            key={key}
            className={classes.join(" ")}
            onClick={() => onSelect(key)}
            aria-pressed={key === selected}
            aria-label={`${fromKey(key).toDateString()}, ${tasks.length} tasks`}
          >
            <span className="cal-number">{fromKey(key).getDate()}</span>
            <span className="cal-dots">
              {tasks.slice(0, MAX_DOTS).map((task) => (
                <span
                  key={task.id}
                  className={`dot ${
                    task.status === "COMPLETED"
                      ? "dot-done"
                      : `dot-${task.priority.toLowerCase()}`
                  }`}
                />
              ))}
              {tasks.length > MAX_DOTS && (
                <span className="cal-more">+{tasks.length - MAX_DOTS}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default CalendarGrid;
