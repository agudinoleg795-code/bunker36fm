import { useEffect, useState, type CSSProperties } from "react";
import { useRadio } from "../store";
import { cn } from "../utils/cn";
import { IMAGES } from "../assets/images";
import { useTrackCover } from "../hooks/useTrackCover";
import { postChatMessage, FB_BASE } from "../lib/chat";

import {
  ChevronRightIcon,
  MoonIcon,
  MuteIcon,
  PauseIcon,
  PlayIcon,
  SignalIcon,
  VolIcon,
} from "./icons";

const WAVE = [
  7, 12, 8, 15, 10, 6, 13, 9, 16, 7, 11, 6, 14, 10, 17, 8, 12, 6, 15, 9, 13, 7, 16, 10, 8, 14, 11, 6,
];

export function PlayerView() {
  const {
    tab,
    setTab,
    playing,
    connecting,
    togglePlay,
    quality,
    setQuality,
    
    recheck32,
    volume,
    setVolume,
    toggleMute,
    status,
    track,
    nextSong,
    history,
    playbackError,
    notice,
    dismissNotice,
    sleep,
    sleepRemaining,
    armSleepMins,
    armSleepTrack,
    cancelSleep,
  } = useRadio();

  const [sleepMenuOpen, setSleepMenuOpen] = useState(false);
  const trackCover = useTrackCover(track.artist, track.title, (status as Record<string, any>)?.img);
  const [rockCount, setRockCount] = useState(0);
  const [toastCount, setToastCount] = useState(0);
  const [reactFlash, setReactFlash] = useState<"rock" | "toast" | null>(null);

  const trackKey = `${track.artist}-${track.title}`.replace(/[^a-zA-Zа-яА-Я0-9_-]/g, "_").slice(0, 60) || "live";

  useEffect(() => {
    let alive = true;
    const loadCounts = async () => {
      try {
        const [r1, r2] = await Promise.all([
          fetch(`${FB_BASE}/reactions/rock/${trackKey}.json`).then((r) => r.json()),
          fetch(`${FB_BASE}/reactions/toast.json`).then((r) => r.json()),
        ]);
        if (!alive) return;
        setRockCount(Number(r1) || 0);
        setToastCount(Number(r2) || 0);
      } catch {
        /* noop */
      }
    };
    loadCounts();
    const id = setInterval(loadCounts, 12000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [trackKey]);

  const sendReaction = async (type: "rock" | "toast") => {
    if (reactFlash) return;
    setReactFlash(type);
    try {
      navigator.vibrate?.(45);
    } catch {
      /* noop */
    }
    const trackLabel = `${track.artist} — ${track.title}`;
    try {
      if (type === "rock") {
        const nextVal = rockCount + 1;
        setRockCount(nextVal);
        await Promise.all([
          fetch(`${FB_BASE}/reactions/rock/${trackKey}.json`, {
            method: "PUT",
            body: JSON.stringify(nextVal),
          }),
          postChatMessage(`🤘 КАЧАЕТ: ${trackLabel}`),
        ]);
      } else {
        const nextVal = toastCount + 1;
        setToastCount(nextVal);
        await Promise.all([
          fetch(`${FB_BASE}/reactions/toast.json`, {
            method: "PUT",
            body: JSON.stringify(nextVal),
          }),
          postChatMessage(`🥃 ЧОКНУЛСЯ ЗА ЭФИР: ${trackLabel}`),
        ]);
      }
    } catch {
      /* noop */
    }
    setTimeout(() => setReactFlash(null), 1500);
  };

  useEffect(() => {
    if (!sleepMenuOpen) return;
    const close = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".sleep-menu") && !t.closest(".sleep-btn")) setSleepMenuOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [sleepMenuOpen]);

  const sleepLabel = !sleep
    ? "СОН"
    : sleep.kind === "track"
      ? "ТРЕК"
      : `${String(Math.floor(sleepRemaining / 60)).padStart(2, "0")}:${String(sleepRemaining % 60).padStart(2, "0")}`;

  const connLabel = playbackError
    ? "ОШИБКА СВЯЗИ"
    : connecting
      ? "ПОДКЛЮЧЕНИЕ…"
      : playing
        ? "В ЭФИРЕ"
        : "ПАУЗА";

  return (
    <section className={cn("view", tab === "player" && "active")}>
       <div
     className={cn("hero", (playing || connecting) && "playing")}
     style={{
       minHeight: "175px",
       height: "175px",
       padding: "12px 14px",
       marginLeft: "-6px",
       marginRight: "-6px",
       width: "calc(100% + 12px)",
     }}
   >
         
        
        
        <img className="hero-img" src={IMAGES.stage} alt="Подземная сцена БУНКЕР 36" draggable={false} />
        <div className="hero-shade" />
        <span className="hc tl" />
        <span className="hc tr" />
        <span className="hc bl" />
        <span className="hc br" />

        <div className="hero-top">
          <span className="chip-live">
            <span className="live-dot" />
            LIVE
          </span>
          <span className="chip-code">MP3 · {quality} KBPS</span>
        </div>

                                <div
          className="hero-body"
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "12px",
            paddingBottom: "4px",
          }}
        >
          <div className="hero-text" style={{ flex: 1, minWidth: 0 }}>
            <div className="hero-kicker">СЕЙЧАС В ЭФИРЕ</div>
            <div className="hero-title">{track.title}</div>
            <div className="hero-artist">{track.artist}</div>
          </div>
          
                      <div
            className="hero-cover-wrap"
            style={{
              width: "96px",
              height: "96px",
              minWidth: "96px",
              
              
              margin: 0,
              transform: "none",
              borderRadius: "10px",
              overflow: "hidden",
              border: "2px solid rgba(255, 107, 0, 0.8)",
              boxShadow: "0 6px 20px rgba(0, 0, 0, 0.8)",
              position: "relative",
            }}
          >
                        

                      

            <img
              className="hero-cover"
              src={trackCover}
              alt={track.title}
              draggable={false}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
        </div>

      </div>

      <div className="signal-row">
        <span className="signal-label">СИГНАЛ</span>
        <div className={cn("signal-wave", (playing || connecting) && "on")}>
          {WAVE.map((h, i) => (
            <span key={i} style={{ height: `${h}px`, animationDelay: `${-i * 0.055}s` } as CSSProperties} />
          ))}
        </div>
        <span className="signal-dj">{status?.djname?.toUpperCase() || "AUTO-DJ"}</span>
      </div>

      {playbackError ? (
        <div className="stream-alert err">
          <span className="sa-text">{playbackError}</span>
          <span className="sa-actions">
            <button onClick={togglePlay}>ПОВТОРИТЬ</button>
          </span>
        </div>
      ) : notice ? (
        <div className="stream-alert info">
          <span className="sa-text">{notice}</span>
          <span className="sa-actions">
            <button onClick={recheck32}>ПРОВЕРИТЬ</button>
            <button className="sa-x" onClick={dismissNotice} aria-label="Закрыть">
              ✕
            </button>
          </span>
        </div>
      ) : null}

            <div
        className={cn("deck", (playing || connecting) && "playing")}
        style={{
          marginLeft: "-6px",
          marginRight: "-6px",
          width: "calc(100% + 12px)",
        }}
      >
      
        <div className="deck-head">
          <span>ДЕКА · БУНКЕР 36</span>
          <span className={cn("deck-state", connecting && "wait", playing && "on", playbackError && "err")}>
            {connLabel}
          </span>
          <div className={cn("vu", (playing || connecting) && "on")}>
            {Array.from({ length: 9 }).map((_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>

        <div className="deck-main">
          
                      <div className="deck-side">
            <span className="micro">БИТРЕЙТ</span>
            <div className="q-toggle">
              <button className="q-btn active" onClick={() => setQuality(128)}>
                128 KBPS
              </button>
            </div>
            <span className="q-hint" style={{ color: "var(--acid)" }}>STEREO</span>
          </div>
          

          <div className="play-wrap">
            <span className={cn("play-ring", connecting && "fast")} />
            <button
              className={cn("play-btn", !playing && !connecting && "paused")}
              onClick={togglePlay}
              aria-label={playing ? "Пауза" : connecting ? "Подключение" : "Слушать радио"}
              aria-busy={connecting}
            >
              {connecting ? <span className="btn-spin" /> : playing ? <PauseIcon /> : <PlayIcon />}
            </button>
          </div>

          <div className="deck-side right">
            <span className="micro">ТАЙМЕР СНА</span>
            <div className="sleep-wrap">
              <div className={cn("sleep-menu", sleepMenuOpen && "open")}>
                <div className="sm-note">ОТКЛЮЧИТЬ ЭФИР ЧЕРЕЗ</div>
                {[15, 30, 60].map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      armSleepMins(m);
                      setSleepMenuOpen(false);
                    }}
                  >
                    {m} минут
                  </button>
                ))}
                <button
                  onClick={() => {
                    armSleepTrack();
                    setSleepMenuOpen(false);
                  }}
                >
                  До конца трека
                </button>
              </div>
              <button
                className={cn("sleep-btn", sleep && "armed")}
                onClick={() => {
                  if (sleep) {
                    cancelSleep();
                    setSleepMenuOpen(false);
                  } else {
                    setSleepMenuOpen((o) => !o);
                  }
                }}
                aria-label="Таймер сна"
              >
                <MoonIcon />
                <span className="sl-text">{sleepLabel}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="deck-vol">
          <button className="vol-btn" onClick={toggleMute} aria-label="Звук">
            {volume === 0 ? <MuteIcon /> : <VolIcon />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            className="vol-slider"
            style={{ "--vol": `${Math.round(volume * 100)}%` } as CSSProperties}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            aria-label="Громкость"
          />
          <span className="vol-value">{Math.round(volume * 100)}%</span>
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "8px",
          marginLeft: "-6px",
          marginRight: "-6px",
          width: "calc(100% + 12px)",
          marginTop: "2px",
          marginBottom: "2px",
        }}
      >
        <button
          type="button"
          onClick={() => sendReaction("rock")}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "11px 12px",
            borderRadius: "10px",
            border:
              reactFlash === "rock"
                ? "1px solid #ff6b00"
                : "1px solid rgba(255, 107, 0, 0.45)",
            background:
              reactFlash === "rock"
                ? "rgba(255, 107, 0, 0.28)"
                : "linear-gradient(180deg, rgba(26, 26, 30, 0.95), rgba(14, 14, 17, 0.98))",
            color: "#f4f4f5",
            fontWeight: 800,
            fontSize: "12px",
            letterSpacing: "0.5px",
            cursor: "pointer",
            boxShadow:
              reactFlash === "rock"
                ? "0 0 18px rgba(255, 107, 0, 0.55)"
                : "0 4px 12px rgba(0, 0, 0, 0.45)",
            transition: "all 0.15s ease",
          }}
        >
          <span>🤘 КАЧАЕТ!</span>
          <span
            style={{
              background: "rgba(255, 107, 0, 0.22)",
              color: "#ff8c3a",
              padding: "2px 7px",
              borderRadius: "6px",
              fontSize: "11px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {rockCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => sendReaction("toast")}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "11px 12px",
            borderRadius: "10px",
            border:
              reactFlash === "toast"
                ? "1px solid #f59e0b"
                : "1px solid rgba(245, 158, 11, 0.4)",
            background:
              reactFlash === "toast"
                ? "rgba(245, 158, 11, 0.25)"
                : "linear-gradient(180deg, rgba(26, 26, 30, 0.95), rgba(14, 14, 17, 0.98))",
            color: "#f4f4f5",
            fontWeight: 800,
            fontSize: "12px",
            letterSpacing: "0.5px",
            cursor: "pointer",
            boxShadow:
              reactFlash === "toast"
                ? "0 0 18px rgba(245, 158, 11, 0.5)"
                : "0 4px 12px rgba(0, 0, 0, 0.45)",
            transition: "all 0.15s ease",
          }}
        >
          <span>🥃 ЧОКНУТЬСЯ!</span>
          <span
            style={{
              background: "rgba(245, 158, 11, 0.2)",
              color: "#fbbf24",
              padding: "2px 7px",
              borderRadius: "6px",
              fontSize: "11px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {toastCount}
          </span>
        </button>
      </div>

      <div className="queue">
        <div className="queue-head">
          <span className="next-kicker">ОЧЕРЕДЬ ЭФИРА</span>
          <button className="queue-all" onClick={() => setTab("ether")}>
            ВЕСЬ ЭФИР <ChevronRightIcon />
          </button>
        </div>
        <button className="queue-row" onClick={() => setTab("ether")}>
          <span className="queue-idx">01</span>
          <span className="queue-name">{nextSong}</span>
          <SignalIcon />
        </button>
        <button className="queue-row" onClick={() => setTab("ether")}>
          <span className="queue-idx">02</span>
          <span className="queue-name">{history[0]?.song || "Подбор трека в процессе"}</span>
          <span className="queue-tag">ИГРАЛ</span>
        </button>
      </div>
        
        
      
      <div className="player-note">ПРЯМОЙ ОНЛАЙН-ПОТОК · БЕЗ РЕКЛАМЫ · 24/7</div>
    </section>
  );
}
