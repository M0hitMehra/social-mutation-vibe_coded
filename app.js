const canvas = document.getElementById("simulationCanvas");
const ctx = canvas.getContext("2d");

const stateEls = {
  population: document.getElementById("populationValue"),
  entropy: document.getElementById("entropyValue"),
  condition: document.getElementById("conditionValue"),
  networkPulse: document.getElementById("networkPulse"),
  selectedLabel: document.getElementById("selectedEntityLabel"),
  traitTrust: document.getElementById("traitTrust"),
  traitMemory: document.getElementById("traitMemory"),
  traitBelief: document.getElementById("traitBelief"),
  thoughtStream: document.getElementById("thoughtStream"),
  consensus: document.getElementById("consensusValue"),
  conflict: document.getElementById("conflictValue"),
  collapse: document.getElementById("collapseValue"),
  narrative: document.getElementById("systemNarrative"),
  glitchStrength: document.getElementById("glitchStrength"),
  glitchStrengthValue: document.getElementById("glitchStrengthValue"),
};

const populationSize = 84;
const world = {
  width: 0,
  height: 0,
  entities: [],
  edges: [],
  selectedId: null,
  entropy: 0,
  tick: 0,
  condition: "Stable",
};

const THOUGHT_LIBRARY = {
  conflict: [
    "I remember trusting this entity, but that memory conflicts with what I now believe.",
    "A previous certainty no longer agrees with the current network.",
    "If my memory is wrong, then my confidence in related events is also unstable.",
  ],
  doubt: [
    "Adjusting trust downward. Re-evaluating all related interactions.",
    "Their version of events is internally smooth, but it does not align with mine.",
    "Confidence decreasing. The discrepancy feels shared rather than isolated.",
  ],
  consensus: [
    "Multiple neighbors repeat the same claim. Resistance is becoming inefficient.",
    "The falsehood is gaining structure. It now resembles memory.",
    "External confirmation is replacing direct recall.",
  ],
  fracture: [
    "Every revision produces another inconsistency.",
    "Stability is expensive. Contradiction is spreading faster than correction.",
    "The network is preserving form while losing agreement.",
  ],
  calm: [
    "No contradiction detected. Trust remains adequate for now.",
    "Recent interactions are consistent with prior expectations.",
    "Memory persistence is high enough to avoid reinterpretation.",
  ],
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function pick(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function makeEntity(id) {
  const angle = (id / populationSize) * Math.PI * 2;
  const radius = randomBetween(120, 260);

  return {
    id,
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    vx: randomBetween(-0.25, 0.25),
    vy: randomBetween(-0.25, 0.25),
    honesty: randomBetween(0.35, 0.82),
    greed: randomBetween(0.1, 0.72),
    trustBias: randomBetween(0.32, 0.8),
    memoryPersistence: randomBetween(0.35, 0.92),
    suggestibility: randomBetween(0.18, 0.86),
    belief: randomBetween(-0.06, 0.06),
    beliefCertainty: randomBetween(0.45, 0.78),
    contradiction: 0,
    resource: randomBetween(0.35, 0.8),
    trust: {},
    memory: {},
    thoughts: [pick(THOUGHT_LIBRARY.calm)],
    pulse: Math.random() * Math.PI * 2,
    flagged: 0,
    recentShift: 0,
  };
}

function pushThought(entity, line) {
  if (entity.thoughts[entity.thoughts.length - 1] === line) {
    return;
  }
  entity.thoughts.push(line);
  if (entity.thoughts.length > 7) {
    entity.thoughts.shift();
  }
}

function initializeWorld() {
  world.entities = Array.from({ length: populationSize }, (_, index) => makeEntity(index));
  world.edges = [];
  world.entropy = 0;
  world.tick = 0;
  world.selectedId = null;

  for (let i = 0; i < world.entities.length; i += 1) {
    const entity = world.entities[i];
    const links = new Set();
    while (links.size < 4) {
      const target = Math.floor(Math.random() * world.entities.length);
      if (target !== entity.id) {
        links.add(target);
      }
    }
    links.forEach((targetId) => {
      const other = world.entities[targetId];
      const edgeKey = `${Math.min(entity.id, other.id)}-${Math.max(entity.id, other.id)}`;
      if (!world.edges.some((edge) => edge.key === edgeKey)) {
        world.edges.push({ key: edgeKey, source: entity.id, target: other.id, flicker: Math.random() });
      }
      entity.trust[targetId] = clamp(entity.trustBias + randomBetween(-0.12, 0.12), 0.12, 0.94);
      entity.memory[targetId] = {
        valence: randomBetween(0.45, 0.7),
        certainty: randomBetween(0.5, 0.84),
        reliability: randomBetween(0.55, 0.9),
      };
      if (other.trust[entity.id] == null) {
        other.trust[entity.id] = clamp(other.trustBias + randomBetween(-0.12, 0.12), 0.12, 0.94);
      }
      if (other.memory[entity.id] == null) {
        other.memory[entity.id] = {
          valence: randomBetween(0.45, 0.7),
          certainty: randomBetween(0.5, 0.84),
          reliability: randomBetween(0.55, 0.9),
        };
      }
    });
  }

  updateInspector(null);
  updateReadouts();
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  world.width = rect.width;
  world.height = rect.height;
}

function getEntityById(id) {
  return world.entities.find((entity) => entity.id === id);
}

function applyGlitch(type, intensity) {
  const primary = pick(world.entities);
  const neighborId = Number(pick(Object.keys(primary.trust)));
  const secondary = getEntityById(neighborId);
  const weight = intensity * randomBetween(0.7, 1.2);

  if (!secondary) {
    return;
  }

  if (type === "lie") {
    primary.belief = clamp(primary.belief + weight * (primary.honesty < 0.55 ? 0.8 : 0.45), -1, 1);
    primary.beliefCertainty = clamp(primary.beliefCertainty + weight * 0.18, 0, 1);
    primary.contradiction += weight * 0.2;
    primary.flagged = 1.4;
    pushThought(primary, pick(THOUGHT_LIBRARY.consensus));
  }

  if (type === "misremember") {
    const memory = primary.memory[secondary.id];
    memory.valence = clamp(memory.valence - weight * 0.35, -1, 1);
    memory.reliability = clamp(memory.reliability - weight * 0.25, 0, 1);
    primary.contradiction += weight * 0.28;
    secondary.contradiction += weight * 0.1;
    primary.flagged = 1.6;
    pushThought(primary, pick(THOUGHT_LIBRARY.conflict));
  }

  if (type === "steal") {
    primary.resource = clamp(primary.resource + weight * 0.24, 0, 1);
    secondary.resource = clamp(secondary.resource - weight * 0.28, 0, 1);
    secondary.trust[primary.id] = clamp(secondary.trust[primary.id] - weight * 0.38, 0, 1);
    secondary.contradiction += weight * 0.22;
    secondary.flagged = 1.2;
    pushThought(secondary, pick(THOUGHT_LIBRARY.doubt));
  }

  if (type === "contradiction") {
    primary.belief *= -1;
    primary.beliefCertainty = clamp(primary.beliefCertainty + weight * 0.14, 0, 1);
    primary.contradiction += weight * 0.35;
    primary.flagged = 1.8;
    pushThought(primary, pick(THOUGHT_LIBRARY.fracture));
  }

  world.entropy = clamp(world.entropy + intensity * 0.06, 0, 1);
}

function influencePair(a, b) {
  const trustAB = a.trust[b.id] ?? 0.5;
  const trustBA = b.trust[a.id] ?? 0.5;
  const memoryAB = a.memory[b.id];
  const memoryBA = b.memory[a.id];
  const beliefGap = Math.abs(a.belief - b.belief);
  const narrativeWeightA = trustAB * (0.35 + b.beliefCertainty * 0.65);
  const narrativeWeightB = trustBA * (0.35 + a.beliefCertainty * 0.65);
  const reinterpretA = (1 - a.memoryPersistence) * (0.3 + world.entropy * 0.9);
  const reinterpretB = (1 - b.memoryPersistence) * (0.3 + world.entropy * 0.9);

  const oldBeliefA = a.belief;
  const oldBeliefB = b.belief;

  a.belief = lerp(a.belief, b.belief, narrativeWeightA * a.suggestibility * 0.018);
  b.belief = lerp(b.belief, a.belief, narrativeWeightB * b.suggestibility * 0.018);

  if (beliefGap > 0.4) {
    a.contradiction = clamp(a.contradiction + beliefGap * reinterpretA * 0.03, 0, 1.6);
    b.contradiction = clamp(b.contradiction + beliefGap * reinterpretB * 0.03, 0, 1.6);
    a.trust[b.id] = clamp(trustAB - beliefGap * 0.012 * (1 - a.greed), 0, 1);
    b.trust[a.id] = clamp(trustBA - beliefGap * 0.012, 0, 1);
    memoryAB.reliability = clamp(memoryAB.reliability - reinterpretA * 0.018, 0, 1);
    memoryBA.reliability = clamp(memoryBA.reliability - reinterpretB * 0.018, 0, 1);
  } else {
    a.trust[b.id] = clamp(trustAB + 0.0025 * (1 - world.entropy), 0, 1);
    b.trust[a.id] = clamp(trustBA + 0.0025 * (1 - world.entropy), 0, 1);
  }

  memoryAB.valence = lerp(memoryAB.valence, a.trust[b.id], 0.03 + reinterpretA * 0.02);
  memoryBA.valence = lerp(memoryBA.valence, b.trust[a.id], 0.03 + reinterpretB * 0.02);
  memoryAB.certainty = clamp(lerp(memoryAB.certainty, a.beliefCertainty, 0.02) - reinterpretA * 0.01, 0, 1);
  memoryBA.certainty = clamp(lerp(memoryBA.certainty, b.beliefCertainty, 0.02) - reinterpretB * 0.01, 0, 1);

  a.recentShift = Math.abs(a.belief - oldBeliefA);
  b.recentShift = Math.abs(b.belief - oldBeliefB);

  if (a.recentShift > 0.04 || a.contradiction > 0.45) {
    pushThought(a, pick(a.contradiction > 0.58 ? THOUGHT_LIBRARY.conflict : THOUGHT_LIBRARY.doubt));
  }
  if (b.recentShift > 0.04 || b.contradiction > 0.45) {
    pushThought(b, pick(b.contradiction > 0.58 ? THOUGHT_LIBRARY.conflict : THOUGHT_LIBRARY.doubt));
  }
}

function updateSimulation() {
  world.tick += 1;

  for (const edge of world.edges) {
    influencePair(getEntityById(edge.source), getEntityById(edge.target));
    edge.flicker = clamp(edge.flicker + randomBetween(-0.08, 0.08) + world.entropy * 0.01, 0, 1);
  }

  for (const entity of world.entities) {
    const neighbors = Object.keys(entity.trust).map((id) => getEntityById(Number(id)));
    let avgTrust = 0;
    let avgBelief = 0;

    for (const neighbor of neighbors) {
      avgTrust += entity.trust[neighbor.id] ?? 0.5;
      avgBelief += neighbor.belief;

      const dx = neighbor.x - entity.x;
      const dy = neighbor.y - entity.y;
      const distance = Math.max(24, Math.hypot(dx, dy));
      const desired = lerp(88, 160, 1 - (entity.trust[neighbor.id] ?? 0.5));
      const force = ((distance - desired) / desired) * 0.004;

      entity.vx += (dx / distance) * force;
      entity.vy += (dy / distance) * force;
    }

    avgTrust /= neighbors.length || 1;
    avgBelief /= neighbors.length || 1;

    const orbit = 0.0016 + world.entropy * 0.0034;
    entity.vx += Math.cos(entity.pulse + world.tick * orbit) * 0.004;
    entity.vy += Math.sin(entity.pulse - world.tick * orbit) * 0.004;
    entity.vx += -entity.x * 0.00002;
    entity.vy += -entity.y * 0.00002;

    entity.vx *= 0.985 - world.entropy * 0.02;
    entity.vy *= 0.985 - world.entropy * 0.02;
    entity.x += entity.vx * 12;
    entity.y += entity.vy * 12;

    const horizontalLimit = world.width * 0.5 - 34;
    const verticalLimit = world.height * 0.5 - 34;
    if (entity.x < -horizontalLimit || entity.x > horizontalLimit) entity.vx *= -1;
    if (entity.y < -verticalLimit || entity.y > verticalLimit) entity.vy *= -1;

    entity.contradiction = clamp(
      entity.contradiction * (0.996 - entity.memoryPersistence * 0.0015) + Math.abs(avgBelief - entity.belief) * 0.008,
      0,
      1.6
    );
    entity.beliefCertainty = clamp(
      entity.beliefCertainty + (avgTrust - 0.48) * 0.002 - entity.contradiction * 0.0015,
      0.08,
      1
    );
    entity.flagged = Math.max(0, entity.flagged - 0.01);

    if (world.tick % 180 === 0 && entity.contradiction < 0.28) {
      pushThought(entity, pick(THOUGHT_LIBRARY.calm));
    }
  }

  const beliefSpread = calculateBeliefSpread();
  const trustCollapse = calculateTrustCollapse();
  const memoryConflict = calculateMemoryConflict();

  world.entropy = clamp(
    lerp(world.entropy, beliefSpread * 0.34 + trustCollapse * 0.38 + memoryConflict * 0.45, 0.03),
    0,
    1
  );

  if (trustCollapse > 0.82) {
    world.condition = "Total distrust";
  } else if (beliefSpread < 0.16 && Math.abs(getAverageBelief()) > 0.58) {
    world.condition = "False consensus";
  } else if (beliefSpread > 0.48 && memoryConflict > 0.56) {
    world.condition = "Recursive instability";
  } else if (world.entropy > 0.52) {
    world.condition = "Unstable";
  } else {
    world.condition = "Stable";
  }

  updateReadouts(beliefSpread, memoryConflict, trustCollapse);
  draw();

  if (world.selectedId != null) {
    updateInspector(getEntityById(world.selectedId));
  }

  requestAnimationFrame(updateSimulation);
}

function calculateBeliefSpread() {
  const avg = getAverageBelief();
  const variance =
    world.entities.reduce((sum, entity) => sum + (entity.belief - avg) ** 2, 0) / world.entities.length;
  return clamp(Math.sqrt(variance) * 1.8, 0, 1);
}

function getAverageBelief() {
  return world.entities.reduce((sum, entity) => sum + entity.belief, 0) / world.entities.length;
}

function calculateTrustCollapse() {
  let total = 0;
  let count = 0;
  for (const entity of world.entities) {
    for (const value of Object.values(entity.trust)) {
      total += 1 - value;
      count += 1;
    }
  }
  return count ? total / count : 0;
}

function calculateMemoryConflict() {
  let total = 0;
  let count = 0;
  for (const entity of world.entities) {
    for (const [id, memory] of Object.entries(entity.memory)) {
      const trust = entity.trust[id] ?? 0.5;
      total += Math.abs(memory.valence - trust) * (1.2 - memory.reliability);
      count += 1;
    }
  }
  return clamp(count ? total / count : 0, 0, 1);
}

function updateReadouts(
  beliefSpread = calculateBeliefSpread(),
  memoryConflict = calculateMemoryConflict(),
  trustCollapse = calculateTrustCollapse()
) {
  stateEls.population.textContent = String(world.entities.length);
  stateEls.entropy.textContent = world.entropy.toFixed(2);
  stateEls.condition.textContent = world.condition;
  const consensusDistortion = clamp(Math.abs(getAverageBelief()) * (0.55 + world.entropy * 0.75), 0, 1);
  stateEls.consensus.textContent = `${Math.round(consensusDistortion * 100)}%`;
  stateEls.conflict.textContent = `${Math.round(memoryConflict * 100)}%`;
  stateEls.collapse.textContent = `${Math.round(trustCollapse * 100)}%`;

  const averageBelief = getAverageBelief();
  if (world.condition === "Stable") {
    stateEls.networkPulse.textContent = "Trust circulation nominal.";
    stateEls.narrative.textContent = "The network remains self-consistent. Nothing important appears to be wrong.";
  } else if (world.condition === "Unstable") {
    stateEls.networkPulse.textContent = "Minor interpretive drift detected across connected entities.";
    stateEls.narrative.textContent = "Inconsistencies are being absorbed as if they were ordinary revisions to memory.";
  } else if (world.condition === "False consensus") {
    stateEls.networkPulse.textContent = "Agreement is increasing, but it does not correlate with ground truth.";
    stateEls.narrative.textContent = "The system is converging around a belief that spread through trust rather than verification.";
  } else if (world.condition === "Total distrust") {
    stateEls.networkPulse.textContent = "Mutual verification is failing. Isolation is replacing social coherence.";
    stateEls.narrative.textContent = "Most entities now treat incoming claims as suspect, including claims they once originated.";
  } else {
    stateEls.networkPulse.textContent = "Beliefs no longer settle. Correction generates further contradiction.";
    stateEls.narrative.textContent = "The simulation is preserving social motion while losing any stable account of what happened.";
  }

  document.documentElement.style.setProperty("--entropy-glow", world.entropy.toFixed(3));
  document.documentElement.style.setProperty("--bg-a", mixColor([238, 245, 241], [220, 222, 210], world.entropy));
  document.documentElement.style.setProperty("--bg-b", mixColor([248, 246, 239], [223, 213, 205], world.entropy));
  document.documentElement.style.setProperty("--accent", mixColor([140, 183, 168], [178, 150, 126], world.entropy));
  document.documentElement.style.setProperty("--danger-soft", mixColor([199, 143, 140], [128, 101, 113], world.entropy));

  if (Math.abs(averageBelief) > 0.45 && world.entropy > 0.5) {
    stateEls.networkPulse.textContent = "The network is repeating a shared certainty with increasing confidence.";
  }
}

function mixColor(a, b, t) {
  const mixed = a.map((channel, index) => Math.round(lerp(channel, b[index], t)));
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
}

function draw() {
  ctx.clearRect(0, 0, world.width, world.height);

  const gradient = ctx.createRadialGradient(
    world.width * 0.28,
    world.height * 0.22,
    20,
    world.width * 0.5,
    world.height * 0.5,
    world.width * 0.7
  );
  gradient.addColorStop(0, `rgba(255, 255, 255, ${0.45 - world.entropy * 0.18})`);
  gradient.addColorStop(1, `rgba(202, 178, 160, ${0.04 + world.entropy * 0.08})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, world.width, world.height);

  for (const edge of world.edges) {
    const source = getEntityById(edge.source);
    const target = getEntityById(edge.target);
    const trust = ((source.trust[target.id] ?? 0.5) + (target.trust[source.id] ?? 0.5)) * 0.5;
    const contradiction = (source.contradiction + target.contradiction) * 0.5;
    const alpha = clamp(0.08 + trust * 0.16 - contradiction * 0.06, 0.03, 0.28);
    const flicker = Math.sin(world.tick * 0.03 + edge.flicker * 8) * world.entropy * 12;

    ctx.beginPath();
    ctx.strokeStyle = `rgba(${Math.round(120 + contradiction * 70)}, ${Math.round(
      162 - contradiction * 28
    )}, ${Math.round(152 - contradiction * 20)}, ${alpha})`;
    ctx.lineWidth = 1 + world.entropy * 0.6;
    ctx.moveTo(source.x + world.width / 2, source.y + world.height / 2);
    ctx.lineTo(target.x + world.width / 2 + flicker, target.y + world.height / 2 - flicker);
    ctx.stroke();
  }

  for (const entity of world.entities) {
    const renderX = entity.x + world.width / 2;
    const renderY = entity.y + world.height / 2;
    const unstable = clamp(entity.contradiction / 1.4 + entity.flagged * 0.22, 0, 1);
    const radius = 5 + entity.beliefCertainty * 5 + unstable * 2;

    ctx.beginPath();
    ctx.fillStyle = `rgba(${Math.round(136 + unstable * 58)}, ${Math.round(181 - unstable * 28)}, ${Math.round(
      168 - unstable * 36
    )}, 0.88)`;
    ctx.arc(renderX, renderY, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.28 + unstable * 0.18})`;
    ctx.lineWidth = 1;
    ctx.arc(renderX, renderY, radius + 5 + Math.sin(world.tick * 0.04 + entity.pulse) * unstable * 3, 0, Math.PI * 2);
    ctx.stroke();

    if (world.selectedId === entity.id) {
      ctx.beginPath();
      ctx.strokeStyle = "rgba(33, 50, 56, 0.7)";
      ctx.lineWidth = 1.4;
      ctx.arc(renderX, renderY, radius + 11, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function updateInspector(entity) {
  if (!entity) {
    stateEls.selectedLabel.textContent = "Select an entity to inspect its reasoning.";
    stateEls.traitTrust.textContent = "-";
    stateEls.traitMemory.textContent = "-";
    stateEls.traitBelief.textContent = "-";
    stateEls.thoughtStream.innerHTML = '<p class="placeholder-thought">No internal state currently exposed.</p>';
    return;
  }

  stateEls.selectedLabel.textContent = `Entity ${String(entity.id).padStart(2, "0")} under observation`;
  stateEls.traitTrust.textContent = `${Math.round(entity.trustBias * 100)}%`;
  stateEls.traitMemory.textContent = `${Math.round(entity.memoryPersistence * 100)}%`;
  stateEls.traitBelief.textContent = `${Math.round(entity.beliefCertainty * 100)}%`;
  stateEls.thoughtStream.innerHTML = entity.thoughts
    .slice()
    .reverse()
    .map((thought) => `<p class="thought">${thought}</p>`)
    .join("");
}

function findEntityAtPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;

  let closest = null;
  let minDistance = Infinity;

  for (const entity of world.entities) {
    const renderX = entity.x + world.width / 2;
    const renderY = entity.y + world.height / 2;
    const distance = Math.hypot(renderX - x, renderY - y);
    if (distance < 18 && distance < minDistance) {
      closest = entity;
      minDistance = distance;
    }
  }

  return closest;
}

function selectEntity(entity) {
  world.selectedId = entity ? entity.id : null;
  updateInspector(entity);
}

function getMostUnstableEntity() {
  return world.entities.reduce((mostUnstable, entity) => {
    if (!mostUnstable) {
      return entity;
    }

    const currentScore = entity.contradiction + entity.recentShift * 5 + entity.flagged * 0.4;
    const bestScore =
      mostUnstable.contradiction + mostUnstable.recentShift * 5 + mostUnstable.flagged * 0.4;
    return currentScore > bestScore ? entity : mostUnstable;
  }, null);
}

canvas.addEventListener("click", (event) => {
  const entity = findEntityAtPoint(event.clientX, event.clientY);
  selectEntity(entity);
});

document.querySelectorAll("[data-glitch]").forEach((button) => {
  button.addEventListener("click", () => {
    applyGlitch(button.dataset.glitch, Number(stateEls.glitchStrength.value));
  });
});

stateEls.glitchStrength.addEventListener("input", () => {
  stateEls.glitchStrengthValue.textContent = Number(stateEls.glitchStrength.value).toFixed(2);
});

document.getElementById("resetButton").addEventListener("click", () => {
  initializeWorld();
});

document.getElementById("observeUnstableButton").addEventListener("click", () => {
  const entity = getMostUnstableEntity();
  if (entity) {
    pushThought(entity, pick(THOUGHT_LIBRARY.fracture));
  }
  selectEntity(entity);
});

document.getElementById("observeRandomButton").addEventListener("click", () => {
  selectEntity(pick(world.entities));
});

window.addEventListener("resize", () => {
  resizeCanvas();
  draw();
});

initializeWorld();
resizeCanvas();
updateSimulation();
