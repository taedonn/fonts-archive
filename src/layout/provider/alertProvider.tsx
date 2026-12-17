"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import FloatingAlert from "@/modules/alert/floatingAlert";
import LoginAlert from "@/modules/alert/loginAlert";
import { usePathname } from "next/navigation";

export interface AlertContextType {
  showAlert: (status: TAlertStatus, message: ReactNode) => void;
  hideAlert: () => void;
  showLoginAlert: () => void;
  hideLoginAlert: () => void;
}

export const AlertContext = createContext<AlertContextType | null>(null);

export function AlertProvider({ children }: { children: ReactNode }) {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const pathname = usePathname();

  /**
   * =====================================================================
   *  useRef 선언부
   * =====================================================================
   */
  // 알럿 고유 id (같은 메시지를 연달아 띄워도 애니메이션/타이머가 다시 시작되도록)
  const alertIdRef = useRef<number>(0);

  /**
   * =====================================================================
   *  useState 선언부
   * =====================================================================
   */
  const [alert, setAlert] = useState<IFloatingAlert | null>(null);
  const [loginAlert, setLoginAlert] = useState<boolean>(false);

  /**
   * =====================================================================
   *  지역함수 선언부
   * =====================================================================
   */
  const showAlert = useCallback((status: TAlertStatus, message: ReactNode) => {
    alertIdRef.current += 1;
    setAlert({ id: alertIdRef.current, status, message });
  }, []);
  const hideAlert = useCallback(() => {
    setAlert(null);
  }, []);
  const showLoginAlert = useCallback(() => {
    setLoginAlert(true);
  }, []);
  const hideLoginAlert = useCallback(() => {
    setLoginAlert(false);
  }, []);

  const value = useMemo(
    () => ({ showAlert, hideAlert, showLoginAlert, hideLoginAlert }),
    [showAlert, hideAlert, showLoginAlert, hideLoginAlert],
  );

  /**
   * =====================================================================
   *  useEffect 선언부
   * =====================================================================
   */
  // 페이지 이동 시 알럿 닫기
  useEffect(() => {
    hideAlert();
    hideLoginAlert();
  }, [pathname]);

  return (
    <AlertContext.Provider value={value}>
      {children}
      <FloatingAlert alert={alert} onClose={hideAlert} />
      <LoginAlert isActive={loginAlert} onClose={hideLoginAlert} />
    </AlertContext.Provider>
  );
}
