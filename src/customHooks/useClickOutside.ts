import { RefObject, useEffect, useRef } from "react";

/**
 * =====================================================================
 *  인터페이스 선언부
 * =====================================================================
 */
interface IProps {
  refs: RefObject<HTMLElement | null> | RefObject<HTMLElement | null>[],
  active: boolean,
  onClose: () => void,
  onKeydown?: (e: KeyboardEvent) => void,
  closeOnScroll?: boolean,
  blockScrollOnActive?: boolean,
}

/**
 * =====================================================================
 *  유틸 선언부
 * =====================================================================
 */
/**
 * 스크롤 잠금 유틸
 * - 팝업이 동시에 여러 개 열려도 안전하도록 참조 카운트로 관리
 */
let scrollLockCount = 0;
let prevBodyOverflow = "";

const lockScroll = (): void => {
  if (scrollLockCount === 0) {
    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLockCount += 1;
};

const unlockScroll = (): void => {
  scrollLockCount = Math.max(0, scrollLockCount - 1);

  if (scrollLockCount === 0) {
    document.body.style.overflow = prevBodyOverflow;
  }
};

/**
 * 영역 외 클릭 감지 (활성화되어 있을 때만 리스너 등록)
 * - refs가 여러 개면 전달된 영역 모두의 바깥을 클릭했을 때만 onClose를 실행
 */
export const useClickOutside = ({
  refs,
  active,
  onClose,
  onKeydown,
  closeOnScroll = false,
  blockScrollOnActive = false,
}: IProps): void => {
  // 최신 값 유지 (인라인 배열·함수를 넘겨도 리스너가 재등록되지 않음)
  const refsRef = useRef(refs);
  const onCloseRef = useRef(onClose);
  const onKeydownRef = useRef(onKeydown);
  const hasKeydown = onKeydown !== undefined;

  useEffect(() => {
    refsRef.current = refs;
    onCloseRef.current = onClose;
    onKeydownRef.current = onKeydown;
  });

  /**
   * 팝업 외 영역 클릭 시 닫기
   */
  useEffect(() => {
    if (!active) return;

    const handlePointerDown = (e: PointerEvent): void => {
      const list = Array.isArray(refsRef.current)
        ? refsRef.current
        : [refsRef.current];
      const elements = list
        .map((ref) => ref.current)
        .filter((el): el is HTMLElement => el !== null);

      // 마운트된 영역이 없으면 판단하지 않음
      if (elements.length === 0) return;

      // composedPath: 이벤트 발생 시점의 경로라 DOM이 바뀌어도, shadow DOM에서도 정확함
      const path = e.composedPath();
      const isInside = elements.some((el) => path.includes(el));

      if (!isInside) onCloseRef.current();
    };

    // capture: 내부에서 stopPropagation()을 호출해도 감지
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () =>
      document.removeEventListener("pointerdown", handlePointerDown, true);
  }, [active]);

  /**
   * 팝업 활성화 되어 있을 때 키 입력 감지
   */
  useEffect(() => {
    if (!active || !hasKeydown) return;

    // 고정된 래퍼를 등록하고, 실제 호출은 항상 최신 핸들러로 위임
    const handleKeydown = (e: KeyboardEvent): void => {
      onKeydownRef.current?.(e);
    };

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [active, hasKeydown]);

  /**
   * 팝업 활성화 되어 있을 때 스크롤 시 닫기
   */
  useEffect(() => {
    if (!active || !closeOnScroll) return;

    const handleScroll = (): void => {
      onCloseRef.current();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [active, closeOnScroll]);

  /**
   * 팝업 활성화 되어 있을 때 스크롤 잠금
   */
  useEffect(() => {
    if (!active || !blockScrollOnActive) return;

    lockScroll();
    return unlockScroll;
  }, [active, blockScrollOnActive]);
}