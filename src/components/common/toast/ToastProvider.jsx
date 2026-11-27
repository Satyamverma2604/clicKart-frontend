import { useCallback, useEffect, useRef, useState } from "react";

import ToastContext from "./ToastContext";
import Toast from "./Toast";

function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setToast(null);
  }, []);

  const showToast = useCallback(
    (message, type = "success", duration = 3500) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      setToast({ message, type });

      timerRef.current = setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, duration);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const success = useCallback(
    (message, duration) => showToast(message, "success", duration),
    [showToast],
  );

  const error = useCallback(
    (message, duration) => showToast(message, "error", duration),
    [showToast],
  );

  return (
    <ToastContext.Provider value={{ success, error, dismissToast }}>
      {children}

      {toast && (
        <div className="toast-container">
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={dismissToast}
          />
        </div>
      )}
    </ToastContext.Provider>
  );
}

export default ToastProvider;
