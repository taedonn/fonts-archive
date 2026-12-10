"use client";

import {
  motion,
  TargetAndTransition,
  Transition,
  VariantLabels,
} from "framer-motion";

interface IProps {
  children: React.ReactNode;
  type?: "fadeIn" | "zoomIn";
  className?: string;
  ref?: React.RefObject<HTMLDivElement | null>;
}

const Motion = (props: IProps) => {
  /**
   * =====================================================================
   *  지역변수 선언부
   * =====================================================================
   */
  const { children, type, className, ref } = props;

  // 디폴트값: fadeIn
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
    duration: 0.2,
  };

  if (type === "zoomIn") {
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
    >
      {children}
    </motion.div>
  );
};

export default Motion;
