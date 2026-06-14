import { useState, useEffect } from "react";

const DEFAULT_HABITS = [
  { name: "6k Steps", color: "#ED7F1F" },
  { name: "Read", color: "#0C9731" },
  { name: "Drink 2 Bottles of Water", color: "#058F9E" },
  { name: "Sleep 8 hrs", color: "#C48DFB" },
  { name: "10 Pushups", color: "#972A0C" },
];

function getDaysInYear() {
  const now = new Date();
  const year = now.getFullYear();
  const days = [];
  const date = new Date(year, 0, 1);
  while (date.getFullYear() === year) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
}

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function getMonthLabels(days) {
  const labels = [];
  let lastMonth = -1;
  days.forEach((d, i) => {
    const col = Math.floor(i / 7);
    if (d.getMonth() !== lastMonth) {
      labels.push({ col, label: d.toLocaleString("default", { month: "short" }) });
      lastMonth = d.getMonth();
    }
  });
  return labels;
}

export default function App() {
  const [habits, setHabits] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("habit-list") || "null") || DEFAULT_HABITS;
    } catch {
      return DEFAULT_HABITS;
    }
  });

  const [selectedHabit, setSelectedHabit] = useState(0);
  const [data, setData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("habit-data") || "{}");
    } catch {
      return {};
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState("#ffffff");
  const [hoveredDay, setHoveredDay] = useState(null);
  const [todayChecked, setTodayChecked] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);

  const days = getDaysInYear();
  const today = dateKey(new Date());
  const currentHabit = habits[selectedHabit] || habits[0];
  const monthLabels = getMonthLabels(days);

  useEffect(() => {
    localStorage.setItem("habit-list", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("habit-data", JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    const key = `${today}-${selectedHabit}`;
    setTodayChecked(!!data[key]);
  }, [selectedHabit, data, today]);

  function toggleDay(date, habitIdx) {
    const key = `${dateKey(date)}-${habitIdx}`;
    setData((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleToday() {
    toggleDay(new Date(), selectedHabit);
  }

  function addHabit() {
    if (!newName.trim()) return;
    const updated = [...habits, { name: newName.trim(), color: newColor }];
    setHabits(updated);
    setSelectedHabit(updated.length - 1);
    setNewName("");
    setNewColor("#ffffff");
    setShowForm(false);
  }

  function removeHabit(idx) {
    if (habits.length === 1) return;
    const updated = habits.filter((_, i) => i !== idx);
    setHabits(updated);
    setSelectedHabit(Math.min(selectedHabit, updated.length - 1));
  }

  function getStreak() {
    let streak = 0;
    const d = new Date();
    while (true) {
      const key = `${dateKey(d)}-${selectedHabit}`;
      if (data[key]) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
    return streak;
  }

  function getTotal() {
    return days.filter((d) => data[`${dateKey(d)}-${selectedHabit}`]).length;
  }

  const firstDayOfYear = days[0].getDay();
  const cells = [];
  for (let i = 0; i < firstDayOfYear; i++) cells.push(null);
  days.forEach((d) => cells.push(d));
  const numCols = Math.ceil(cells.length / 7);
  const streak = getStreak();
  const total = getTotal();
  const color = currentHabit?.color || "#fff";

  return (
    <div style={styles.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0d0d1a; }
        ::-webkit-scrollbar { height: 4px; background: #1a1a2e; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        .habit-btn { transition: all 0.2s; }
        .habit-btn:hover { transform: translateY(-2px); }
        .cell { transition: transform 0.1s, filter 0.1s; cursor: pointer; }
        .cell:hover { transform: scale(1.4); filter: brightness(1.3); }
        .check-btn { transition: all 0.2s; border: none; cursor: pointer; }
        .check-btn:hover { transform: scale(1.05); }
        .check-btn:active { transform: scale(0.97); }
        input[type="text"] { outline: none; }
        input[type="color"] { cursor: pointer; }
      `}</style>

      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Habit Heatmap</h1>
          <p style={styles.subtitle}>{new Date().toLocaleDateString("default", { weekday: "long", month: "long", day: "numeric" })}</p>
        </div>

        <div style={styles.habitRow}>
          {habits.map((h, i) => (
            <div key={i} style={{ position: "relative" }}>
              <button
                className="habit-btn"
                onClick={() => { setSelectedHabit(i); setDeleteMode(false); }}
                style={{
                  ...styles.habitBtn,
                  background: selectedHabit === i ? h.color : "#1a1a2e",
                  color: selectedHabit === i ? "#fff" : "#666",
                  border: `1px solid ${selectedHabit === i ? h.color : "#2a2a3e"}`,
                  fontWeight: selectedHabit === i ? "600" : "400",
                  paddingRight: deleteMode ? "28px" : "16px",
                }}
              >
                {h.name}
              </button>
              {deleteMode && (
                <button
                  onClick={() => removeHabit(i)}
                  style={styles.deleteX}
                  title="Remove habit"
                >
                  ×
                </button>
              )}
            </div>
          ))}

          <button
            className="habit-btn"
            onClick={() => { setShowForm(!showForm); setDeleteMode(false); }}
            style={styles.addBtn}
          >
            + Add
          </button>

          <button
            className="habit-btn"
            onClick={() => setDeleteMode(!deleteMode)}
            style={{
              ...styles.addBtn,
              background: deleteMode ? "#e94560" : "transparent",
              color: deleteMode ? "#fff" : "#555",
              border: `1px solid ${deleteMode ? "#e94560" : "#2a2a3e"}`,
            }}
          >
            {deleteMode ? "Done" : "Edit"}
          </button>
        </div>

        {showForm && (
          <div style={styles.form}>
            <p style={styles.formTitle}>New Habit</p>
            <div style={styles.formRow}>
              <input
                type="text"
                placeholder="e.g. Stretch 10 mins"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addHabit()}
                style={styles.input}
                autoFocus
              />
              <input
                type="color"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                style={styles.colorPicker}
                title="Pick a color"
              />
              <button onClick={addHabit} style={{ ...styles.formBtn, background: newColor }}>
                Add
              </button>
              <button onClick={() => setShowForm(false)} style={styles.cancelBtn}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <div style={styles.statsRow}>
          <div style={styles.stat}>
            <span style={{ ...styles.statNum, color }}>{streak}</span>
            <span style={styles.statLabel}>day streak 🔥</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.stat}>
            <span style={{ ...styles.statNum, color }}>{total}</span>
            <span style={styles.statLabel}>days this year</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.stat}>
            <span style={{ ...styles.statNum, color }}>
              {Math.round((total / days.filter(d => d <= new Date()).length) * 100) || 0}%
            </span>
            <span style={styles.statLabel}>completion</span>
          </div>
        </div>

        <div style={styles.heatmapWrapper}>
          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", marginBottom: 6, marginLeft: 24 }}>
              {monthLabels.map(({ col, label }) => (
                <div
                  key={label}
                  style={{
                    position: "absolute",
                    left: 24 + col * 14,
                    fontSize: 10,
                    color: "#555",
                    fontFamily: "DM Mono, monospace",
                    letterSpacing: 0.5,
                  }}
                >
                  {label}
                </div>
              ))}
            </div>

            <div style={{ display: "flex", marginTop: 18 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, marginRight: 4 }}>
                {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                  <div key={i} style={{ width: 10, height: 10, fontSize: 8, color: "#444", fontFamily: "DM Mono, monospace", lineHeight: "10px", textAlign: "center" }}>
                    {i % 2 === 1 ? d : ""}
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 2, overflowX: "auto" }}>
                {Array.from({ length: numCols }).map((_, col) => (
                  <div key={col} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {Array.from({ length: 7 }).map((_, row) => {
                      const cell = cells[col * 7 + row];
                      if (!cell) return <div key={row} style={{ width: 10, height: 10 }} />;
                      const key = `${dateKey(cell)}-${selectedHabit}`;
                      const done = !!data[key];
                      const isToday = dateKey(cell) === today;
                      const isFuture = cell > new Date();
                      return (
                        <div
                          key={row}
                          className="cell"
                          title={`${cell.toLocaleDateString()} ${done ? "✓" : ""}`}
                          onClick={() => !isFuture && toggleDay(cell, selectedHabit)}
                          onMouseEnter={() => setHoveredDay(cell)}
                          onMouseLeave={() => setHoveredDay(null)}
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 2,
                            background: done ? color : isFuture ? "#111" : "#1a1a2e",
                            border: isToday ? `1px solid ${color}` : "1px solid transparent",
                            opacity: isFuture ? 0.3 : 1,
                            cursor: isFuture ? "default" : "pointer",
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {hoveredDay && (
            <div style={styles.tooltip}>
              {hoveredDay.toLocaleDateString("default", { month: "short", day: "numeric" })}
              {" — "}
              {data[`${dateKey(hoveredDay)}-${selectedHabit}`] ? "✓ Done" : "✗ Missed"}
            </div>
          )}
        </div>

        <div style={styles.checkin}>
          <p style={styles.checkinLabel}>
            Did you <strong style={{ color }}>{currentHabit?.name}</strong> today?
          </p>
          <button
            className="check-btn"
            onClick={toggleToday}
            style={{
              ...styles.checkBtn,
              background: todayChecked ? color : "transparent",
              color: todayChecked ? "#fff" : color,
              border: `2px solid ${color}`,
            }}
          >
            {todayChecked ? "✓ Done!" : "Mark Complete"}
          </button>
        </div>

        <p style={styles.hint}>Click any past day on the heatmap to toggle it • Press Edit to remove habits</p>
      </div>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#0d0d1a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px 16px",
    fontFamily: "DM Mono, monospace",
  },
  container: {
    width: "100%",
    maxWidth: 700,
    display: "flex",
    flexDirection: "column",
    gap: 28,
  },
  header: { textAlign: "center" },
  title: {
    fontFamily: "DM Serif Display, serif",
    fontSize: 42,
    color: "#fff",
    letterSpacing: "-1px",
  },
  subtitle: {
    color: "#444",
    fontSize: 13,
    marginTop: 4,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  habitRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  habitBtn: {
    padding: "8px 16px",
    borderRadius: 20,
    fontSize: 12,
    letterSpacing: 0.5,
    cursor: "pointer",
    fontFamily: "DM Mono, monospace",
  },
  addBtn: {
    padding: "8px 16px",
    borderRadius: 20,
    fontSize: 12,
    letterSpacing: 0.5,
    cursor: "pointer",
    fontFamily: "DM Mono, monospace",
    background: "transparent",
    color: "#555",
    border: "1px dashed #2a2a3e",
    transition: "all 0.2s",
  },
  deleteX: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 18,
    height: 18,
    borderRadius: "50%",
    background: "#e94560",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    lineHeight: "18px",
    textAlign: "center",
    padding: 0,
  },
  form: {
    background: "#1a1a2e",
    borderRadius: 16,
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  formTitle: {
    color: "#888",
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  formRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    flexWrap: "wrap",
  },
  input: {
    flex: 1,
    minWidth: 180,
    background: "#0d0d1a",
    border: "1px solid #2a2a3e",
    borderRadius: 10,
    padding: "10px 14px",
    color: "#fff",
    fontSize: 13,
    fontFamily: "DM Mono, monospace",
  },
  colorPicker: {
    width: 40,
    height: 40,
    border: "none",
    borderRadius: 10,
    background: "none",
    padding: 0,
  },
  formBtn: {
    padding: "10px 20px",
    borderRadius: 10,
    border: "none",
    color: "#fff",
    fontSize: 13,
    fontFamily: "DM Mono, monospace",
    cursor: "pointer",
    fontWeight: 600,
  },
  cancelBtn: {
    padding: "10px 20px",
    borderRadius: 10,
    border: "1px solid #2a2a3e",
    background: "transparent",
    color: "#555",
    fontSize: 13,
    fontFamily: "DM Mono, monospace",
    cursor: "pointer",
  },
  statsRow: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    background: "#1a1a2e",
    borderRadius: 16,
    padding: "20px 16px",
    flexWrap: "nowrap",
    width: "100%",
  },
  stat: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
  },
  statNum: {
    fontFamily: "DM Serif Display, serif",
    fontSize: 28,
    lineHeight: 1,
  },
  statLabel: {
    fontSize: 11,
    color: "#555",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 40,
    background: "#2a2a3e",
  },
  heatmapWrapper: {
    background: "#1a1a2e",
    borderRadius: 16,
    padding: "20px 24px",
    overflowX: "auto",
  },
  tooltip: {
    marginTop: 12,
    fontSize: 11,
    color: "#888",
    textAlign: "center",
    letterSpacing: 0.5,
  },
  checkin: {
    background: "#1a1a2e",
    borderRadius: 16,
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 16,
  },
  checkinLabel: {
    color: "#aaa",
    fontSize: 15,
  },
  checkBtn: {
    padding: "12px 32px",
    borderRadius: 30,
    fontSize: 14,
    fontFamily: "DM Mono, monospace",
    letterSpacing: 1,
    fontWeight: 500,
    cursor: "pointer",
  },
  hint: {
    textAlign: "center",
    fontSize: 11,
    color: "#333",
    letterSpacing: 0.5,
  },
};
