(() => {
  "use strict";

  // --- Utilities ---
  function shuffle(arr) {
    // Fisher–Yates
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function createRange1to(n) {
    const out = new Array(n);
    for (let i = 0; i < n; i++) out[i] = i + 1;
    return out;
  }

  function formatSeconds(ms) {
    return (ms / 1000).toFixed(3);
  }

  // --- Schulte Game Class (scalable pattern for adding more games later) ---
  class SchulteGame {
    constructor({ gridEl, timeEl, nextEl }) {
      this.gridEl = gridEl;
      this.timeEl = timeEl;
      this.nextEl = nextEl;

      this.size = 5;
      this.totalCells = this.size * this.size;

      this.expected = 1;
      this.timerRunning = false;
      this.startTime = 0;
      this.rafId = 0;

      // Colors requested (black, red, yellow, blue, purple)
      this.colorClasses = ["c-black", "c-red", "c-yellow", "c-blue", "c-purple"];

      // Event delegation for scalability/perf (one listener for all cells)
      this.gridEl.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-value]");
        if (!btn) return;
        const value = Number(btn.dataset.value);
        this.onCellPressed(value);
      });
    }

    setSize(size) {
      this.size = size;
      this.totalCells = size * size;
      this.newRound();
    }

    newRound() {
      this.stopTimer(true);
      this.expected = 1;
      this.updateNext();
      this.timeEl.textContent = "0.000";

      this.renderGrid();
    }

    renderGrid() {
      // Set CSS variable to adjust grid template
      this.gridEl.style.setProperty("--grid-size", String(this.size));

      // Create randomized numbers
      const numbers = shuffle(createRange1to(this.totalCells));

      // Create evenly distributed colors and shuffle them
      const colorPool = this.makeEvenColorPool(this.totalCells, this.colorClasses);
      shuffle(colorPool);

      // Render cells
      const frag = document.createDocumentFragment();
      for (let i = 0; i < this.totalCells; i++) {
        const n = numbers[i];
        const colorClass = colorPool[i];

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `cell ${colorClass}`;
        btn.textContent = String(n);
        btn.dataset.value = String(n);

        frag.appendChild(btn);
      }

      this.gridEl.innerHTML = "";
      this.gridEl.appendChild(frag);
    }

    makeEvenColorPool(total, classes) {
      // Even distribution: each color appears either ⌊total/k⌋ or ⌈total/k⌉ times
      const k = classes.length;
      const base = Math.floor(total / k);
      const rem = total % k;

      const pool = [];
      for (let i = 0; i < k; i++) {
        const count = base + (i < rem ? 1 : 0);
        for (let c = 0; c < count; c++) pool.push(classes[i]);
      }
      return pool;
    }

    onCellPressed(value) {
      // Correct sequence only matters; wrong taps do nothing.
      if (value !== this.expected) return;

      // Start timer only when pressing 1
      if (value === 1 && !this.timerRunning) {
        this.startTimer();
      }

      this.expected += 1;
      this.updateNext();

      // Finished?
      if (this.expected > this.totalCells) {
        this.stopTimer(false);
      }

      // Requirement: "When click correct sequence not show any effect."
      // So we intentionally do NOT change the cell visuals.
    }

    updateNext() {
      this.nextEl.textContent = this.expected <= this.totalCells ? String(this.expected) : "Done";
    }

    startTimer() {
      this.timerRunning = true;
      this.startTime = performance.now();
      const tick = () => {
        if (!this.timerRunning) return;
        const now = performance.now();
        this.timeEl.textContent = formatSeconds(now - this.startTime);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stopTimer(resetOnly) {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = 0;

      if (this.timerRunning) {
        this.timerRunning = false;
        if (!resetOnly) {
          // keep final time displayed
          const end = performance.now();
          this.timeEl.textContent = formatSeconds(end - this.startTime);
        }
      }
      if (resetOnly) {
        this.timerRunning = false;
      }
    }
  }

  // --- App bootstrap ---
  const gridEl = document.getElementById("grid");
  const timeEl = document.getElementById("timeValue");
  const nextEl = document.getElementById("nextValue");

  const sizeSelect = document.getElementById("sizeSelect");
  const newRoundBtn = document.getElementById("newRoundBtn");

  const game = new SchulteGame({ gridEl, timeEl, nextEl });
  game.setSize(Number(sizeSelect.value));

  sizeSelect.addEventListener("change", () => {
    game.setSize(Number(sizeSelect.value));
  });

  newRoundBtn.addEventListener("click", () => {
    game.newRound();
  });
})();
