import { useEffect, useState, useMemo } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

interface Block {
  id: string;
  title: string;
  type: string;
  priority: string;
  status: "pending" | "completed";
  duration: number;
  date: string; // ISO format: "2026-03-01"
}

// Color palette per block type
const TYPE_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  exam_prep:        { bg: "#EFF6FF", border: "#3B82F6", text: "#1E40AF" },
  document_prep:    { bg: "#F0FDF4", border: "#22C55E", text: "#166534" },
  application_work: { bg: "#FFFBEB", border: "#F59E0B", text: "#92400E" },
  buffer:           { bg: "#FDF2F8", border: "#EC4899", text: "#9D174D" },
};

const DEFAULT_COLOR = { bg: "#F5F3FF", border: "#8B5CF6", text: "#5B21B6" };

// Skill-specific icons (emoji shorthand)
const SKILL_ICONS: Record<string, string> = {
  listening: "🎧",
  reading: "📖",
  speaking: "🗣️",
  writing: "✍️",
};

export default function SchedulePage() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSchedule = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await fetch("http://localhost:5000/schedule/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setBlocks(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  // ───────────────────────────────────
  // SMART NON-OVERLAPPING SCHEDULER
  // ───────────────────────────────────
  const events = useMemo(() => {
    if (!blocks.length) return [];

    // Group blocks by actual calendar date (ISO string)
    const grouped: Record<string, Block[]> = {};
    blocks.forEach((b) => {
      // Handle both ISO ("2026-03-01") and legacy HTTP date formats
      const parsed = new Date(b.date);
      const key = parsed.toISOString().split("T")[0]; // "2026-03-01"
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(b);
    });

    const finalEvents: any[] = [];
    const START_HOUR = 9;   // 9 AM
    const END_HOUR = 19;    // 7 PM hard limit
    const GAP_MINUTES = 10; // gap between blocks
    const MIN_DURATION_MIN = 70; // minimum visual duration (ensures buttons fit)

    for (const isoDate in grouped) {
      const list = grouped[isoDate];

      // Sort by: priority weight desc, then duration desc
      const priorityWeight: Record<string, number> = {
        red: 3, orange: 2, yellow: 1, green: 0,
      };
      list.sort((a, b) => {
        const pw = (priorityWeight[b.priority] ?? 0) - (priorityWeight[a.priority] ?? 0);
        if (pw !== 0) return pw;
        return b.duration - a.duration;
      });

      let cursorMinutes = START_HOUR * 60; // track position in minutes from midnight
      const endLimit = END_HOUR * 60;

      list.forEach((block) => {
        const durationMin = Math.max(block.duration, MIN_DURATION_MIN);

        // If adding this block would exceed the day, shrink it to fit
        const available = endLimit - cursorMinutes;
        if (available <= 0) return; // skip if no room left
        const actualDuration = Math.min(durationMin, available);

        const start = new Date(isoDate);
        start.setHours(0, cursorMinutes, 0, 0);

        const end = new Date(isoDate);
        end.setHours(0, cursorMinutes + actualDuration, 0, 0);

        cursorMinutes += actualDuration + GAP_MINUTES;

        const colors = TYPE_COLORS[block.type] ?? DEFAULT_COLOR;
        const skillKey = block.title.split(" ")[0].toLowerCase();
        const icon = SKILL_ICONS[skillKey] ?? "";

        finalEvents.push({
          id: block.id,
          title: block.title,
          start,
          end,
          backgroundColor: colors.bg,
          borderColor: colors.border,
          textColor: colors.text,
          extendedProps: {
            status: block.status,
            blockType: block.type,
            priority: block.priority,
            durationMin: block.duration, // original backend duration for display
            icon,
          },
        });
      });
    }

    return finalEvents;
  }, [blocks]);

  // ───────────────────────────────────
  // Update Task Status
  // ───────────────────────────────────
  const updateStatus = async (blockId: string, status: "completed" | "missed") => {
    const token = localStorage.getItem("accessToken");
    await fetch("http://localhost:5000/schedule/update-status", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ block_id: blockId, status }),
    });

    if (status === "missed") {
      fetchSchedule();
    } else {
      setBlocks((prev) =>
        prev.map((b) => (b.id === blockId ? { ...b, status: "completed" } : b))
      );
    }
  };

  // ───────────────────────────────────
  // Event Renderer (JSX)
  // ───────────────────────────────────
  const renderEvent = (info: any) => {
    const { status, blockType, durationMin, icon } = info.event.extendedProps;
    const isCompleted = status === "completed";
    const colors = TYPE_COLORS[blockType] ?? DEFAULT_COLOR;
    const displayDuration = durationMin >= 60 ? `${(durationMin / 60).toFixed(1)}h` : `${durationMin}min`;

    return (
      <div
        style={{
          padding: "4px 6px",
          fontSize: "12px",
          lineHeight: 1.3,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: isCompleted ? 0.6 : 1,
          borderLeft: `3px solid ${colors.border}`,
          overflow: "hidden",
        }}
      >
        <div>
          <div style={{ fontWeight: 600, marginBottom: 2 }}>
            {icon && <span style={{ marginRight: 4 }}>{icon}</span>}
            {info.event.title}
            {isCompleted && <span style={{ marginLeft: 4, fontSize: 10 }}>✓</span>}
          </div>
          <div style={{ fontSize: "10px", opacity: 0.7 }}>
            {displayDuration} • {blockType.replace("_", " ")}
          </div>
        </div>
        {!isCompleted && (
          <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                updateStatus(info.event.id, "completed");
              }}
              style={{
                background: "#22C55E",
                color: "#fff",
                border: "none",
                borderRadius: 4,
                padding: "2px 6px",
                fontSize: 10,
                cursor: "pointer",
              }}
            >
              Done
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                updateStatus(info.event.id, "missed");
              }}
              style={{
                background: "#EF4444",
                color: "#fff",
                border: "none",
                borderRadius: 4,
                padding: "2px 6px",
                fontSize: 10,
                cursor: "pointer",
              }}
            >
              Missed
            </button>
          </div>
        )}
      </div>
    );
  };

  // ───────────────────────────────────
  // Day header with task count
  // ───────────────────────────────────
  const dayHeaderContent = (arg: any) => {
    const isoDate = arg.date.toISOString().split("T")[0];
    const dayBlocks = blocks.filter((b) => {
      const d = new Date(b.date).toISOString().split("T")[0];
      return d === isoDate;
    });
    const pending = dayBlocks.filter((b) => b.status === "pending").length;

    return (
      <div style={{ textAlign: "center" }}>
        <div>{arg.text}</div>
        {pending > 0 && (
          <div
            style={{
              fontSize: 10,
              color: "#6B7280",
              fontWeight: 400,
            }}
          >
            {pending} task{pending > 1 ? "s" : ""}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-semibold mb-4">Weekly Schedule</h1>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <style>{`
            .fc-timegrid-event { min-height: 70px !important; overflow: visible !important; }
            .fc-timegrid-event .fc-event-main { overflow: visible !important; }
          `}</style>
          <FullCalendar
            plugins={[timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            slotMinTime="08:00:00"
            slotMaxTime="20:00:00"
            slotDuration="00:30:00"
            height="auto"
            events={events}
            eventContent={renderEvent}
            dayHeaderContent={dayHeaderContent}
            nowIndicator={true}
            allDaySlot={false}
            eventOverlap={false}
            slotEventOverlap={false}
            expandRows={true}
          />
        </>
      )}
    </div>
  );
}