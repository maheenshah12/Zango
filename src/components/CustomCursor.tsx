"use client";

import { useEffect, useRef, useState } from "react";

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], summary';
const INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointerQuery.matches) {
      return;
    }

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reducedMotionQuery.matches;

    const frameId = window.requestAnimationFrame(() => setEnabled(true));

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
    };

    const handleMouseMove = (event: MouseEvent) => {
      targetPos.current.x = event.clientX;
      targetPos.current.y = event.clientY;
      setVisible(true);

      const target = event.target as HTMLElement | null;
      const isInput = Boolean(target?.closest(INPUT_SELECTOR));
      setHovering(!isInput && Boolean(target?.closest(INTERACTIVE_SELECTOR)));
    };

    const handleMouseDown = () => setPressed(true);
    const handleMouseUp = () => setPressed(false);
    const handleMouseLeave = () => {
      setVisible(false);
      setHovering(false);
      setPressed(false);
    };

    const animate = () => {
      const node = cursorRef.current;
      if (node) {
        if (reduceMotion) {
          currentPos.current.x = targetPos.current.x;
          currentPos.current.y = targetPos.current.y;
        } else {
          currentPos.current.x += (targetPos.current.x - currentPos.current.x) * 0.28;
          currentPos.current.y += (targetPos.current.y - currentPos.current.y) * 0.28;
        }

        node.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0)`;
      }
      rafId.current = window.requestAnimationFrame(animate);
    };

    rafId.current = window.requestAnimationFrame(animate);
    reducedMotionQuery.addEventListener("change", handleMotionChange);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.cancelAnimationFrame(frameId);
      if (rafId.current !== null) {
        window.cancelAnimationFrame(rafId.current);
      }
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.documentElement.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  if (!enabled) {
    return null;
  }

  const size = hovering ? 24 : 16;
  const scale = pressed ? 0.8 : 1;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999]"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 150ms ease",
      }}
    >
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          marginLeft: `${-size / 2}px`,
          marginTop: `${-size / 2}px`,
          transform: `scale(${scale})`,
          backgroundColor: hovering ? "rgba(250, 204, 21, 0.25)" : "#FACC15",
          border: "2px solid #171717",
          borderRadius: "9999px",
          boxShadow: hovering ? "none" : "2px 2px 0 #171717",
          transition:
            "width 160ms cubic-bezier(0.22, 1, 0.36, 1), height 160ms cubic-bezier(0.22, 1, 0.36, 1), margin 160ms cubic-bezier(0.22, 1, 0.36, 1), transform 100ms ease, background-color 160ms ease, box-shadow 160ms ease",
        }}
      />
    </div>
  );
}
