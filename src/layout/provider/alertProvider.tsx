"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import LoginAlert from "@/modules/alert/loginAlert";
import { AnimatePresence } from "motion/react";
import { usePathname } from "next/navigation";

interface AlertContextType {
  showLoginAlert: () => void;
  hideLoginAlert: () => void;
}

const AlertContext = createContext<AlertContextType | null>(null);

export function AlertProvider({ children }: { children: ReactNode }) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const pathname = usePathname();

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [loginAlert, setLoginAlert] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  const showLoginAlert = useCallback(() => {
    setLoginAlert(true);
  }, []);
  const hideLoginAlert = useCallback(() => {
    setLoginAlert(false);
  }, []);

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  useEffect(() => {
    if (loginAlert) hideLoginAlert();
  }, [pathname]);

  return (
    <AlertContext.Provider value={{ showLoginAlert, hideLoginAlert }}>
      {children}
      <AnimatePresence>
        {loginAlert && <LoginAlert onClose={hideLoginAlert} />}
      </AnimatePresence>
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);

  if (!context) {
    throw new Error("useAlert는 AlertProvider 내부에서 사용해야 합니다.");
  }

  return context;
}
