import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import CalendarGrid from "../components/CalendarGrid";
import TaskCard from "../components/TaskCard";
import TaskDetails from "../components/TaskDetails";
import AddTaskModal from "../components/AddTaskModal";
import SkeletonList from "../components/SkeletonList";
import EmptyState from "../components/EmptyState";
import { useToast } from "../context/toastContext";
import * as taskService from "../services/taskService";
import { getErrorMessage } from "../services/api";
import { toKey, fromKey } from "../utils/dates";
import "./Auth.css";
import "./Dashboard.css";
import "./Calendar.css";

const FILTERS = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
];

function Calendar() {
  const toast = useToast();
  const today = toKey(new Date());

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState(today);
  const [filter, setFilter] = useState("ALL");
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // Load on open, on retry, and when the user returns to this browser tab
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      taskService
        .getTasks()
        .then((data) => {
          if (cancelled) return;
          setTasks(data);
          setLoadError("");
        })
        .catch((err) => {
          if (!cancelled) setLoadError(getErrorMessage(err));
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });

    load();
    window.addEventListener("focus", load);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", load);
    };
  }, [reloadKey]);

  const retry = () => {
    setLoading(true);
    setLoadError("");
    setReloadKey((k) => k + 1);
  };

  const addTask = async (data) => {
    const created = await taskService.createTask(data);
    setTasks((prev) => [created, ...prev]);
    if (created.dueDate) setSelected(created.dueDate);
    toast.success("Task added");
  };

  const updateTask = async (id, data) => {
    const updated = await taskService.updateTask(id, data);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    if (updated.dueDate) setSelected(updated.dueDate); // follow a moved task
    toast.success("Task updated");
  };

  const toggleTask = async (id) => {
    try {
      const updated = await taskService.toggleTask(id);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await taskService.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast.success("Task deleted");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const shown = tasks.filter((t) => filter === "ALL" || t.status === filter);
  const tasksByDate = {};
  shown.forEach((task) => {
    if (task.dueDate) (tasksByDate[task.dueDate] ||= []).push(task);
  });
  const dayTasks = tasksByDate[selected] || [];

  // The month on screen always follows the selected date
  const current = fromKey(selected);
  const year = current.getFullYear();
  const month = current.getMonth();
  const changeMonth = (step) =>
    setSelected(toKey(new Date(year, month + step, 1)));

  const openForm = (task = null) => {
    setViewing(null);
    setEditing(task);
    setShowForm(true);
  };

  return (
    <div className="dashboard">
      <Sidebar />

      <main className="main calendar-main">
        <div className="cal-toolbar">
          <h1>
            {current.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          </h1>
          <div className="cal-nav">
            <button type="button" className="chip" onClick={() => changeMonth(-1)}>
              ‹ Previous
            </button>
            <button type="button" className="chip" onClick={() => setSelected(today)}>
              Today
            </button>
            <button type="button" className="chip" onClick={() => changeMonth(1)}>
              Next ›
            </button>
          </div>
        </div>

        <div className="filter-chips">
          {FILTERS.map((f) => (
            <button
              type="button"
              key={f.value}
              className={f.value === filter ? "chip active" : "chip"}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loadError && (
          <EmptyState
            icon="⚠️"
            title="Couldn't load your tasks"
            text={loadError}
            actionLabel="Try again"
            onAction={retry}
          />
        )}

        <div className="cal-layout">
          <section>
            <CalendarGrid
              year={year}
              month={month}
              today={today}
              selected={selected}
              tasksByDate={tasksByDate}
              onSelect={setSelected}
            />
            <div className="cal-legend">
              <span><i className="dot dot-high" /> High</span>
              <span><i className="dot dot-medium" /> Medium</span>
              <span><i className="dot dot-low" /> Low</span>
              <span><i className="dot dot-done" /> Completed</span>
            </div>
          </section>

          <section>
            <div className="tasks-header">
              <h2 className="day-title">
                {current.toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </h2>
              <button type="button" className="btn-add" onClick={() => openForm()}>
                + Add Task
              </button>
            </div>

            <div className="task-list">
              {loading ? (
                <SkeletonList />
              ) : loadError && tasks.length === 0 ? null : dayTasks.length === 0 ? (
                <p className="empty-state">No tasks scheduled for this date.</p>
              ) : (
                dayTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={toggleTask}
                    onDelete={deleteTask}
                    onEdit={openForm}
                    onView={setViewing}
                  />
                ))
              )}
            </div>
          </section>
        </div>
      </main>

      {viewing && (
        <TaskDetails task={viewing} onClose={() => setViewing(null)} onEdit={openForm} />
      )}

      {showForm && (
        <AddTaskModal
          task={editing}
          defaultDueDate={selected}
          onClose={() => setShowForm(false)}
          onSave={addTask}
          onUpdate={updateTask}
        />
      )}
    </div>
  );
}

export default Calendar;
