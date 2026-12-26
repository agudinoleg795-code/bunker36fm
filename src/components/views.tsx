import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { useRadio } from "../store";
import type { useChat } from "../hooks/useChat";
import { isOnAir, VK_URL } from "../lib/radio";
import type { ReplyTo } from "../lib/chat";
import { cn } from "../utils/cn";
import { IMAGES } from "../assets/images";
import { useTrackCover } from "../hooks/useTrackCover";
import { ArrowUpRightIcon, RadioIcon, SendIcon, SignalIcon } from "./icons";

const EMOJIS = [
  "🤘", "🔥", "⚡", "🎸", "🥁", "💀", "🍻", "🎧", "☢️", "🖤", "👊", "🎶",
  "😎", "🚀", "💣", "🔊", "🧨", "😈", "🦾", "🍺", "🥃", "🎤", "📻", "⭐",
];

const AVATAR_COLORS = ["#ff6b00", "#ffb800", "#a3e635", "#38bdf8", "#f472b6", "#c084fc", "#fb923c"];

function avatarStyle(name: string): CSSProperties {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 997;
  const color = AVATAR_COLORS[hash % AVATAR_COLORS.length];
  return { color, background: `${color}1f`, borderColor: `${color}55` };
}

function listenersWord(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "СЛУШАТЕЛЬ";
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return "СЛУШАТЕЛЯ";
  return "СЛУШАТЕЛЕЙ";
}

export function EtherView() {
  const {
    tab,
    status,
    track,
    nextSong,
    history,
    quality,
    setQuality,
    playing,
    connecting,
  } = useRadio();

  const trackCover = useTrackCover(track.artist, track.title, (status as Record<string, any>)?.img);

  return (
    <section className={cn("view", tab === "ether" && "active")}>
      <div className="view-head">
        <div>
          <div className="eyebrow">ОНЛАЙН-ТРАНСЛЯЦИЯ</div>
          <h1 className="view-title">ЭФИР</h1>
        </div>
        <span className="live-chip">
          <span className="live-dot" />
          LIVE
        </span>
      </div>

      <div className="now-card">
        <img
          className="now-cover"
          src={trackCover}
          alt={track.title}
          draggable={false}
          style={{ objectFit: "cover" }}
        />
        <div className="now-info">
          <div className="kicker">СЕЙЧАС ИГРАЕТ</div>
          <div className="now-title">{track.title}</div>
          <div className="now-artist">{track.artist}</div>
        </div>
        <div className="now-side">
          <span className="onair-badge">{connecting ? "CONN" : playing ? "PLAY" : "PAUSE"}</span>
          <div className={cn("eq", (playing || connecting) && "on")}>
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>

      <div className="next-card">
        <span className="next-index">01</span>
        <div className="next-body">
          <div className="kicker">СЛЕДУЮЩИЙ ТРЕК</div>
          <div className="now-title">{nextSong}</div>
        </div>
        <span className="next-ico">
          <SignalIcon />
        </span>
      </div>

      <div className="panel">
        <div className="panel-head">
          <span className="panel-title">СИГНАЛ / БИТРЕЙТ</span>
          <span className="panel-note">128 KBPS STEREO</span>
        </div>
        <div className="channel-grid" style={{ gridTemplateColumns: "1fr" }}>
          <button
            className={cn("channel", quality === 128 && "active")}
            onClick={() => setQuality(128)}
          >
            <b>128</b>
            <span>KBPS · STEREO</span>
          </button>
        </div>
        <div className="tags">
          <span className="tag">ROCK</span>
          <span className="tag">METAL</span>
          <span className="tag">PUNK</span>
          <span className="tag">GRUNGE</span>
          <span className="tag">UNDERGROUND</span>
        </div>
      </div>

      <div className="log">
        <div className="log-head">
          <span>ЖУРНАЛ ЭФИРА</span>
          <span>{history.length > 0 ? `${history.length} ЗАПИСЕЙ` : "—"}</span>
        </div>
        {history.length === 0 && (
          <div className="log-row">
            <span className="log-time">--:--</span>
            <span className="log-song">Загрузка истории эфира…</span>
          </div>
        )}
        {history.map((h, i) => (
          <div className="log-row" key={`${h.time}-${i}`}>
            <span className="log-time">{h.time || "--:--"}</span>
            <span className="log-song">{h.song}</span>
          </div>
        ))}
      </div>

      <div className="stream-note">
        ИСТОЧНИК: ОНЛАЙН-ПОТОК · {(status?.djname || "AUTO-DJ").toUpperCase()} · 24/7
      </div>
    </section>
  );
}
const VOICE_PREFIX = "VOICE_MSG::";

export function ChatView({
  chat,
  nick,
  onChangeNick,
  online,
}: {
  chat: ReturnType<typeof useChat>;
  nick: string;
  onChangeNick: () => void;
  online: number;
}) {
  const { tab } = useRadio();
  const [text, setText] = useState("");
  const [reply, setReply] = useState<ReplyTo | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [sendError, setSendError] = useState(false);

  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const boxRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);

  useEffect(() => {
    const box = boxRef.current;
    if (box && (stickRef.current || tab === "chat")) box.scrollTop = box.scrollHeight;
  }, [chat.messages, tab]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setText("");
    setReply(null);
    setEmojiOpen(false);
    setSendError(false);
    try {
      await chat.send(t, reply ?? undefined);
    } catch {
      setSendError(true);
    }
  };

  const toggleVoice = async () => {
    if (recording) {
      mediaRecRef.current?.stop();
      setRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = String(reader.result || "");
          if (base64.startsWith("data:audio")) {
            try {
              await chat.send(`${VOICE_PREFIX}${base64}`, reply ?? undefined);
              setReply(null);
            } catch {
              setSendError(true);
            }
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecRef.current = mr;
      mr.start();
      setRecSec(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        setRecSec((s) => {
          if (s >= 14) {
            mr.stop();
            setRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      alert("Разрешите доступ к микрофону в настройках браузера/приложения для записи голосовых");
    }
  };

  return (
    <section
      className={cn("view chat-view", tab === "chat" && "active")}
      style={{ paddingBottom: "8px" }}
    >
      <div
        className="nick-card"
        style={{
          padding: "6px 10px",
          marginBottom: "6px",
          minHeight: "36px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
          <div
            className="avatar"
            style={{
              ...avatarStyle(nick),
              width: "26px",
              height: "26px",
              fontSize: "12px",
              flexShrink: 0,
            }}
          >
            {nick.slice(0, 1).toUpperCase()}
          </div>
          <div
            className="nick"
            style={{ fontSize: "13px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
          >
            {nick}
          </div>
          <span style={{ fontSize: "10px", color: "#a3e635", fontWeight: 700, whiteSpace: "nowrap" }}>
            · {online} в сети
          </span>
        </div>
        <button
          className="change-btn"
          onClick={onChangeNick}
          style={{ padding: "4px 8px", fontSize: "10px", flexShrink: 0 }}
        >
          СМЕНИТЬ
        </button>
      </div>

      <div
        className="chat-stream"
        ref={boxRef}
        onScroll={() => {
          const b = boxRef.current;
          if (b) stickRef.current = b.scrollHeight - b.scrollTop - b.clientHeight < 60;
        }}
      >
        {chat.messages.length === 0 && (
          <div className="chat-empty">
            <div className="ce-ico">
              <RadioIcon />
            </div>
            <b>Тишина в эфире</b>
            <span>
              Стань первым, кто выйдет на связь.
              <br />
              Канал открыт 24/7.
            </span>
          </div>
        )}

        {chat.messages.map(([id, m]) => {
          const mine = m.sid === chat.sid;
          const author = m.nick || "Сталкер";
          const rawText = m.text || "";
          const isVoice = rawText.startsWith(VOICE_PREFIX);
          const audioSrc = isVoice ? rawText.slice(VOICE_PREFIX.length) : "";

          return (
            <div key={id} className={cn("msg-wrap", mine && "mine")}>
              <span className="avatar" style={avatarStyle(author)}>
                {author.slice(0, 1).toUpperCase()}
              </span>
              <div className="msg">
                <div className="msg-head">
                  <span className="msg-author">{author}</span>
                  <span className="msg-time">{m.time}</span>
                </div>
                {m.replyTo && (
                  <div className="msg-quote">
                    <b>{m.replyTo.nick}:</b>{" "}
                    {m.replyTo.text.startsWith(VOICE_PREFIX) ? "🎤 Голосовое сообщение" : m.replyTo.text}
                  </div>
                )}
                {isVoice ? (
                  <audio
                    controls
                    src={audioSrc}
                    style={{
                      width: "215px",
                      height: "34px",
                      marginTop: "4px",
                      filter: "invert(0.9) hue-rotate(180deg)",
                    }}
                  />
                ) : (
                  <div className="msg-text">{rawText}</div>
                )}
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
                  <button
                    className="msg-reply"
                    onClick={() =>
                      setReply({
                        nick: author,
                        text: isVoice ? "🎤 Голосовое сообщение" : rawText.slice(0, 80),
                      })
                    }
                  >
                    ОТВЕТИТЬ
                  </button>
                  {mine && (
                    <button
                      type="button"
                      className="msg-reply"
                      style={{ color: "#f87171" }}
                      onClick={() => void chat.remove(id)}
                    >
                      УДАЛИТЬ
                    </button>
                  )}
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {sendError && (
        <div className="chat-error">НЕ УДАЛОСЬ ОТПРАВИТЬ — ПРОВЕРЬ СВЯЗЬ И ПОПРОБУЙ СНОВА</div>
      )}

      <div className={cn("reply-bar", reply && "visible")}>
        <span>{reply ? `ОТВЕТ ДЛЯ ${reply.nick}: ${reply.text}` : ""}</span>
        <button type="button" onClick={() => setReply(null)} aria-label="Отменить ответ">
          ✕
        </button>
      </div>

      <form className="chat-form" onSubmit={send}>
        <div className={cn("emoji-panel", emojiOpen && "open")}>
          {EMOJIS.map((e) => (
            <button
              type="button"
              key={e}
              className="emoji-item"
              onClick={() => setText((t) => t + e)}
            >
              {e}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="emoji-btn"
          onClick={() => setEmojiOpen((o) => !o)}
          aria-label="Смайлы"
        >
          ☺
        </button>
        <input
          className="chat-input"
          value={text}
          maxLength={240}
          placeholder={recording ? `Идёт запись... 0:${String(recSec).padStart(2, "0")}` : "Сообщение в эфир…"}
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
        />
        <button
          type="button"
          onClick={() => void toggleVoice()}
          aria-label="Голосовое сообщение"
          style={{
            background: recording ? "#ef4444" : "rgba(255,107,0,0.16)",
            border: "1px solid rgba(255,107,0,0.45)",
            color: "#fff",
            borderRadius: "8px",
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
            flexShrink: 0,
            cursor: "pointer",
          }}
        >
          {recording ? "⏹" : "🎤"}
        </button>
        <button type="submit" className="send-btn" aria-label="Отправить">
          <SendIcon />
        </button>
      </form>
    </section>
  );
}
export function BunkerView({ online }: { online: number }) {
  const { tab, status, quality } = useRadio();
  const onAir = isOnAir(status);

  return (
    <section className={cn("view", tab === "bunker" && "active")}>
      <div className="view-head">
        <div>
          <div className="eyebrow">ДОСЬЕ УЗЛА</div>
          <h1 className="view-title">БУНКЕР</h1>
        </div>
        <span className={cn("live-chip", !onAir && "offline")}>
          <span className={cn("live-dot", !onAir && "off")} />
          {onAir ? "LIVE" : "OFFLINE"}
        </span>
      </div>

      <div className="poster">
        <img className="poster-img" src={IMAGES.room} alt="Радиоузел Бункер 36" draggable={false} />
        <div className="poster-overlay" />
        <div className="poster-top">
          <span className="stamp">ДОСЬЕ · 036</span>
          <div className="poster-emblem">36</div>
        </div>
        <div className="poster-bottom">
          <div className="poster-kicker">ОНЛАЙН-ВЕЩАНИЕ • ПОДЗЕМЕЛЬЕ</div>
          <div className="poster-title">
            БУНКЕР <span>36</span>
          </div>
          <div className="poster-sub">РОК ИЗ-ПОД ЗЕМЛИ • 24/7</div>
        </div>
      </div>

      <p className="about">
        Независимое подземное онлайн-радио. <b>Круглосуточный эфир без цензуры:</b> тяжёлые риффы, андеграунд и
        живое общение сталкеров в прямом эфире.
      </p>

      <div className="stats">
        <div className="stat">
          <div className="stat-label">Поток</div>
          <div className="stat-value">{quality} KBPS MP3</div>
        </div>
        <div className="stat">
          <div className="stat-label">Ведущий</div>
          <div className="stat-value">{(status?.djname || "AUTO-DJ").toUpperCase()}</div>
        </div>
        <div className="stat">
          <div className="stat-label">В бункере</div>
          <div className="stat-value">
            {online} {listenersWord(online)}
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Статус узла</div>
          <div className={cn("stat-value", onAir ? "green" : "red")}>{onAir ? "АКТИВЕН" : "ОФФЛАЙН"}</div>
        </div>
      </div>

      <div className="spec">
        <div className="spec-row">
          <span className="spec-label">ИСТОЧНИК</span>
          <span className="spec-value">ОНЛАЙН-ПОТОК</span>
        </div>
        <div className="spec-row">
          <span className="spec-label">КАЧЕСТВО</span>
          <span className="spec-value">128 KBPS STEREO</span>
        </div>
        <div className="spec-row">
          <span className="spec-label">РЕЖИМ</span>
          <span className="spec-value">24/7 • AUTO-DJ</span>
        </div>
      </div>

      <div className="section-label">СВЯЗЬ</div>
      <a href={VK_URL} target="_blank" rel="noopener noreferrer" className="vk-link">
        <span className="vk-mark">ВК</span>
        <span className="vk-info">
          <span className="vk-title">Официальная группа ВКонтакте</span>
          <span className="vk-sub">НОВОСТИ • РЕЛИЗЫ • ЭФИР</span>
        </span>
        <ArrowUpRightIcon />
      </a>

      <div className="footer-note">ОНЛАЙН-РАДИО • 24/7 • БУНКЕР 36</div>
    </section>
  );
}
