import { useEffect, useRef, useCallback } from "react";
import { useLogout } from "./use-auth";
import { toast } from "sonner";

interface SessionTimeoutConfig {
  timeout?: number; // in milliseconds
  warningTime?: number; // warning before timeout
  events?: string[];
}

const DEFAULT_CONFIG: Required<SessionTimeoutConfig> = {
  timeout: 30 * 60 * 1000, // 30 minutes
  warningTime: 5 * 60 * 1000, // 5 minutes warning
  events: ["mousedown", "keydown", "scroll", "touchstart", "click"],
};

export const useSessionTimeout = (config?: SessionTimeoutConfig) => {
  const { mutate: logout } = useLogout();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const warningRef = useRef<NodeJS.Timeout | null>(null);
  const warningShownRef = useRef(false);

  const { timeout, warningTime, events } = { ...DEFAULT_CONFIG, ...config };

  const clearTimers = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningRef.current) clearTimeout(warningRef.current);
    warningShownRef.current = false;
  }, []);

  const showWarning = useCallback(() => {
    if (!warningShownRef.current) {
      warningShownRef.current = true;

      toast.warning("Session Timeout Warning", {
        description: "You will be logged out due to inactivity in 5 minutes.",
        action: {
          label: "Stay logged in",
          onClick: () => resetTimer(),
        },
        duration: warningTime,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [warningTime]);

  const resetTimer = useCallback(() => {
    clearTimers();

    warningRef.current = setTimeout(showWarning, timeout - warningTime);

    timeoutRef.current = setTimeout(() => {
      toast.error("Session expired due to inactivity");
      logout();
    }, timeout);
  }, [timeout, warningTime, logout, clearTimers, showWarning]);

  useEffect(() => {
    const handleUserActivity = () => {
      if (warningShownRef.current) {
        toast.dismiss();
      }
      resetTimer();
    };

    // Add event listeners
    events.forEach((event) => {
      document.addEventListener(event, handleUserActivity);
    });

    // Start timer
    resetTimer();

    // Cleanup
    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, handleUserActivity);
      });
      clearTimers();
    };
  }, [events, resetTimer, clearTimers]);

  return { resetTimer };
};
