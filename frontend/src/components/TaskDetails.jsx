import { useEffect } from "react";
import { STATUS_LABELS } from "../utils/taskLabels";

function TaskDetails({ task, onClose, onEdit }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="details-title">{task.title}</h2>
        <p className="details-desc">{task.description || "No description."}</p>

        <dl className="details-list">
          <dt>Due date</dt>
          <dd>{task.dueDate}</dd>
          <dt>Priority</dt>
          <dd>{task.priority}</dd>
          <dt>Status</dt>
          <dd>{STATUS_LABELS[task.status]}</dd>
          <dt>Category</dt>
          <dd>{task.category || "None"}</dd>
          <dt>Created</dt>
          <dd>{new Date(task.createdAt).toLocaleString()}</dd>
          <dt>Updated</dt>
          <dd>{new Date(task.updatedAt).toLocaleString()}</dd>
        </dl>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn-save" onClick={() => onEdit(task)}>
            Edit task
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskDetails;
