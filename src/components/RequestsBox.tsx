import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { FB_BASE, getNick, getSid, postChatMessage } from "../lib/chat";
import roomBg from "../../room.jpg";
const DJ_PASS = "Sk6208031994";
const TABLE_URL = "https://myradio24.com/ru/table/bunker36fm";
  
  

type ReqStatus = "pending" | "approved" | "rejected";
interface TrackReq {
  track: string; link?: string; note?: string; nick: string; sid: string;
  time: string; status: ReqStatus; verdict?: string;
}

const sBox: CSSProperties = { marginTop: 12, border: "1px solid rgba(255,107,0,.35)" };
const sRow: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" };
const sIn: CSSProperties = { background: "#121216", border: "1px solid #333", borderRadius: 6, padding: "7px 8px", color: "#fff", fontSize: 12, width: "100%" };
const sBtn: CSSProperties = { background: "#ff6b00", color: "#09090b", border: "none", borderRadius: 6, padding: "6px 10px", fontWeight: 700, fontSize: 11, cursor: "pointer" };
const sBtnAlt: CSSProperties = { background: "#1e1e26", color: "#ff8a3d", border: "1px solid rgba(255,107,0,.5)", borderRadius: 6, padding: "6px 10px", fontWeight: 700, fontSize: 11, cursor: "pointer" };
const sMini: CSSProperties = { borderRadius: 4, padding: "3px 7px", fontSize: 10, fontWeight: 700, cursor: "pointer" };

export function RequestsBox() {
  const [items, setItems] = useState<[string, TrackReq][]>([]);
  const [track, setTrack] = useState("");
  const [link, setLink] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [isDj, setIsDj] = useState(() => localStorage.getItem("b36_dj_auth") === "1");
  const [passOpen, setPassOpen] = useState(false);
  const [passInput, setPassInput] = useState("");

  const load = async () => {
    try {
      const r = await fetch(`${FB_BASE}/requests.json?orderBy=%22%24key%22&limitToLast=30&_=${Date.now()}`);
      if (!r.ok) return;
      const d = (await r.json()) as Record<string, TrackReq> | null;
      setItems(d && typeof d === "object" ? Object.entries(d).reverse() : []);
    } catch { /* noop */ }
  };

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 8000);
    return () => clearInterval(t);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = track.trim();
    if (!clean || sending) return;
    setSending(true);
    const d = new Date();
    const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    const payload: TrackReq = { track: clean, link: link.trim() || undefined, note: note.trim() || undefined, nick: getNick(), sid: getSid(), time, status: "pending" };
    try {
      await fetch(`${FB_BASE}/requests.json`, { method: "POST", body: JSON.stringify(payload) });
      await postChatMessage(`🎸 Заброс в эфир от ${payload.nick}: ${clean}`).catch(() => {});
      setTrack(""); setLink(""); setNote(""); setFormOpen(false);
      await load();
    } finally { setSending(false); }
  };

  const login = (e: FormEvent) => {
    e.preventDefault();
    if (passInput.trim() === DJ_PASS) { setIsDj(true); localStorage.setItem("b36_dj_auth", "1"); setPassOpen(false); setPassInput(""); }
  };

  const setStatus = async (id: string, status: ReqStatus) => {
    let verdict = "";
    if (status === "rejected") {
      const r = window.prompt("Причина отсева:", "Не формат Бункера");
      if (r === null) return;
      verdict = r.trim();
    }
    await fetch(`${FB_BASE}/requests/${id}.json`, { method: "PATCH", body: JSON.stringify({ status, verdict }) });
    await load();
  };

  const del = async (id: string) => {
    if (!window.confirm("Удалить заявку?")) return;
    await fetch(`${FB_BASE}/requests/${id}.json`, { method: "DELETE" });
    await load();
  };

  return (
    <section className="panel" style={sBox}>
      <header className="panel-head" style={sRow}>
        <span><b className="panel-title">ЗАБРОС В ЭФИР</b> · АНДЕГРАУНД</span>
        <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            type="button"
            style={sBtn}
            onClick={() => { setTableOpen((v) => !v); setFormOpen(false); }}
          >
            {tableOpen ? "СКРЫТЬ СТОЛ" : "🎵 ЗАКАЗАТЬ В ЭФИР"}
          </button>
          <button
            type="button"
            style={sBtnAlt}
            onClick={() => { setFormOpen((v) => !v); setTableOpen(false); }}
          >
            {formOpen ? "ЗАКРЫТЬ" : "+ СВОЙ ТРЕК"}
          </button>
          {isDj ? (
            <button type="button" style={{ ...sMini, background: "#233318", color: "#c9f45a", border: "1px solid #c9f45a" }} onClick={() => { setIsDj(false); localStorage.removeItem("b36_dj_auth"); }}>DJ ON</button>
          ) : (
            <button type="button" style={{ ...sMini, background: "#1b1b22", color: "#aaa", border: "1px solid #333" }} onClick={() => setPassOpen((v) => !v)}>🔒</button>
          )}
        </span>
      </header>

              {tableOpen && (
          <div style={{
            marginTop: 10,
            borderRadius: 8,
            overflow: "hidden",
            border: "1px solid rgba(255, 107, 0, 0.5)",
            background: "linear-gradient(rgba(10, 10, 10, 0.65), rgba(10, 10, 10, 0.78)), url(" + roomBg + ") center/cover no-repeat"
          }}>
            <iframe
              src={TABLE_URL}
              title="Стол заказов Бункер 36"
              style={{
                width: "100%",
                height: 450,
                border: "none",
                display: "block",
                filter: "invert(0.92) hue-rotate(180deg) contrast(1.08)",
                mixBlendMode: "lighten"
              }}
            />
          </div>
        )}


      {passOpen && !isDj && (
        <form onSubmit={login} style={{ ...sRow, marginTop: 8 }}>
          <input type="password" value={passInput} onChange={(e) => setPassInput(e.target.value)} placeholder="Код шефа..." style={sIn} />
          <button type="submit" style={sBtn}>ВХОД</button>
        </form>
      )}

      {formOpen && (
        <form onSubmit={submit} style={{ display: "grid", gap: 7, marginTop: 8 }}>
          <input required maxLength={90} value={track} onChange={(e) => setTrack(e.target.value)} placeholder="Группа — Название трека *" style={sIn} />
          <input maxLength={180} value={link} onChange={(e) => setLink(e.target.value)} placeholder="Ссылка (VK, Яндекс, Bandcamp, облако)" style={sIn} />
          <input maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Жанр, город или пара слов" style={sIn} />
          <button type="submit" disabled={sending} style={sBtn}>{sending ? "ОТПРАВКА..." : "ОТПРАВИТЬ В БУНКЕР"}</button>
        </form>
      )}

      <ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0", display: "grid", gap: 8, maxHeight: 250, overflowY: "auto" }}>
        {items.length === 0 && <li style={{ fontSize: 12, opacity: 0.65, textAlign: "center" }}>Пока тихо. Забрось первый трек в эфир!</li>}
        {items.map(([id, m]) => {
          const st = m.status === "approved" ? ["В РОТАЦИИ", "#c9f45a"] : m.status === "rejected" ? ["ОТСЕЯНО", "#ff6b6b"] : ["НА ПРОСЛУШКЕ", "#ffae42"];
          return (
            <li key={id} style={{ padding: 8, background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 8, display: "grid", gap: 4 }}>
              <p style={{ ...sRow, margin: 0 }}><strong style={{ fontSize: 13, color: "#fff" }}>{m.track}</strong><span style={{ fontSize: 10, fontWeight: 700, color: st[1], whiteSpace: "nowrap" }}>{st[0]}</span></p>
              <small style={{ fontSize: 11, opacity: 0.7 }}>От: {m.nick} • {m.time}{m.note ? ` • ${m.note}` : ""}</small>
              {m.link && <a href={m.link.startsWith("http") ? m.link : `https://${m.link}`} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: "#ff8a3d" }}>Открыть трек ↗</a>}
              {m.status === "rejected" && m.verdict && <small style={{ fontSize: 11, color: "#ff8585" }}>Вердикт: {m.verdict}</small>}
              {isDj && (
                <p style={{ display: "flex", gap: 6, margin: "4px 0 0" }}>
                  <button type="button" onClick={() => void setStatus(id, "approved")} style={{ ...sMini, background: "#233318", color: "#c9f45a", border: "1px solid #c9f45a" }}>✓ В ротацию</button>
                  <button type="button" onClick={() => void setStatus(id, "rejected")} style={{ ...sMini, background: "#381818", color: "#ff7b7b", border: "1px solid #ff7b7b" }}>✕ Отсеять</button>
                  <button type="button" onClick={() => void del(id)} style={{ ...sMini, background: "#222", color: "#bbb", border: "1px solid #444", marginLeft: "auto" }}>Удалить</button>
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
