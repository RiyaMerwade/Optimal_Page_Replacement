
(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  // ==========================================
  // OPTIMAL PAGE REPLACEMENT - WALKTHROUGH
  // Reference string: 1 2 3 4 2 1 5
  // Number of frames: 3
  // ==========================================

  const lessonReferences = ["1", "2", "3", "4", "2", "1", "5"];

  const lessonSteps = [
    {
      tag: "REFERENCE",
      title: "Read the first page: 1.",
      text: "Page 1 is requested. Since memory is empty, this page causes a page fault.",
      note: "A page fault occurs when the requested page is not present in any memory frame.",
      page: "1",
      frames: [],
      outcome: "Page Fault: Page 1 is loaded into the first empty frame.",
      kind: "fault"
    },
    {
      tag: "LOAD",
      title: "Load Page 2 into an empty frame.",
      text: "Page 2 is not in memory, but an empty frame is available. Load it without removing Page 1.",
      note: "Optimal only needs to replace a page when all frames are full.",
      page: "2",
      frames: ["1"],
      outcome: "Page Fault: Page 2 is loaded into the second empty frame.",
      kind: "fault"
    },
    {
      tag: "LOAD",
      title: "Load Page 3 into the last empty frame.",
      text: "Page 3 is also not in memory. The third frame is empty, so load Page 3.",
      note: "Memory is now full: Frames contain 1, 2 and 3.",
      page: "3",
      frames: ["1", "2"],
      outcome: "Page Fault: Page 3 is loaded. All three frames are now occupied.",
      kind: "fault"
    },
    {
      tag: "LOOK AHEAD",
      title: "Page 4 causes a fault. Look into the future.",
      text: "Memory contains 1, 2 and 3. In the remaining references (2, 1, 5), Page 1 is needed next, Page 2 after that, and Page 3 is never used again.",
      note: "Optimal replaces the page whose next use is farthest away. A page never used again is the best candidate.",
      page: "4",
      frames: ["1", "2", "3"],
      outcome: "Page Fault: Replace Page 3 because it will not be used again. Load Page 4.",
      kind: "look"
    },
    {
      tag: "PAGE HIT",
      title: "Page 2 is already in memory.",
      text: "The next reference is Page 2. It is already present in Frame 2, so there is no need to add it again or replace anything.",
      note: "A page hit means the requested page is already in memory. The frames remain unchanged.",
      page: "2",
      frames: ["1", "2", "4"],
      outcome: "Page Hit: Page 2 already exists in memory. No replacement is needed.",
      kind: "hit"
    },
    {
      tag: "PAGE HIT",
      title: "Page 1 is already in memory.",
      text: "The next reference is Page 1. It is already present in Frame 1, so memory remains exactly the same.",
      note: "A page hit does not cause a page fault and does not change the frame contents.",
      page: "1",
      frames: ["1", "2", "4"],
      outcome: "Page Hit: Page 1 already exists in memory. No replacement is needed.",
      kind: "hit"
    },
    {
      tag: "REPLACE",
      title: "Page 5 is missing. Choose a page to replace.",
      text: "Page 5 is not in memory. The remaining reference string is empty, so Pages 1, 2 and 4 will never be used again. Any of them can be replaced. This walkthrough replaces Page 4.",
      note: "When multiple pages are never used again, any one of them is a valid Optimal choice. The simulator uses a consistent tie-breaking rule.",
      page: "5",
      frames: ["1", "2", "5"],
      outcome: "Page Fault: Page 4 is replaced with Page 5. This is the final reference.",
      kind: "fault"
    }
  ];

  let lessonIndex = 0;
  let lessonTimer = null;

  function renderLesson() {
    const step = lessonSteps[lessonIndex];

    $("lessonCounter").textContent =
      `Step ${lessonIndex + 1} of ${lessonSteps.length}`;

    $("lessonProgress").style.width =
      `${((lessonIndex + 1) / lessonSteps.length) * 100}%`;

    $("lessonTag").textContent = step.tag;
    $("lessonTitle").textContent = step.title;
    $("lessonText").textContent = step.text;

    $("lessonNote").innerHTML =
      `<b>Remember:</b> ${step.note}`;

    $("lessonPage").textContent = `Page ${step.page}`;
    $("lessonOutcome").textContent = step.outcome;

    // Highlight the current page reference.
    $("lessonReferences").innerHTML =
      lessonReferences.map((page, index) => {
        let className = "";

        if (index === lessonIndex) {
          className = "current";
        } else if (index < lessonIndex) {
          className = lessonSteps[index].kind;
        }

        return `<span class="${className}">${page}</span>`;
      }).join("");

    // Display memory frames.
    $("lessonFrames").innerHTML =
      Array.from({ length: 3 }, (_, index) => {
        const page = step.frames[index] || "";
        const isEmpty = !page;

        const isUpdated =
          step.kind === "fault" &&
          lessonIndex === 6 &&
          index === 2;

        return `
          <div class="lesson-frame
            ${isEmpty ? "empty" : ""}
            ${isUpdated ? "updated" : ""}">
            <span>Frame ${index + 1}</span>
            <b>${page || "—"}</b>
          </div>
        `;
      }).join("");

    $("lessonPrev").disabled = lessonIndex === 0;

    $("lessonNext").disabled =
      lessonIndex === lessonSteps.length - 1;
  }

  function pauseLesson() {
    if (lessonTimer) {
      clearInterval(lessonTimer);
    }

    lessonTimer = null;

    $("lessonPlay").textContent = "▶ Play";

    $("lessonStatus").textContent =
      "Paused · Use the arrows to explore.";
  }

  function nextLesson() {
    if (lessonIndex < lessonSteps.length - 1) {
      lessonIndex++;
      renderLesson();
    }

    if (lessonIndex === lessonSteps.length - 1) {
      pauseLesson();
    }
  }

  function playLesson() {
    if (lessonTimer) {
      pauseLesson();
      return;
    }

    if (lessonIndex === lessonSteps.length - 1) {
      lessonIndex = 0;
    }

    $("lessonPlay").textContent = "Ⅱ Pause";

    $("lessonStatus").textContent =
      "Playing automatically · Pause at any time.";

    renderLesson();

    lessonTimer = setInterval(nextLesson, 3500);
  }

  $("lessonNext").addEventListener("click", () => {
    pauseLesson();
    nextLesson();
  });

  $("lessonPrev").addEventListener("click", () => {
    pauseLesson();

    if (lessonIndex > 0) {
      lessonIndex--;
    }

    renderLesson();
  });

  $("lessonPlay").addEventListener("click", playLesson);

  $("lessonRestart").addEventListener("click", () => {
    pauseLesson();
    lessonIndex = 0;
    renderLesson();
    playLesson();
  });

  renderLesson();

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    playLesson();
  } else {
    $("lessonStatus").textContent =
      "Use the arrows to move through the explanation.";
  }


  // ==========================================
  // OPTIMAL PAGE REPLACEMENT SIMULATION
  // ==========================================

  let pages = [];
  let frameLimit = 3;
  let timeline = [];
  let currentStep = 0;
  let autoTimer = null;

  // Read and validate user input.
  function parseInput() {
    const raw = $("referenceInput").value.trim();

    const values = raw.split(/[\s,]+/).filter(Boolean);

    if (!values.length) {
      throw new Error("Enter at least one page number.");
    }

    if (values.length > 100) {
      throw new Error("Please use no more than 100 page references.");
    }

    if (values.some(value => !/^\d+$/.test(value))) {
      throw new Error(
        "Use non-negative whole numbers separated by spaces or commas."
      );
    }

    const count = Number($("frameCount").value);

    if (!Number.isInteger(count) || count < 1 || count > 10) {
      throw new Error("Number of frames must be between 1 and 10.");
    }

    return {
      pages: values.map(Number),
      count
    };
  }


  // Build the Optimal algorithm execution timeline.
  function buildTimeline(sequence, count) {
    const frames = Array(count).fill(null);
    const states = [];

    sequence.forEach((page, index) => {

      // CASE 1: Page Hit.
      if (frames.includes(page)) {
        states.push({
          index,
          page,
          frames: frames.slice(),
          type: "hit",
          replaced: null,
          nextUses: [],
          slot: null
        });

        return;
      }

      // CASE 2: Page Fault.
      let slot = frames.indexOf(null);
      let replaced = null;
      const nextUses = [];

      // CASE 3: All frames are full.
      if (slot === -1) {

        let farthestNextUse = -1;
        let chosenSlot = 0;

        frames.forEach((residentPage, frameIndex) => {

          // Find the next occurrence of each resident page.
          const nextIndex =
            sequence.indexOf(residentPage, index + 1);

          nextUses.push({
            page: residentPage,
            nextIndex
          });

          // Page never used again: highest priority for replacement.
          if (nextIndex === -1) {
            chosenSlot = frameIndex;
            farthestNextUse = Infinity;
          }

          // Otherwise choose the page used farthest in the future.
          else if (
            farthestNextUse !== Infinity &&
            nextIndex > farthestNextUse
          ) {
            farthestNextUse = nextIndex;
            chosenSlot = frameIndex;
          }

        });

        slot = chosenSlot;
        replaced = frames[slot];
      }

      // Load the requested page.
      frames[slot] = page;

      states.push({
        index,
        page,
        frames: frames.slice(),
        type: "fault",
        replaced,
        nextUses,
        slot
      });

    });

    return states;
  }


  // Stop automatic simulation.
  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
    }

    autoTimer = null;

    $("autoBtn").textContent = "⚡ Auto Play";
  }


  // Update statistics.
  function updateStats() {
    const visible = timeline.slice(0, currentStep);

    const hits =
      visible.filter(state => state.type === "hit").length;

    const faults = visible.length - hits;

    const total = timeline.length;

    $("totalCount").textContent = total;
    $("hitCount").textContent = hits;
    $("faultCount").textContent = faults;

    $("hitRatio").textContent =
      total ? `${(hits / total * 100).toFixed(1)}%` : "0%";

    $("faultRatio").textContent =
      total ? `${(faults / total * 100).toFixed(1)}%` : "0%";
  }


  // Display results table and chart.
  function renderResults() {
    const visible = timeline.slice(0, currentStep);

    $("resultsBody").innerHTML = visible.length

      ? visible.map(state => `
          <tr>
            <td>${state.index + 1}</td>
            <td>${state.page}</td>
            <td>
              ${state.frames.map(page =>
                page === null ? "—" : page
              ).join(", ")}
            </td>

            <td class="${
              state.type === "hit"
                ? "status-hit"
                : "status-fault"
            }">
              ${state.type === "hit" ? "Hit" : "Page Fault"}
            </td>

            <td>
              ${state.replaced === null ? "—" : state.replaced}
            </td>
          </tr>
        `).join("")

      : `
          <tr>
            <td colspan="5" class="muted">
              Simulation results will appear here.
            </td>
          </tr>
        `;


    // Hit and page fault chart.
    $("resultChart").innerHTML = visible.length

      ? visible.map(state => `
          <div class="bar-group">

            <div
              class="bar ${state.type}"
              style="height:${
                state.type === "hit" ? 35 : 100
              }%">
            </div>

            <small>${state.index + 1}</small>

          </div>
        `).join("")

      : `
          <div class="chart-empty">
            Run the simulation to see the result chart.
          </div>
        `;
  }


  // Render the current simulation step.
  function renderStep() {
    const done = currentStep;
    const state = timeline[done - 1];

    $("simStepLabel").textContent =
      `Step ${done} / ${timeline.length}`;

    $("simProgress").style.width =
      `${timeline.length ? (done / timeline.length) * 100 : 0}%`;

    $("simulationStatus").textContent =
      done === timeline.length
        ? "Completed"
        : done
          ? "Running"
          : "Ready";


    // Highlight current page reference.
    $("referenceSequence").innerHTML =
      pages.map((page, index) => {

        let className = "";

        if (index === done - 1) {
          className = "active";
        }

        else if (index < done) {
          className = `${timeline[index].type} done`;
        }

        return `<span class="${className}">${page}</span>`;

      }).join("");


    // Initial empty state.
    if (!state) {

      $("frameLanes").innerHTML =
        Array.from({ length: frameLimit }, (_, index) => `
          <div class="frame-cell empty">
            <small>Frame ${index + 1}</small>
            <b>—</b>
          </div>
        `).join("");

      $("explanation").className = "explanation";

      $("explanation").textContent =
        "Press Start Simulation to begin.";

    }

    else {

      // Display frame contents.
      $("frameLanes").innerHTML =
        state.frames.map((page, index) => `
          <div class="frame-cell ${
            page === null ? "empty" : ""
          }">

            <small>
              Frame ${index + 1}${
                state.type === "fault" && index === state.slot
                  ? " · Updated"
                  : ""
              }
            </small>

            <b>${page === null ? "—" : page}</b>

          </div>
        `).join("");


      const explanation = $("explanation");

      explanation.className = `explanation ${state.type}`;


      // PAGE HIT.
      if (state.type === "hit") {

        explanation.innerHTML = `
          <b>Page Hit:</b>
          Page ${state.page} is already in memory.
          No replacement is needed.
        `;

      }


      // PAGE FAULT WITH EMPTY FRAME.
      else if (state.replaced === null) {

        explanation.innerHTML = `
          <b>Page Fault:</b>
          Page ${state.page} is not in memory.
          It is loaded into an empty frame.
        `;

      }


      // PAGE FAULT WITH REPLACEMENT.
      else {

        const details = state.nextUses.map(item =>

          `Page ${item.page}: ${
            item.nextIndex === -1
              ? "not used again"
              : `next used at step ${item.nextIndex + 1}`
          }`

        ).join(" · ");


        explanation.innerHTML = `
          <b>Page Fault:</b>
          Page ${state.page} is not in memory.
          Replace Page ${state.replaced}, whose next use
          is farthest in the future (or never occurs).

          <br>
          <small>${details}</small>
        `;

      }

    }


    $("nextBtn").disabled =
      done >= timeline.length;

    $("autoBtn").disabled =
      !timeline.length || done >= timeline.length;

    updateStats();
    renderResults();
  }


  // Start simulation.
  function startSimulation() {
    stopAuto();

    try {

      const parsed = parseInput();

      pages = parsed.pages;
      frameLimit = parsed.count;

      timeline = buildTimeline(pages, frameLimit);

      currentStep = 0;

      $("nextBtn").disabled = false;
      $("autoBtn").disabled = false;

      renderStep();

      $("simulationStatus").textContent = "Ready";

    }

    catch (error) {
      alert(error.message);
    }
  }


  // Move to next simulation step.
  function nextStep() {

    if (currentStep < timeline.length) {
      currentStep++;
    }

    renderStep();

    if (currentStep >= timeline.length) {
      stopAuto();
    }

  }


  // Start button.
  $("startBtn").addEventListener("click", startSimulation);


  // Next button.
  $("nextBtn").addEventListener("click", () => {
    stopAuto();
    nextStep();
  });


  // Auto Play / Pause button.
  $("autoBtn").addEventListener("click", () => {

    if (autoTimer) {
      stopAuto();
      return;
    }

    if (!timeline.length || currentStep >= timeline.length) {
      return;
    }

    $("autoBtn").textContent = "Ⅱ Pause";

    autoTimer = setInterval(nextStep, 1000);

  });


  // Reset button.
  $("resetBtn").addEventListener("click", () => {

    stopAuto();

    pages = [];
    timeline = [];
    currentStep = 0;

    $("nextBtn").disabled = true;
    $("autoBtn").disabled = true;

    $("simulationStatus").textContent = "Not started";

    $("simStepLabel").textContent = "Step 0 / 0";
    $("simProgress").style.width = "0%";

    $("referenceSequence").innerHTML =
      '<span class="muted">Enter input and start the simulation.</span>';

    $("frameLanes").innerHTML =
      '<p class="empty-message">Frames will appear here after you start.</p>';

    $("explanation").className = "explanation";

    $("explanation").textContent =
      "Press Start Simulation to begin.";

    ["totalCount", "hitCount", "faultCount"].forEach(id => {
      $(id).textContent = "0";
    });

    $("hitRatio").textContent = "0%";
    $("faultRatio").textContent = "0%";

    $("resultsBody").innerHTML = `
      <tr>
        <td colspan="5" class="muted">
          Simulation results will appear here.
        </td>
      </tr>
    `;

    $("resultChart").innerHTML = `
      <div class="chart-empty">
        Run the simulation to see the result chart.
      </div>
    `;

  });


  // Load Sample button.
  $("sampleBtn").addEventListener("click", () => {

    $("referenceInput").value = "1 2 3 4 2 1 5";

    $("frameCount").value = 3;

  });

})();
