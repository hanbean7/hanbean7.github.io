
/*
 * DIY Modular Bass Pedalboard — Progress Tracker
 *
 * Edit this file whenever you make progress.
 *
 * Milestone statuses:
 *   "done"    = Completed
 *   "active"  = Currently working on
 *   "planned" = Not started
 *
 * The website calculates progress automatically.
 */

const pedalboardData = {
  updatedAt: "2026-12-04",

  currentFocus:
    "TL072 clean preamp V1 — breadboard testing and refinement",

  pedals: [
    {
      id: "tuner",
      name: "Tuner / Mute",
      role: "Silent tuning and quick signal muting",
      description:
        "A practical utility pedal for smooth transitions between songs and quiet tuning.",

      milestones: [
        { title: "Define functional requirements", status: "planned" },
        { title: "Research tuning and mute circuit approaches", status: "planned" },
        { title: "Prototype and test core functions", status: "planned" },
        { title: "Design schematic and custom PCB", status: "planned" },
        { title: "Assemble and solder PCB", status: "planned" },
        { title: "Build enclosure and footswitch wiring", status: "planned" },
        { title: "Validate and document finished pedal", status: "planned" }
      ]
    },

    {
      id: "compressor",
      name: "Compressor",
      role: "Dynamic control and consistent bass response",
      description:
        "A transparent, versatile compressor inspired by studio-style bass dynamics control.",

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
      id: "drive",
      name: "Drive / Fuzz",
      role: "Selectable grit with low-end preservation",
      description:
        "A flexible distortion stage for subtle warmth through aggressive fuzz, with bass clarity in mind.",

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
      id: "synth",
      name: "Synth / Octave",
      role: "Electronic textures and octave effects",
      description:
        "An experimental effect focused on punchy synth-style tones for energetic music.",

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
      id: "preamp",
      name: "Preamp / EQ",
      role: "Foundational clean tone and tonal shaping",
      description:
        "Beginning with a TL072-based clean preamp V1 for a passive bass, with planned bass, brightness and volume controls.",

      milestones: [
        { title: "Define V1 signal path and controls", status: "done" },
        { title: "Assemble TL072 V1 breadboard prototype", status: "done" },
        { title: "Test, measure and refine V1 circuit", status: "active" },
        { title: "Design schematic and custom PCB", status: "planned" },
        { title: "Assemble and solder PCB", status: "planned" },
        { title: "Build enclosure and footswitch wiring", status: "planned" },
        { title: "Validate and document finished pedal", status: "planned" }
      ]
    }
  ],

  log: [
    {
      date: "2026-12-04",
      title: "Pedalboard roadmap established",
      description:
        "Defined five core pedal modules and a custom-PCB direction. TL072 preamp V1 remains in breadboard testing."
    }
  ]
};


/* =========================================
   PROGRESS TRACKER RENDERING
   No need to edit anything below this line.
   ========================================= */

(function () {
  "use strict";

  const root = document.getElementById("pedalboard-tracker");

  if (!root) return;

  const statusNames = {
    done: "Complete",
    active: "In progress",
    planned: "Planned"
  };

  const date = new Date(pedalboardData.updatedAt + "T12:00:00");

  const prettyDate = Number.isNaN(date.valueOf())
    ? pedalboardData.updatedAt
    : date.toLocaleDateString("en-CA", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });

  function element(tag, cls, text) {
    const node = document.createElement(tag);

    if (cls) {
      node.className = cls;
    }

    if (text !== undefined) {
      node.textContent = text;
    }

    return node;
  }

  function progressBar(done, total, label) {
    const bar = element("div", "pedal-progress-track");

    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", label);
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(total));
    bar.setAttribute("aria-valuenow", String(done));

    const fill = element("div", "pedal-progress-fill");

    fill.style.width =
      (total ? (done / total) * 100 : 0) + "%";

    bar.append(fill);

    return bar;
  }

  // Calculate overall progress

  const all = pedalboardData.pedals.flatMap(
    pedal => pedal.milestones
  );

  const complete = all.filter(
    milestone => milestone.status === "done"
  ).length;

  const active = all.filter(
    milestone => milestone.status === "active"
  ).length;

  const summary = document.getElementById(
    "pedalboard-summary"
  );

  summary.textContent =
    `${complete} of ${all.length} milestones complete`;

  document.getElementById(
    "pedalboard-updated"
  ).textContent = `Last updated: ${prettyDate}`;

  document.getElementById(
    "pedalboard-focus"
  ).textContent = pedalboardData.currentFocus;

  root.append(
    progressBar(
      complete,
      all.length,
      "Overall pedalboard progress"
    )
  );

  const meta = element(
    "p",
    "pedalboard-progress-caption",
    `${active} active milestone${active === 1 ? "" : "s"} · Based on completed milestones, not an estimated percentage of engineering work`
  );

  root.append(meta);

  // Render each pedal module

  const cards = document.getElementById(
    "pedalboard-pedals"
  );

  pedalboardData.pedals.forEach((pedal, index) => {
    const count = pedal.milestones.filter(
      milestone => milestone.status === "done"
    ).length;

    const inProgress = pedal.milestones.some(
      milestone => milestone.status === "active"
    );

    const status = count === pedal.milestones.length
      ? "Complete"
      : inProgress
        ? "Prototyping"
        : count
          ? "In development"
          : "Planned";

    const card = element("article", "pedal-module");

    card.id = `pedal-${pedal.id}`;

    const header = element("div", "pedal-module-head");
    const titleBox = element("div");

    titleBox.append(
      element(
        "p",
        "pedal-module-number",
        `MODULE ${String(index + 1).padStart(2, "0")}`
      )
    );

    titleBox.append(
      element("h3", "", pedal.name)
    );

    const badge = element(
      "span",
      "pedal-status " + (
        inProgress
          ? "is-active"
          : count === pedal.milestones.length
            ? "is-done"
            : ""
      ),
      status
    );

    header.append(titleBox, badge);

    card.append(header);

    card.append(
      element("p", "pedal-module-role", pedal.role)
    );

    card.append(
      element(
        "p",
        "pedal-module-description",
        pedal.description
      )
    );

    const stats = element("div", "pedal-module-stats");

    stats.append(
      element("span", "", "Milestone progress "),
      element(
        "strong",
        "",
        `${count}/${pedal.milestones.length}`
      )
    );

    card.append(stats);

    card.append(
      progressBar(
        count,
        pedal.milestones.length,
        `${pedal.name} progress`
      )
    );

    // Milestone checklist

    const list = element("ol", "pedal-milestones");

    pedal.milestones.forEach(milestone => {
      const state = ["done", "active", "planned"].includes(
        milestone.status
      )
        ? milestone.status
        : "planned";

      const li = element(
        "li",
        "milestone milestone-" + state
      );

      li.append(
        element(
          "span",
          "milestone-icon",
          state === "done"
            ? "✓"
            : state === "active"
              ? "◉"
              : "○"
        )
      );

      li.append(
        element(
          "span",
          "milestone-title",
          milestone.title
        )
      );

      li.append(
        element(
          "span",
          "milestone-status",
          statusNames[state]
        )
      );

      list.append(li);
    });

    card.append(list);
    cards.append(card);
  });

  // Development log

  const timeline = document.getElementById(
    "pedalboard-log"
  );

  pedalboardData.log.forEach(entry => {
    const item = element("li", "pedal-log-entry");

    item.append(
      element("time", "pedal-log-date", entry.date)
    );

    const content = element("div");

    content.append(
      element("h3", "", entry.title),
      element("p", "", entry.description)
    );

    item.append(content);
    timeline.append(item);
  });
})();
