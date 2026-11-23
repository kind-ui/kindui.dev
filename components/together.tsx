"use client";
import { RotateCcw } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { type ComponentType, useEffect, useRef, useState } from "react";
import {
  Conversation,
  ConversationContent,
  ConversationRow,
  ConversationViewport,
} from "@/components/ui/conversation";
import { Markdown } from "@/components/ui/markdown";
import { Message, MessageContent } from "@/components/ui/message";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import { LeadsDonutChart, OrdersBarChart } from "./charts";
import { Reveal } from "./reveal";

const turns: { question: string; answer: string; Chart: ComponentType }[] = [
  {
    question: "How did orders do this week?",
    answer: "Orders peaked on **Friday at 121**, then eased off over the weekend.",
    Chart: OrdersBarChart,
  },
  {
    question: "Where did this week's leads come from?",
    answer: "**Email** brought the most, 128 of 351, ahead of search at 92.",
    Chart: LeadsDonutChart,
  },
];
const last = turns.length - 1;

export function Together() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [turn, setTurn] = useState(0);
  const [count, setCount] = useState(0);
  const [thinking, setThinking] = useState(true);
  const { answer } = turns[turn];

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setTurn(last);
      setThinking(false);
      setCount(turns[last].answer.length);
      return;
    }
    if (thinking) {
      const t = setTimeout(() => setThinking(false), 1200);
      return () => clearTimeout(t);
    }
    if (count < answer.length) {
      const t = setTimeout(() => setCount((c) => c + 2), 24);
      return () => clearTimeout(t);
    }
    if (turn < last) {
      const t = setTimeout(() => {
        setTurn((n) => n + 1);
        setCount(0);
        setThinking(true);
      }, 1600);
      return () => clearTimeout(t);
    }
  }, [inView, reduced, thinking, count, answer, turn]);

  const replay = () => {
    setTurn(reduced ? last : 0);
    setThinking(!reduced);
    setCount(reduced ? turns[last].answer.length : 0);
  };

  const done = !thinking && count >= answer.length;
  return (
    <section aria-labelledby="together-title" className="mx-auto max-w-[1260px] px-5 pt-20 sm:px-9 sm:pt-32">
      <Reveal>
        <h2
          id="together-title"
          className="text-center text-[clamp(32px,4vw,52px)] leading-[1.1] font-medium tracking-[-0.055em]"
        >
          Use them together.
        </h2>
        <p className="mx-auto mt-4 max-w-[520px] text-center text-lg leading-snug text-muted-foreground">
          Ask a question, get a chart back. Both libraries share the same colors and type, so they match with
          no extra styling.
        </p>
      </Reveal>
      <div className="mx-auto mt-14 mb-3 flex max-w-[1040px] justify-end px-2 text-[13px] text-[var(--home-muted-fg)]">
        <button
          type="button"
          onClick={replay}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 transition-colors hover:bg-[var(--home-muted)] hover:text-[var(--home-fg)]"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Replay
        </button>
      </div>
      <div
        ref={ref}
        className="mx-auto max-w-[1040px] rounded-[32px] border border-border bg-stage p-3 sm:p-4"
      >
        <div className="overflow-hidden rounded-[22px] border border-border bg-background shadow-[var(--home-tile-shadow)]">
          <Conversation aria-label="Conversation" messageCount={(turn + 1) * 2} className="h-[600px]">
            <ConversationViewport>
              <ConversationContent className="px-4 py-5 sm:px-8 sm:py-7">
                {turns.slice(0, turn + 1).map(({ question, answer: full, Chart }, index) => {
                  const current = index === turn;
                  const text = current ? full.slice(0, count) : full;
                  const complete = !current || done;
                  return [
                    <ConversationRow key={question} value={`question-${index}`} index={index * 2}>
                      <Message aria-label="User message" messageRole="user" text={question}>
                        <MessageContent>{question}</MessageContent>
                      </Message>
                    </ConversationRow>,
                    <ConversationRow key={full} value={`answer-${index}`} index={index * 2 + 1}>
                      <Message
                        aria-label="Assistant message"
                        messageRole="assistant"
                        text={text}
                        status={complete ? "complete" : "streaming"}
                      >
                        <MessageContent>
                          {current && thinking ? (
                            <ThinkingIndicator />
                          ) : (
                            <Markdown source={text} streaming={!complete} />
                          )}
                          {complete && (
                            <motion.div
                              initial={reduced || !current ? false : { opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.4 }}
                              className="mt-3 rounded-2xl border border-border p-3"
                            >
                              <Chart />
                            </motion.div>
                          )}
                        </MessageContent>
                      </Message>
                    </ConversationRow>,
                  ];
                })}
              </ConversationContent>
            </ConversationViewport>
          </Conversation>
        </div>
      </div>
    </section>
  );
}
