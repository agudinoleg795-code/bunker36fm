import { useRadio } from "../store";
import { cn } from "../utils/cn";
import roomBg from "../../room.jpg";

const TABLE_URL = ["https://myradio24.com", "ru", "table", "bunker36fm"].join("/");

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
        style={{
          flexShrink: 0,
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
          }}
        >
          <span>ВЫБЕРИ ТРЕК И НАЖМИ «ЗАКАЗАТЬ»</span>
          <span>БУНКЕР 36</span>
        </div>
        <iframe
          src={TABLE_URL}
          title="Стол заказов Бункер 36"
          style={{
            width: "100%",
            height: "540px",
            border: "none",
            display: "block",
            background: "#ffffff",
          }}
        />
      </div>

      <div className="footer-note">ЗАКАЗЫ ПОПАДАЮТ В ОЧЕРЕДЬ AUTO-DJ АВТОМАТИЧЕСКИ</div>
    </section>
  );
}
