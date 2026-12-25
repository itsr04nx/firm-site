/* ============================================================================
   ROHAN.RUN.PLACE — Interactive Choreography
   - Live Edition palette switcher (Obsidian / Forest / Slate / Midnight)
   - Scroll-linked parallax depth & reading rail
   - Hero engraving architectural reticle callouts + SVG leader line
   - Interactive AI Gateway model-tier explorer
   - Interactive 3-node cluster topology dossier
   - Cursor-reactive spotlight across bento plates
   - Engraving-to-oil hover inspection lens (.lens)
   - Copy-to-clipboard CLI commands & safe live /api/status polling
   ============================================================================ */

(() => {
  "use strict";

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------------------------------
     1. EDITION PALETTE SWITCHER
     -------------------------------------------------------------------------- */
  const swatchBtns = document.querySelectorAll(".swatch-btn");
  const applyEdition = (ed) => {
    const valid = ["obsidian", "forest", "slate", "midnight"];
    const next = valid.includes(ed) ? ed : "obsidian";
    root.setAttribute("data-edition", next);
    swatchBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ed === next)));
    try { localStorage.setItem("rrp-edition", next); } catch (_) {}
  };
  try {
    const saved = localStorage.getItem("rrp-edition");
    if (saved) applyEdition(saved);
  } catch (_) {}
  swatchBtns.forEach((btn) => btn.addEventListener("click", () => applyEdition(btn.dataset.ed)));

  /* --------------------------------------------------------------------------
     2. TOP BAR SCROLL GLASS, PROGRESS RAIL & HERO PARALLAX
     -------------------------------------------------------------------------- */
  const topBar = document.getElementById("topBar");
  const scrollRail = document.getElementById("scrollRail");
  const heroArtWrap = document.getElementById("heroArtWrap");
  const heroSection = document.getElementById("heroSection");

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (scrollRail) scrollRail.style.width = `${Math.min(100, (y / maxScroll) * 100)}%`;
      if (topBar) topBar.classList.toggle("scrolled", y > 28);
      if (!reducedMotion && heroArtWrap && heroSection) {
        const h = heroSection.offsetHeight || 1000;
        const p = Math.min(1.2, y / h);
        heroArtWrap.style.transform = `translate3d(0, ${p * 64}px, 0) scale(${1.03 + p * 0.04})`;
      }
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* --------------------------------------------------------------------------
     3. HERO RETICLE CALLOUTS (Ryoku room-box + SVG leader line)
     -------------------------------------------------------------------------- */
  const SPOTS = {
    gateway: {
      code: "SPEC · 01",
      tag: "01 / GATEWAY",
      host: "100.100.224.19:4000",
      readout: "micro-1 · :4000",
      title: "Firm AI Gateway",
      desc: "OpenAI-compatible router with automatic free-tier failover, native web search MCP, and the Google Antigravity bridge for Hydrogen and Helium models.",
      x: 66, y: 32, w: 148, h: 98,
    },
    cluster: {
      code: "SPEC · 02",
      tag: "02 / MESH",
      host: "100.64.0.0/10 · VCN",
      readout: "3 nodes · OCI + Tailscale",
      title: "Three-Node OCI Cluster",
      desc: "a1 (aarch64, 11 GiB) leads ingress, identity, and orchestration; micro-1 runs AI routing and Mailpit; micro-2 hosts Koel and the immutable 0444 vault.",
      x: 75, y: 50, w: 176, h: 112,
    },
    agents: {
      code: "SPEC · 03",
      tag: "03 / CREW",
      host: "172.30.0.7:3100",
      readout: "paperclip · firm-mail",
      title: "Paperclip Agent Mesh",
      desc: "Autonomous IT Admin, Operations, Maintenance, and Onboarding agents working alongside human leadership over threaded @rohan.run.place corporate email.",
      x: 60, y: 62, w: 158, h: 96,
    },
    sso: {
      code: "SPEC · 04",
      tag: "04 / TRUST",
      host: "auth.rohan.run.place",
      readout: "LLDAP · 2FA · mTLS",
      title: "Zero-Trust Identity",
      desc: "Single LLDAP ledger driving Authelia 2FA, optional client certificates, SSSD host logins, Docker-Mailserver, SnappyMail, and isolated Selkies desktops.",
      x: 84, y: 36, w: 142, h: 92,
    },
    quietops: {
      code: "SPEC · 05",
      tag: "05 / VAULT",
      host: "micro-2 · 0444",
      readout: "zstd -9 · SHA-256",
      title: "QuietOps & Frozen Vault",
      desc: "Deduplicated Kuma/Netdata alerting with capped escalations, bounded container logs, and atomic zstd backups synced read-only to micro-2.",
      x: 72, y: 72, w: 162, h: 86,
    },
  };

  const roomStage = document.getElementById("roomStage");
  const roomBox = document.getElementById("roomBox");
  const roomTag = document.getElementById("roomTag");
  const roomReadout = document.getElementById("roomReadout");
  const roomSvg = document.getElementById("roomSvg");
  const leaderLine = document.getElementById("leaderLine");
  const leaderDot = document.getElementById("leaderDot");
  const noteCode = document.getElementById("noteCode");
  const noteHost = document.getElementById("noteHost");
  const noteTitle = document.getElementById("noteTitle");
  const noteDesc = document.getElementById("noteDesc");
  const roomNote = document.getElementById("roomNote");

  let activeSpot = "gateway";
  const renderSpot = (id) => {
    const s = SPOTS[id];
    if (!s || !roomStage || !roomBox) return;
    activeSpot = id;
    const rect = roomStage.getBoundingClientRect();
    const cx = (s.x / 100) * rect.width;
    const cy = (s.y / 100) * rect.height;
    const bx = Math.max(24, Math.min(rect.width - s.w - 24, cx - s.w / 2));
    const by = Math.max(92, Math.min(rect.height - s.h - 24, cy - s.h / 2));

    roomBox.style.width = `${s.w}px`;
    roomBox.style.height = `${s.h}px`;
    roomBox.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
    roomBox.classList.add("visible");
    if (roomTag) roomTag.textContent = s.tag;
    if (roomReadout) roomReadout.textContent = s.readout;

    if (roomSvg && leaderLine && leaderDot && roomNote) {
      roomSvg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
      const nRect = roomNote.getBoundingClientRect();
      const nx = nRect.left - rect.left + 16;
      const ny = nRect.top - rect.top;
      const sx = bx + s.w;
      const sy = by + s.h * 0.65;
      leaderLine.setAttribute("points", `${sx},${sy} ${Math.min(rect.width - 28, sx + 26)},${sy} ${nx},${Math.max(ny, sy + 20)}`);
      leaderDot.setAttribute("cx", String(sx));
      leaderDot.setAttribute("cy", String(sy));
    }

    if (noteCode) noteCode.textContent = s.code;
    if (noteHost) noteHost.textContent = s.host;
    if (noteTitle) noteTitle.textContent = s.title;
    if (noteDesc) noteDesc.textContent = s.desc;

    document.querySelectorAll("[data-spot]").forEach((el) => {
      el.classList.toggle("active", el.dataset.spot === id);
    });
  };

  document.querySelectorAll("[data-spot]").forEach((el) => {
    el.addEventListener("mouseenter", () => renderSpot(el.dataset.spot));
    el.addEventListener("click", () => renderSpot(el.dataset.spot));
    el.addEventListener("focus", () => renderSpot(el.dataset.spot));
  });
  window.addEventListener("resize", () => renderSpot(activeSpot));
  setTimeout(() => renderSpot("gateway"), 120);

  /* --------------------------------------------------------------------------
     4. INTERACTIVE AI GATEWAY MODEL-TIER EXPLORER
     -------------------------------------------------------------------------- */
  const TIERS = {
    agy: {
      label: "Google Antigravity Bridge (a1 → micro-1)",
      count: "8 models · live",
      sig: ["gemini-4-hydrogen-low", "gemini-4-hydrogen-medium", "gemini-4-hydrogen-high", "gemini-4-hydrogen-xhigh"],
      rest: ["gemini-helium-low", "gemini-helium-medium", "gemini-helium-high", "gemini-helium-xhigh"],
    },
    auto: {
      label: "Automatic Free-Tier Failover Pool",
      count: "Multi-provider + Agy",
      sig: ["gemini-4-hydrogen-low", "gemini-helium-medium", "auto-failover"],
      rest: ["opencode-console-free", "direct-freeai", "parallel-search-mcp"],
    },
    reasoning: {
      label: "Deep Thinking & Architectural Analysis",
      count: "High-effort routes",
      sig: ["gemini-helium-high", "gemini-helium-xhigh", "gemini-4-hydrogen-xhigh"],
      rest: ["gemini-4-hydrogen-high", "console-reasoning-pool"],
    },
    vision: {
      label: "Multimodal Visual Inspection & OCR",
      count: "Image + layout aware",
      sig: ["gemini-4-hydrogen-medium", "gemini-helium-medium"],
      rest: ["gemini-4-hydrogen-high", "gemini-helium-high", "console-vision-pool"],
    },
    coding: {
      label: "Engineering, Patching & Refactors",
      count: "Tool-calling verified",
      sig: ["gemini-4-hydrogen-high", "opencode-acp"],
      rest: ["console-coding-free", "direct-freeai-coder", "web-fetch-mcp"],
    },
  };

  const tierLabel = document.getElementById("tierLabel");
  const tierCount = document.getElementById("tierCount");
  const tierModels = document.getElementById("tierModels");
  document.querySelectorAll(".tier-tab[data-tier]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = TIERS[btn.dataset.tier];
      if (!t) return;
      document.querySelectorAll(".tier-tab[data-tier]").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", String(on));
      });
      if (tierLabel) tierLabel.textContent = t.label;
      if (tierCount) tierCount.textContent = t.count;
      if (tierModels) {
        tierModels.innerHTML =
          t.sig.map((m) => `<span class="model-chip sig">${m}</span>`).join("") +
          t.rest.map((m) => `<span class="model-chip">${m}</span>`).join("");
      }
    });
  });

  /* --------------------------------------------------------------------------
     5. INTERACTIVE THREE-NODE CLUSTER TOPOLOGY
     -------------------------------------------------------------------------- */
  const NODES = {
    a1: {
      role: "Primary Control Plane",
      name: "a1 (a1-agent)",
      arch: "aarch64 Neoverse-N1 · 2 vCPU · 11 GiB RAM · 96 GB",
      specs: [
        ["Tailscale IP", "100.72.142.64"],
        ["OCI Private", "10.0.0.105 (enp0s6)"],
        ["Journald Cap", "512 MiB / 30 days"],
        ["Log Limits", "10m × 3 + hourly trim"],
      ],
      workloads: [
        ["authelia-nginx", true], ["authelia + lldap", false], ["paperclip", true],
        ["docker-mailserver", false], ["browser-gateway", false], ["uptime-kuma", false],
        ["netdata", false], ["agy-openai-bridge", true],
      ],
    },
    "micro-1": {
      role: "AI Routing & Mail Sink",
      name: "micro-1",
      arch: "x86_64 · 2 vCPU · 951 MiB RAM · 48 GB",
      specs: [
        ["Tailscale IP", "100.100.224.19"],
        ["OCI Private", "10.0.0.230 (ens3)"],
        ["Journald Cap", "256 MiB / 14 days"],
        ["DB Backup", "Daily 03:45 UTC (.zst)"],
      ],
      workloads: [
        ["ai-gateway (:4000)", true], ["parallel-search-mcp", false],
        ["mailpit (:8025/:1025)", false], ["agent-docker-proxy", false],
        ["local-nginx", false],
      ],
    },
    "micro-2": {
      role: "Immutable Vault & Media",
      name: "micro-2",
      arch: "x86_64 · 2 vCPU · 951 MiB RAM · 48 GB",
      specs: [
        ["Tailscale IP", "100.107.161.3"],
        ["OCI Private", "10.0.0.203 (ens3)"],
        ["Journald Cap", "256 MiB / 14 days"],
        ["Vault Mode", "0444 read-only · verified"],
      ],
      workloads: [
        ["Frozen-Archives/", true], ["koel music (:8000)", false],
        ["agent-docker-proxy", false], ["SHA-256 audit vault", true],
      ],
    },
  };

  const selectNode = (id) => {
    const n = NODES[id];
    if (!n) return;
    document.querySelectorAll(".topo-node").forEach((g) => g.classList.toggle("active", g.dataset.node === id));
    document.querySelectorAll("[data-node-btn]").forEach((b) => b.classList.toggle("active", b.dataset.nodeBtn === id));
    const el = (x) => document.getElementById(x);
    if (el("nodeRole")) el("nodeRole").textContent = n.role;
    if (el("nodeName")) el("nodeName").textContent = n.name;
    if (el("nodeArch")) el("nodeArch").textContent = n.arch;
    if (el("nodeSpecs")) {
      el("nodeSpecs").innerHTML = n.specs
        .map(([k, v]) => `<div class="dossier-row"><span>${k}</span><span>${v}</span></div>`)
        .join("");
    }
    if (el("nodeWorkloads")) {
      el("nodeWorkloads").innerHTML = n.workloads
        .map(([w, sig]) => `<span class="model-chip${sig ? " sig" : ""}">${w}</span>`)
        .join("");
    }
  };
  document.querySelectorAll(".topo-node").forEach((g) => {
    g.addEventListener("click", () => selectNode(g.dataset.node));
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectNode(g.dataset.node); }
    });
  });
  document.querySelectorAll("[data-node-btn]").forEach((b) => {
    b.addEventListener("click", () => selectNode(b.dataset.nodeBtn));
  });

  /* --------------------------------------------------------------------------
     6. CURSOR-REACTIVE BENTO SPOTLIGHT
     -------------------------------------------------------------------------- */
  document.querySelectorAll(".b-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* --------------------------------------------------------------------------
     7. ENGRAVING-TO-OIL INSPECTION LENS (.lens)
     -------------------------------------------------------------------------- */
  const lens = document.getElementById("friezeLens");
  if (lens) {
    const moveLens = (clientX, clientY) => {
      const r = lens.getBoundingClientRect();
      lens.style.setProperty("--x", `${clientX - r.left}px`);
      lens.style.setProperty("--y", `${clientY - r.top}px`);
    };
    lens.addEventListener("pointermove", (e) => moveLens(e.clientX, e.clientY));
    lens.addEventListener("pointerdown", (e) => {
      lens.classList.add("touching");
      moveLens(e.clientX, e.clientY);
    });
    lens.addEventListener("pointerup", () => lens.classList.remove("touching"));
    lens.addEventListener("pointercancel", () => lens.classList.remove("touching"));
  }

  /* --------------------------------------------------------------------------
     8. COPY-TO-CLIPBOARD CLI DECK
     -------------------------------------------------------------------------- */
  document.querySelectorAll(".cmd-line[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy || "";
      const tag = btn.querySelector(".cmd-copy");
      try {
        await navigator.clipboard.writeText(text);
        if (tag) {
          const orig = tag.textContent;
          tag.textContent = "Copied";
          setTimeout(() => { tag.textContent = orig; }, 1400);
        }
      } catch (_) {
        if (tag) tag.textContent = "Select";
      }
    });
  });

  /* --------------------------------------------------------------------------
     9. SCROLL REVEALS (IntersectionObserver)
     -------------------------------------------------------------------------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((ent) => {
          if (ent.isIntersecting) {
            ent.target.classList.add("in");
            io.unobserve(ent.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* --------------------------------------------------------------------------
     10. SAFE LIVE TELEMETRY POLL (/api/status)
     -------------------------------------------------------------------------- */
  const liveText = document.getElementById("liveText");
  const statContainers = document.getElementById("statContainers");
  const statModels = document.getElementById("statModels");
  const refreshStatus = async () => {
    try {
      const res = await fetch("./api/status", { cache: "no-store" });
      if (!res.ok) return;
      const d = await res.json();
      if (d.containers_a1 && statContainers) statContainers.textContent = String(d.containers_a1);
      if (d.agy_models && statModels) statModels.textContent = String(d.agy_models);
      const ok = d.services && Object.values(d.services).every((v) => v === "ok");
      if (liveText) liveText.textContent = ok ? "All Systems Nominal" : "Mesh Online";
    } catch (_) {}
  };
  refreshStatus();
})();
