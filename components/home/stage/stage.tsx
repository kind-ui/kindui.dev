"use client";
import { RotateCcw } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { Callouts } from "./callouts";
import { frameAt, scriptEnd } from "./script";

const ReactStage = dynamic(() => import("./react-stage").then((m) => m.ReactStage));

const tick = 40;
const ease = [0.22, 1, 0.36, 1] as const;

/** Plays the script once the stage scrolls into view; reduced motion jumps to its end. */
function useScript(inView: boolean) {
  const reduced = useReducedMotion();
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    if (reduced) setT(scriptEnd);
    else setPlaying(true);
  }, [inView, reduced]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (!document.hidden) setT((t) => Math.min(t + tick, scriptEnd));
    }, tick);
    return () => clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (t >= scriptEnd) setPlaying(false);
  }, [t]);

  const replay = () => {
    setT(reduced ? scriptEnd : 0);
    setPlaying(!reduced);
  };
  return { t, replay };
}

export function Stage() {
  const reduced = useReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, { once: true, amount: 0.4 });
  const near = useInView(frameRef, { once: true, margin: "600px 0px" });
  const [run, setRun] = useState(0);
  const { t, replay } = useScript(inView);
  const frame = useMemo(() => frameAt(t), [t]);

  return (
    <section aria-labelledby="stage-title">
      <h2 id="stage-title" className="sr-only">
        A coding agent, built from Agent UI components
      </h2>
      <div ref={container} className="relative lg:px-[180px]">
        <motion.div
          initial={{ y: 24 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduced ? 0 : 0.8, ease }}
          className="rounded-[32px] bg-tile p-3 sm:p-4"
        >
          <div
            ref={frameRef}
            className="relative h-[680px] overflow-hidden rounded-[22px] border border-border bg-background shadow-[0_18px_50px_-24px_#00000040]"
          >
            {near && <ReactStage key={run} frame={frame} />}
          </div>
        </motion.div>
        <div className="mt-3 flex justify-end px-2 text-[13px] text-muted-foreground">
          <button
            type="button"
            onClick={() => {
              setRun((run) => run + 1);
              replay();
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Replay
          </button>
        </div>
        <Callouts container={container} frame={frameRef} tick={t} />
      </div>
    </section>
  );
}
