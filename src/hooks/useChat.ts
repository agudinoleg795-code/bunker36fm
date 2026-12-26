import { useCallback, useEffect, useRef, useState } from "react";
import {
  deleteChatMessage,
  dropPresence,
  fetchChat,
  fetchPresenceCount,
  getSid,
  pingPresence,
  postChatMessage,
  type ChatMsg,
  type ReplyTo,
} from "../lib/chat";

export function useChat() {
  const [sid] = useState(() => getSid());
  const [messages, setMessages] = useState<[string, ChatMsg][]>([]);
  const [online, setOnline] = useState(1);
  const [tick, setTick] = useState(0);
  const lastHash = useRef("");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const entries = await fetchChat();
        if (!alive) return;
        const hash = JSON.stringify(entries.map((e) => e[0]));
        if (hash !== lastHash.current) {
          lastHash.current = hash;
          setMessages(entries);
        }
      } catch {
        /* firebase недоступен — просто ждём следующего тика */
      }
    };
    void load();
    const id = setInterval(load, 4000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [tick]);

  useEffect(() => {
    let alive = true;
    const loop = async () => {
      try {
        await pingPresence(sid);
        const n = await fetchPresenceCount();
        if (alive) setOnline(n);
      } catch {
        /* noop */
      }
    };
    void loop();
    const id = setInterval(loop, 25000);
    const onUnload = () => {
      void dropPresence(sid);
    };
    window.addEventListener("beforeunload", onUnload);
    return () => {
      alive = false;
      clearInterval(id);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [sid]);

  const send = useCallback(async (text: string, replyTo?: ReplyTo) => {
    await postChatMessage(text, replyTo);
    setTick((t) => t + 1);
  }, []);

  const remove = useCallback(async (id: string) => {
    setMessages((prev) => prev.filter(([msgId]) => msgId !== id));
    await deleteChatMessage(id);
    setTick((t) => t + 1);
  }, []);

  return { messages, online, sid, send, remove };
}
