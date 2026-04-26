# 🔁 Recursive Corruption

# Live link -> https://m0hitmehra.github.io/social-mutation-vibe_coded/

**An experimental, real-time social simulation that visualizes how trust erodes, beliefs mutate, and false consensus emerges within a network of autonomous agents.**

---

## 📖 Overview

Recursive Corruption is a browser-based simulation that models a small society of **84 autonomous entities**, each with their own personality traits — trust bias, memory persistence, suggestibility, honesty, greed, and belief certainty. These entities are connected through a dynamic social graph where they continuously influence one another's beliefs, memories, and trust levels.

The core premise is simple but unsettling: **introduce one small disturbance — a lie, a misremembered event, a stolen resource, a seeded contradiction — and watch the entire social fabric slowly unravel.** The system doesn't crash; it *drifts*. Beliefs converge on falsehoods. Memories rewrite themselves. Trust collapses silently. The simulation preserves the *form* of a functioning society while losing any stable account of what actually happened.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **Live Agent Network** | 84 entities with unique personality traits connected via a dynamic trust graph rendered on an HTML5 Canvas |
| **Disturbance Injection** | Four types of social glitches — *lies*, *altered memories*, *resource theft*, and *seeded contradictions* — each with adjustable intensity |
| **Emergent System States** | The network self-classifies into conditions: *Stable*, *Unstable*, *False consensus*, *Total distrust*, or *Recursive instability* |
| **Entity Inspection** | Click any entity or use observation tools to inspect its internal reasoning, trust bias, memory persistence, belief certainty, and thought stream |
| **Ambient Feedback** | Real-time narrative readouts, system drift metrics, and dynamic color shifts that visually convey network entropy |
| **Responsive Design** | Fully responsive layout with graceful degradation across desktop, tablet, and mobile screens |

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- No build tools, dependencies, or package managers required

### Running Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/recursive-corruption.git
   cd recursive-corruption
   ```

2. **Open `index.html` in your browser:**
   - Double-click the file, or
   - Use a local dev server for best results:
     ```bash
     npx -y serve .
     ```

That's it — the simulation starts immediately.

---

## 🎮 How to Use

### Observation Field (Canvas)

The large canvas on the left is the **Observation Field**. Each circle is an entity. Lines between them represent trust connections.

- **🟢 Green-toned dots** → Coherent entities (low contradiction)
- **🟠 Warm-toned dots** → Uncertain entities (rising contradiction)
- **🔴 Reddish dots** → Fractured entities (high internal conflict)
- **Click any entity** to select it and inspect its internal state

### Disturbance Injection (Controls Panel)

Use the control panel on the right to inject disturbances:

| Button | Effect |
|---|---|
| **Introduce lie** | Shifts the target entity's belief and increases its certainty in the new (false) position |
| **Alter memory** | Degrades memory valence and reliability between two connected entities |
| **Divert resource** | Steals resources from one entity and erodes trust in the thief |
| **Seed contradiction** | Flips an entity's belief and injects internal contradiction |

Use the **Glitch Intensity** slider to control how strong each disturbance is (from *subtle* to *insistent*).

### Internal Logic (Inspector Panel)

After selecting an entity, the inspector reveals:

- **Trust Bias** — innate tendency to trust others
- **Memory Persistence** — how strongly past memories resist revision
- **Belief Certainty** — current confidence in its own belief
- **Thought Stream** — the entity's internal reasoning, generated in response to social interactions

### System Drift (Metrics Panel)

Three macro-level metrics track the health of the network:

- **Consensus Distortion** — how far the average belief has drifted from neutral, amplified by entropy
- **Memory Conflict** — the gap between what entities remember and how much they trust each other
- **Trust Collapse** — the overall average of distrust across all connections

A **narrative readout** at the bottom provides a qualitative summary of the network's condition.

---

## 🏗️ Project Structure

```
socila-mutation/
├── index.html      # Application shell — layout, panels, canvas, and semantic structure
├── styles.css      # Visual design — glassmorphism, responsive grid, entropy-reactive theming
├── app.js          # Simulation engine — entity model, social dynamics, rendering, and UI logic
└── README.md       # This file
```

---

## 📂 File Descriptions

### `index.html`

The structural backbone of the application. Defines the full UI layout using semantic HTML5:

- **Top Bar** — displays the title ("Recursive Corruption"), eyebrow label ("Experimental Social Simulation"), and three global stat blocks (Population, Entropy, Condition)
- **Observation Field** — an `<canvas>` element where the agent network is rendered in real-time, with a legend for entity states and an ambient readout overlay
- **Disturbance Injection Panel** — four glitch buttons (`data-glitch` attributes: `lie`, `misremember`, `steal`, `contradiction`), a glitch intensity slider, and a reset button
- **Internal Logic Panel** — entity inspector showing Trust Bias, Memory Persistence, Belief Certainty, and a scrollable thought stream
- **System Drift Panel** — three system-level metrics (Consensus Distortion, Memory Conflict, Trust Collapse) and a narrative summary paragraph

All interactive elements are wired to `app.js` via `id` attributes and `data-glitch` custom attributes.

---

### `styles.css`

The complete visual design system. Key design decisions:

- **CSS Custom Properties** — all colors, backgrounds, shadows, and entropy-reactive values are driven by CSS variables on `:root`, allowing `app.js` to dynamically shift the palette as entropy rises
- **Glassmorphism** — panels use `backdrop-filter: blur(22px)` with semi-transparent backgrounds for a frosted-glass effect
- **Entropy-Reactive Theming** — a `--entropy-glow` variable controls the opacity of a scan-line overlay (`body::before`), creating a subtle visual disturbance as the network destabilizes
- **Responsive Layout** — a CSS Grid workspace (`1.75fr / 0.9fr`) collapses to single-column at 1080px, with further mobile adaptations at 760px
- **Typography** — uses "Segoe UI Variable Text" / "Aptos" for body text and "Iowan Old Style" / "Palatino Linotype" for the serif title
- **Micro-animations** — button hover effects with `translateY` and smooth transitions on border/background color

---

### `app.js`

The simulation engine. This single file contains the entire runtime:

#### Entity Model

Each of the 84 entities is initialized with:

| Property | Range | Description |
|---|---|---|
| `honesty` | 0.35 – 0.82 | Resistance to spreading falsehoods |
| `greed` | 0.10 – 0.72 | Tendency to exploit resource interactions |
| `trustBias` | 0.32 – 0.80 | Baseline willingness to trust others |
| `memoryPersistence` | 0.35 – 0.92 | How strongly memories resist reinterpretation |
| `suggestibility` | 0.18 – 0.86 | Vulnerability to belief influence from neighbors |
| `belief` | -0.06 – 0.06 | Current belief position (near-neutral at start) |
| `beliefCertainty` | 0.45 – 0.78 | Confidence in own belief |
| `contradiction` | 0 | Internal contradiction level (accumulates over time) |
| `resource` | 0.35 – 0.80 | Economic resource level |

Each entity also maintains per-neighbor `trust` scores and `memory` objects (valence, certainty, reliability).

#### Social Dynamics (`influencePair`)

Every simulation tick, connected entity pairs influence each other:

1. **Belief Propagation** — beliefs are lerped toward each other, weighted by trust, certainty, and suggestibility
2. **Trust Erosion / Recovery** — large belief gaps erode trust; small gaps slowly recover it
3. **Memory Drift** — memory valence drifts toward current trust levels; reliability degrades under reinterpretation pressure
4. **Contradiction Accumulation** — belief gaps and memory conflicts generate internal contradiction
5. **Thought Generation** — entities generate internal thoughts from categorized libraries (conflict, doubt, consensus, fracture, calm)

#### Glitch System (`applyGlitch`)

Four disturbance types modify entity state:

- **`lie`** — shifts belief, increases certainty, adds contradiction
- **`misremember`** — degrades memory valence and reliability between two entities
- **`steal`** — transfers resources, erodes victim's trust in the thief
- **`contradiction`** — inverts belief polarity, spikes contradiction

#### Rendering

- **Canvas 2D** rendering with device-pixel-ratio-aware scaling
- **Edges** are drawn as lines with color, alpha, and flicker modulated by trust, contradiction, and entropy
- **Entities** are drawn as circles with radius scaled by certainty and instability, with pulsing outer rings
- **Background** uses a radial gradient that shifts with entropy

#### System State Detection

The simulation classifies the network into emergent conditions:

- **Stable** — low entropy, no significant drift
- **Unstable** — entropy exceeds 0.52
- **False consensus** — low belief spread but high average belief magnitude (the network "agrees" on something false)
- **Total distrust** — trust collapse exceeds 0.82
- **Recursive instability** — high belief spread combined with high memory conflict

---

## 🧠 Simulation Mechanics

### The Feedback Loop

```
Disturbance injected
    ↓
Target entity's state shifts (belief, memory, trust, resource)
    ↓
On next tick, the entity influences its neighbors
    ↓
Neighbors adjust their beliefs and trust toward the shifted entity
    ↓
Adjusted neighbors now carry the distortion to THEIR neighbors
    ↓
Memory reinterpretation makes the original state unrecoverable
    ↓
System entropy rises → visual/narrative feedback shifts
    ↓
New disturbances compound on top of existing drift
```

### Why "Recursive"?

The corruption is recursive because each entity's attempt to resolve contradictions — by adjusting beliefs, reinterpreting memories, or reducing trust — generates *new* contradictions in its neighbors. There is no external ground truth. The network is its own reference, and that reference is mutating.

---

## 🛠️ Technical Details

| Aspect | Detail |
|---|---|
| **Language** | Vanilla JavaScript (ES6+) |
| **Rendering** | HTML5 Canvas 2D with `requestAnimationFrame` loop |
| **Styling** | Vanilla CSS with CSS Custom Properties |
| **Dependencies** | None — zero external libraries |
| **Population** | 84 entities, ~4 trust connections each |
| **Tick Rate** | Browser animation frame (~60 FPS) |
| **Bundle Size** | ~33 KB total (HTML + CSS + JS) |

---

## 📜 License

This project is open source. Feel free to use, modify, and distribute.

---

## 🙏 Acknowledgments

Inspired by research in social epistemology, misinformation propagation, network theory, and emergent systems. The simulation is a thought experiment — a toy model of how small dishonest acts compound into systemic instability when no one has access to ground truth.

---

<p align="center"><em>"The network remains self-consistent. Nothing important appears to be wrong."</em></p>
