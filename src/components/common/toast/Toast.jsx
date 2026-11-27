import "./Toast.css";

function Toast({ type = "success", message, onClose }) {
  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <div
      className={`toast toast-${isSuccess ? "success" : "error"}`}
      role={isSuccess ? "status" : "alert"}
    >
      <span className="toast-icon" aria-hidden="true">
        {isSuccess ? "✓" : "!"}
      </span>

      <span className="toast-message">{message}</span>

      <button
        type="button"
        className="toast-close"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}

export default Toast;
