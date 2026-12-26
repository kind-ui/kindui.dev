"use client";
import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * Shows the last of `frames` until the element nears the screen, then plays them once from the first, one every
 * `stepMs`, pausing while it's off screen. `replay` plays them again from the first. The page's HTML and readers who prefer reduced motion get the last frame.
 */
export function usePlayback(frames: number, stepMs: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "100px" });
  const reducedMotion = useReducedMotion();
  const last = frames - 1;
  const [frame, setFrame] = useState(last);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (inView && !reducedMotion && !started) {
      setStarted(true);
      setFrame(0);
    }
  }, [inView, reducedMotion, started]);

  useEffect(() => {
    if (!started || !inView || reducedMotion || frame === last) return;
    const timer = setTimeout(() => setFrame(frame + 1), stepMs);
    return () => clearTimeout(timer);
  }, [started, inView, reducedMotion, frame, last, stepMs]);

  const shown = reducedMotion ? last : frame;
  const replay = () => setFrame(0);
  return { ref, frame: shown, done: shown === last, replay };
}
