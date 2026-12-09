import { useState, type CSSProperties } from "react";
import roomBg from "../../room.jpg";

const TABLE_URL = "https://myradio24.com/ru/table/bunker36fm";

const sBox: CSSProperties = {
  marginTop: 12,
  border: "1px solid rgba(255,107,0,.35)",
};

const sRow: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
  flexWrap: "wrap",
};

const sBtn: CSSProperties = {
  background: "#ff6b00",
  color: "#09090b",
  border: "none",
  borderRadius: 6,
  padding: "6px 12px",
  fontWeight: 700,
  fontSize: 11,
  cursor: "pointer",
};

export function RequestsBox() {
  const [tableOpen, setTableOpen] = useState(false);

  return (
    <section className="panel" style={sBox}>
      <header className="panel-head" style={sRow}>
        <span>
          <b className="panel-title">СТОЛ ЗАКАЗОВ</b> · AUTO-DJ
        </span>
        <button
          type="button"
          style={sBtn}
          onClick={() => setTableOpen((v) => !v)}
        >
          {tableOpen ? "СКРЫТЬ СТОЛ" : "🎵 ЗАКАЗАТЬ В ЭФИР"}
        </button>
      </header>

      {tableOpen && (
        <div
          style={{
            marginTop: 10,
            borderRadius: 8,
            overflow: "hidden",
            border: "1px solid rgba(255, 107, 0, 0.5)",
            background: `linear-gradient(rgba(15, 15, 18, 0.35), rgba(15, 15, 18, 0.45)), url(${roomBg}) center/cover no-repeat`,
          }}
        >
          <iframe
            src={TABLE_URL}
            title="Стол заказов Бункер 36"
            style={{
              width: "100%",
              height: 450,
              border: "none",
              display: "block",
            }}
          />
        </div>
      )}
    </section>
  );
}
