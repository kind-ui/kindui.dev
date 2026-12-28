import { highlight } from "fumadocs-core/highlight";
import type { Framework } from "@/lib/framework";
import { homepageFrameworks } from "@/lib/framework";
import { links } from "@/lib/links";
import { FrameworkTabs } from "./framework-tabs";
import { SectionHeading } from "./section-heading";

// The chat guide's example in each framework, without its model and approval controls.
const snippets: Record<Framework, { file: string; lang: string; code: string }> = {
  React: {
    file: "chat.tsx",
    lang: "tsx",
    code: `"use client";
import { useChat } from "@ai-sdk/react";
import { ChatComposer, ChatConversation } from "@/components/ui/ai-sdk-chat";

export default function Chat() {
  const chat = useChat();

  return (
    <div className="flex h-96 flex-col gap-3">
      <ChatConversation chat={chat} aria-label="Chat" className="min-h-0 flex-1" />
      <ChatComposer chat={chat} aria-label="Message" placeholder="Ask anything" />
    </div>
  );
}`,
  },
  Vue: {
    file: "Chat.vue",
    lang: "vue",
    code: `<script setup lang="ts">
import { useChat } from "@ai-sdk/vue";
import { ChatComposer, ChatConversation } from "@/components/ui/vue/ai-sdk-chat";

const chat = useChat();
</script>

<template>
  <div class="flex h-96 flex-col gap-3">
    <ChatConversation :chat="chat" aria-label="Chat" class="min-h-0 flex-1" />
    <ChatComposer :chat="chat" aria-label="Message" placeholder="Ask anything" />
  </div>
</template>`,
  },
  Svelte: {
    file: "Chat.svelte",
    lang: "svelte",
    code: `<script lang="ts">
  import { Chat } from "@ai-sdk/svelte";
  import { ChatComposer, ChatConversation } from "@/components/ui/svelte/ai-sdk-chat/index.js";

  const chat = new Chat({});
</script>

<div class="flex h-96 flex-col gap-3">
  <ChatConversation {chat} aria-label="Chat" class="min-h-0 flex-1" />
  <ChatComposer {chat} aria-label="Message" placeholder="Ask anything" />
</div>`,
  },
  Solid: {
    file: "chat.tsx",
    lang: "tsx",
    code: `import { ChatComposer, ChatConversation, createChat } from "@/components/ui/solid/ai-sdk-chat";

export default function Chat() {
  const chat = createChat();

  return (
    <div class="flex h-96 flex-col gap-3">
      <ChatConversation chat={chat} aria-label="Chat" class="min-h-0 flex-1" />
      <ChatComposer chat={chat} aria-label="Message" placeholder="Ask anything" />
    </div>
  );
}`,
  },
  "Web Components": {
    file: "chat.ts",
    lang: "ts",
    code: `import { bindChat, createChat } from "@/components/ui/web/ai-sdk-chat";
import { defineComposer, type KindComposerElement } from "@/components/ui/web/composer";
import { defineConversation, type KindConversationElement } from "@/components/ui/web/conversation";

defineConversation();
defineComposer();

// The page holds a <kind-conversation> and a <kind-composer>, written out in the guide.
const chat = createChat();

bindChat(chat, {
  conversation: document.querySelector("kind-conversation") as KindConversationElement,
  composer: document.querySelector("kind-composer") as KindComposerElement,
});`,
  },
};

export async function FrameworkCode() {
  const tabs = await Promise.all(
    homepageFrameworks.map(async ({ name, icon }) => {
      const { file, lang, code } = snippets[name];
      return {
        name,
        icon,
        file,
        code: await highlight(code, {
          lang,
          themes: { light: "github-light", dark: "github-dark" },
          defaultColor: false,
        }),
      };
    }),
  );
  return (
    <section aria-labelledby="framework-title" className="mx-auto max-w-[1392px] px-3 pt-32 sm:px-6">
      <SectionHeading
        id="framework-title"
        title="Your framework."
        docs={{ label: "Build a chat with the AI SDK", href: links.agentUiChatGuide }}
      >
        The same chat in each one: <code className="font-mono text-[0.9em]">useChat()</code> in React and Vue,{" "}
        <code className="font-mono text-[0.9em]">new Chat()</code> in Svelte, and{" "}
        <code className="font-mono text-[0.9em]">createChat()</code> in Solid and Web Components. Each layer
        renders the same primitive, so the options, keys and screen reader announcements match.
      </SectionHeading>
      <FrameworkTabs tabs={tabs} />
    </section>
  );
}
