"use client";

import {
  motion,
  TargetAndTransition,
  Transition,
  VariantLabels,
} from "framer-motion";
import { CSSProperties } from "react";

interface IProps {
  children: React.ReactNode;
  type?: "fadeIn" | "fadeUp" | "fadeDown" | "zoomIn";
  className?: string;
  ref?: React.RefObject<HTMLDivElement | null>;
  style?: CSSProperties;
  duration?: number;
}

const Motion = ({
  children,
  type,
  className,
  ref,
  style,
  duration = 0.2,
}: IProps) => {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  // 디폴트값: fadeUp
  let initial: boolean | TargetAndTransition | VariantLabels | undefined = {
    y: 12,
    opacity: 0,
  };
  let animate: boolean | TargetAndTransition | VariantLabels | undefined = {
    y: 0,
    opacity: 1,
  };
  let exit: TargetAndTransition | VariantLabels | undefined = {
    y: 12,
    opacity: 0,
  };
  let transition: Transition<any> | undefined = {
    duration: duration,
  };

  if (type === "fadeIn") {
    initial = {
      opacity: 0,
    };
    animate = {
      opacity: 1,
    };
    exit = {
      opacity: 0,
    };
  } else if (type === "fadeDown") {
    initial = {
      y: -12,
      opacity: 0,
    };
    animate = {
      y: 0,
      opacity: 1,
    };
    exit = {
      y: -12,
      opacity: 0,
    };
  } else if (type === "zoomIn") {
    initial = {
      opacity: 0,
      scale: 0.9,
    };
    animate = {
      opacity: 1,
      scale: 1,
    };
    exit = {
      opacity: 0,
      scale: 0.9,
    };
  }

  return (
    <motion.div
      initial={initial}
      animate={animate}
      exit={exit}
      transition={transition}
      className={className}
      ref={ref}
      style={style}
    >
      {children}
    </motion.div>
  );
};

export default Motion;
