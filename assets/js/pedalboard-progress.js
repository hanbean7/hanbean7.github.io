/*
 * PEDALBOARD METRO — EDIT THIS SECTION TO UPDATE YOUR SITE.
 * Status values: "done", "active", "planned".
 * Mark only verified completed milestones as "done".
 * The counters, stations and development log will update automatically.
 */
const pedalboardData = {
  updatedAt: "2026-12-04",
  focusTitle: "Preamp / EQ",
  focusDetail: "V1 functional test complete",
  pedals: [
    {
      id: "tuner", name: "Tuner / Mute", color: "#457C9B",
      milestones: [
        { title: "Define functional requirements", status: "planned" },
        { title: "Research tuning and mute circuits", status: "planned" },
        { title: "Prototype and test core functions", status: "planned" },
        { title: "Design schematic and custom PCB", status: "planned" },
        { title: "Assemble and solder PCB", status: "planned" },
        { title: "Build enclosure and footswitch wiring", status: "planned" },
        { title: "Validate and document finished pedal", status: "planned" }
      ]
    },
    {
      id: "compressor", name: "Compressor", color: "#B07A55",
      milestones: [
        { title: "Define compression targets and controls", status: "planned" },
        { title: "Research compressor topologies", status: "planned" },
        { title: "Prototype and characterize compression", status: "planned" },
        { title: "Design schematic and custom PCB", status: "planned" },
        { title: "Assemble and solder PCB", status: "planned" },
        { title: "Build enclosure and footswitch wiring", status: "planned" },
        { title: "Validate and document finished pedal", status: "planned" }
      ]
    },
    {
      id: "drive", name: "Drive / Fuzz", color: "#B46B78",
      milestones: [
        { title: "Define clean-to-heavy sound targets", status: "planned" },
        { title: "Research clipping and clean-blend options", status: "planned" },
        { title: "Prototype and compare drive sounds", status: "planned" },
        { title: "Design schematic and custom PCB", status: "planned" },
        { title: "Assemble and solder PCB", status: "planned" },
        { title: "Build enclosure and footswitch wiring", status: "planned" },
        { title: "Validate and document finished pedal", status: "planned" }
      ]
    },
    {
      id: "synth", name: "Synth / Octave", color: "#7C79B2",
      milestones: [
        { title: "Define octave and synth features", status: "planned" },
        { title: "Research tracking and synthesis methods", status: "planned" },
        { title: "Prototype and test sound generation", status: "planned" },
        { title: "Design schematic and custom PCB", status: "planned" },
        { title: "Assemble and solder PCB", status: "planned" },
        { title: "Build enclosure and footswitch wiring", status: "planned" },
        { title: "Validate and document finished pedal", status: "planned" }
      ]
    },
    {
      id: "preamp", name: "Preamp / EQ", color: "#3C9A80",
      milestones: [
        { title: "Define V1 signal path and controls", status: "done" },
        { title: "Assemble TL072 V1 breadboard prototype", status: "done" },
        { title: "Perform initial functional test of V1", status: "done" },
        { title: "Refine circuit and design custom PCB", status: "active" },
        { title: "Assemble and solder PCB", status: "planned" },
        { title: "Build enclosure and footswitch wiring", status: "planned" },
        { title: "Validate and document finished pedal", status: "planned" }
      ]
    }
  ],
  log: [
    {
      date: "2026-12-04", title: "Preamp V1 passes first test",
      description: "TL072 breadboard circuit confirmed functional. Captured the first prototype photo."
    },
    {
      date: "2026-12-04", title: "Five-pedal roadmap established",
      description: "Tuner, compressor, drive, synth and preamp planned as modular custom-PCB builds."
    }
  ]
};

/* ==============================================
 * RENDERER — NO EDITS NEEDED BELOW THIS LINE
 * ============================================== */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const lines = $("metro-lines");
  if (!lines) return;
  const all = pedalboardData.pedals.flatMap(p => p.milestones);
  const done = all.filter(m => m.status === "done").length;
  const total = all.length;
  $("metro-total").textContent = `${done} / ${total}`;
  $("metro-focus-title").textContent = pedalboardData.focusTitle;
  $("metro-focus-detail").textContent = pedalboardData.focusDetail;
  const d = new Date(pedalboardData.updatedAt + "T12:00:00");
  $("metro-updated").textContent = Number.isNaN(d.valueOf())
    ? pedalboardData.updatedAt
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const progress = $("metro-progress");
  progress.setAttribute("aria-valuemax", String(total));
  progress.setAttribute("aria-valuenow", String(done));
  progress.querySelector("span").style.width = (total ? done / total * 100 : 0) + "%";

  function el(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  }
  const statusText = { done: "Completed", active: "In progress", planned: "Planned" };
  const stationDetail = $("metro-station-detail");
  pedalboardData.pedals.forEach((pedal, lineIndex) => {
    const line = el("div", "metro-line");
    line.style.setProperty("--metro-line", pedal.color);
    const label = el("div", "metro-line-label");
    label.append(el("span", "metro-line-number", String(lineIndex + 1)), el("span", "", pedal.name));
    const route = el("div", "metro-route");
    const completeCount = pedal.milestones.filter(m => m.status === "done").length;
    const hasActive = pedal.milestones.some(m => m.status === "active");
    pedal.milestones.forEach((milestone, i) => {
      const state = ["done", "active", "planned"].includes(milestone.status) ? milestone.status : "planned";
      const stop = el("button", `metro-stop metro-stop-${state}`);
      stop.type = "button";
      stop.title = `${pedal.name}: ${milestone.title} (${statusText[state]})`;
      stop.setAttribute("aria-label", stop.title);
      stop.addEventListener("click", () => {
        stationDetail.replaceChildren();
        const b = el("strong", "", `${pedal.name} — `);
        stationDetail.append(b, document.createTextNode(`${milestone.title} · ${statusText[state]}`));
        lines.querySelectorAll(".metro-stop-selected").forEach(s => s.classList.remove("metro-stop-selected"));
        stop.classList.add("metro-stop-selected");
      });
      route.append(stop);
    });
    line.append(label, route);
    lines.append(line);
  });
  const log = $("metro-log");
  pedalboardData.log.forEach(item => {
    const card = el("article", "metro-log-card");
    const t = el("time", "", item.date);
    t.dateTime = item.date;
    card.append(t, el("h3", "", item.title), el("p", "", item.description));
    log.append(card);
  });
})();
