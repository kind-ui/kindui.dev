"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function RotatingPill<T extends string>({
  items,
  label,
  hint,
  offset = 0,
  face = (item) => item,
}: {
  items: readonly T[];
  /** What a screen reader reads in place of the rotating face. */
  label: string;
  /** Describes what a click does. */
  hint: string;
  /** Delays the first turn, in ms, so pills side by side don't turn together. */
  offset?: number;
  face?: (item: T) => ReactNode;
}) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState<number>();
  const measureRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const item = items[index];
  const hintId = useId();

  useEffect(() => {
    if (reduced || paused) return;
    const next = () => {
      if (!document.hidden) setIndex((i) => (i + 1) % items.length);
    };
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 2600);
    }, 2600 + offset);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, [paused, reduced, items.length, offset]);

  // The sizer holds the current item, so observing it re-measures whenever the item changes.
  useLayoutEffect(() => {
    const measure = measureRef.current;
    const button = buttonRef.current;
    if (!measure || !button) return;
    const update = () => {
      const s = getComputedStyle(button);
      const chrome =
        Number.parseFloat(s.paddingLeft) +
        Number.parseFloat(s.paddingRight) +
        Number.parseFloat(s.borderLeftWidth) +
        Number.parseFloat(s.borderRightWidth);
      setWidth(Math.ceil(measure.getBoundingClientRect().width + chrome));
    };
    const observer = new ResizeObserver(update);
    observer.observe(measure);
    void document.fonts.ready.then(update);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      className="pill"
      animate={{ width: width ?? "auto" }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
      aria-describedby={hintId}
      onClick={() => setIndex((i) => (i + 1) % items.length)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="sr-only">{label}</span>
      <span id={hintId} hidden>
        {hint}
      </span>
      <span ref={measureRef} className="pill-sizer" aria-hidden>
        {face(item)}
      </span>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={item}
          aria-hidden
          className="pill-face"
          initial={reduced ? false : { y: "55%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: "-55%", opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.2, ease }}
        >
          {face(item)}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
