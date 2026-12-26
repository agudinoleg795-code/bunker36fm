import { useRadio } from "../store";
import { cn } from "../utils/cn";
import roomBg from "../../room.jpg";

const TABLE_URL = "https://myradio24.com";

export function RequestsBox() {
  const { tab, status, track } = useRadio();

  return (
    <section className={cn("view", tab === "order" && "active")}>
      <div className="view-head">
        <div>
          <div className="eyebrow">AUTO-DJ · ПРИЁМ ЗАЯВОК</div>
          <h1 className="view-title">СТОЛ ЗАКАЗОВ</h1>
        </div>
        <span className="live-chip">
          <span className="live-dot" />
          24/7
        </span>
      </div>

      <div
        className="panel"
        style={{
          marginBottom: "10px",
          border: "1px solid rgba(255, 107, 0, 0.45)",
          background: `linear-gradient(180deg, rgba(14,14,17,0.88) 0%, rgba(14,14,17,0.96) 100%), url(${roomBg}) center/cover no-repeat`,
        }}
      >
        <div className="panel-head" style={{ marginBottom: "6px" }}>
          <span className="panel-title">СЕЙЧАС В ЭФИРЕ</span>
          <span className="panel-note">{status?.djname?.toUpperCase() || "AUTO-DJ"}</span>
        </div>
        <div style={{ fontSize: "13px", fontWeight: 700, color: "#f4f4f5" }}>
          {track.artist} — {track.title}
        </div>
      </div>

      <div
        style={{
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid rgba(255, 107, 0, 0.55)",
          background: "#121215",
          boxShadow: "0 10px 28px rgba(0, 0, 0, 0.65)",
        }}
      >
        <div
          style={{
            padding: "8px 12px",
            background: "linear-gradient(90deg, rgba(255,107,0,0.22), rgba(20,20,24,0.95))",
            borderBottom: "1px solid rgba(255, 107, 0, 0.35)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.8px",
            color: "#ff8c3a",
            position: "relative",
            zIndex: 2,
          }}
        >
          <span>ВЫБЕРИ ТРЕК И НАЖМИ «ЗАКАЗАТЬ»</span>
          <span>БУНКЕР 36</span>
        </div>
        <div style={{ overflow: "hidden", height: "500px", background: "#f4f4f5" }}>
          <iframe
            src={TABLE_URL}
            title="Стол заказов Бункер 36"
            style={{
              width: "100%",
              height: "575px",
              marginTop: "-75px",
              border: "none",
              display: "block",
            }}
          />
        </div>
      </div>

      <div className="footer-note">ЗАКАЗЫ ПОПАДАЮТ В ОЧЕРЕДЬ AUTO-DJ АВТОМАТИЧЕСКИ</div>
    </section>
  );
}
