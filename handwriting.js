import { mixedVowels, splitSyllable, vowelLayout } from "./content/letters.js";
import { writingStrokes } from "./content/writing.js";

const boardSize = 240;
const svgNamespace = "http://www.w3.org/2000/svg";

export function handwritingPad(id) {
  return `<section class="handwriting" id="${id}" data-mode="watch" aria-labelledby="${id}-title">
    <div class="handwriting-toolbar">
      <h3 id="${id}-title">練習 <span lang="ko" data-target></span></h3>
      <div class="handwriting-modes" role="group" aria-label="手寫模式">
        <button class="button secondary" type="button" data-mode="watch" aria-pressed="true">看筆順</button>
        <button class="button secondary" type="button" data-mode="trace" aria-pressed="false">跟著描</button>
        <button class="button secondary" type="button" data-mode="free" aria-pressed="false">自己寫</button>
      </div>
    </div>
    <div class="handwriting-layout">
      <div class="handwriting-controls">
        <div class="handwriting-actions" data-watch>
          <button class="button primary" type="button" data-play>播放筆順</button>
          <button class="button secondary" type="button" data-next>逐筆看</button>
          <button class="button secondary" type="button" data-pause aria-disabled="true">暫停</button>
          <button class="button secondary" type="button" data-slow aria-pressed="false">慢速</button>
        </div>
        <div class="handwriting-actions" data-write hidden>
          <button class="button secondary" type="button" data-undo aria-disabled="true">復原上一筆</button>
          <button class="button secondary" type="button" data-clear aria-disabled="true">清空</button>
          <button class="button secondary" type="button" data-hint aria-pressed="false">顯示範字</button>
        </div>
        <p class="handwriting-status" role="status" data-status></p>
        <p class="handwriting-help" id="${id}-help"></p>
      </div>
      <svg class="handwriting-board" viewBox="0 0 ${boardSize} ${boardSize}" role="img"
        aria-labelledby="${id}-title" aria-describedby="${id}-help">
        <path class="handwriting-gridlines" d="M120 0 V240 M0 120 H240 M0 0 L240 240 M240 0 L0 240"/>
        <g data-guides></g><g data-demo></g><g data-marker></g><g data-ink></g>
      </svg>
    </div>
  </section>`;
}

function svgElement(name, attributes) {
  const element = document.createElementNS(svgNamespace, name);
  for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
  return element;
}

function writingParts(target) {
  if (writingStrokes[target]) return [[target, [43, 43, 154, 154]]];
  const { parts: [initial, vowel] } = splitSyllable(target);
  const layout = vowelLayout(vowel);
  if (layout === "stacked") return [[initial, [67, 36, 106, 71]], [vowel, [42, 131, 156, 67]]];
  if (layout === "mixed") {
    const [bottom, right] = mixedVowels[vowel];
    return [[initial, [40, 38, 83, 76]], [bottom, [34, 132, 96, 63]], [right, [148, 37, 53, 163]]];
  }
  // 示範 가、개 等左右排列的音節時，左邊 ㄱ 的尾端隨字形略往左下收。
  return [[initial, [43, 57, 75, 119], initial === "ㄱ"], [vowel, [140, 37, 53, 166]]];
}

function makeStrokes(target, guides, demo) {
  guides.replaceChildren();
  demo.replaceChildren();
  return writingParts(target).flatMap(([character, [x, y, width, height], curved]) => {
    const strokes = curved ? [{
      ...writingStrokes[character][0],
      path: "M40 29 H104 Q100 61 69 85",
      arrows: "M66 25 L71 29 L66 33 M91 65 L85 68 L86 62",
      instruction: "從音節左邊的左上起筆，先向右，再不抬筆順勢往左下收。",
    }] : writingStrokes[character];
    const group = svgElement("g", { "data-character": character });
    const outlines = strokes.map(({ path }) => svgElement("path", { d: path }));
    group.append(...outlines);
    guides.append(group);
    const bounds = group.getBBox();
    const xFit = bounds.width ? width / bounds.width : Infinity;
    const yFit = bounds.height ? height / bounds.height : Infinity;
    const fit = Math.min(xFit, yFit);
    const scaleX = writingStrokes[target] || !bounds.width ? fit : xFit;
    const scaleY = writingStrokes[target] || !bounds.height ? fit : yFit;
    const tx = x + (width - bounds.width * scaleX) / 2 - bounds.x * scaleX;
    const ty = y + (height - bounds.height * scaleY) / 2 - bounds.y * scaleY;
    const transform = `matrix(${scaleX} 0 0 ${scaleY} ${tx} ${ty})`;
    group.setAttribute("transform", transform);

    return strokes.map(({ path, start, arrows, instruction }, index) => {
      const line = svgElement("path", { d: path, transform, pathLength: "100", hidden: "" });
      demo.append(line);
      return {
        line, outline: outlines[index], instruction,
        arrow: svgElement("path", { d: arrows, transform }),
        x: start[0] * scaleX + tx, y: start[1] * scaleY + ty,
      };
    });
  });
}

export function bindHandwritingPad(root, initialTarget) {
  const select = selector => root.querySelector(selector);
  const board = select(".handwriting-board");
  const guides = select("[data-guides]");
  const demo = select("[data-demo]");
  const marker = select("[data-marker]");
  const ink = select("[data-ink]");
  const status = select("[data-status]");
  const help = select(".handwriting-help");
  const play = select("[data-play]");
  const next = select("[data-next]");
  const pause = select("[data-pause]");
  const slow = select("[data-slow]");
  const undo = select("[data-undo]");
  const clear = select("[data-clear]");
  const hint = select("[data-hint]");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const drafts = new Map();
  let mode = "watch";
  let target;
  let strokes;
  let draft;
  let shown = 0;
  let animation = null;
  let pointer = null;

  function render() {
    const watching = mode === "watch";
    const count = draft[mode]?.length ?? 0;
    const hintVisible = watching || draft.hints[mode];
    // visibility 保留 SVG 幾何資訊，便於更換字母時量測字形。
    guides.style.visibility = hintVisible ? "" : "hidden";
    const cueIndex = watching ? (animation || !shown ? shown : shown - 1) : count;
    const cue = strokes[cueIndex];
    strokes.forEach(({ line, outline }, index) => {
      line.toggleAttribute("hidden", !watching || (index >= shown && !(animation && index === shown)));
      outline.classList.toggle("current-stroke", mode === "trace" && index === count);
    });
    marker.replaceChildren();
    if (cue && hintVisible && mode !== "free") {
      const badgeX = cue.x < 28 ? cue.x + 14 : cue.x - 14;
      const badgeY = cue.y - 11;
      const badge = svgElement("text", { x: badgeX, y: badgeY, "text-anchor": "middle" });
      badge.textContent = String(cueIndex + 1);
      marker.append(cue.arrow, svgElement("circle", { cx: cue.x, cy: cue.y, r: "4" }), badge);
    }
    play.setAttribute("aria-disabled", String(Boolean(animation)));
    play.textContent = shown >= strokes.length ? "重播筆順" : "播放筆順";
    next.setAttribute("aria-disabled", String(shown >= strokes.length));
    pause.setAttribute("aria-disabled", String(!animation));
    pause.textContent = animation?.playState === "paused" ? "繼續播放" : "暫停";
    undo.setAttribute("aria-disabled", String(!count));
    clear.setAttribute("aria-disabled", String(!count));
    hint.setAttribute("aria-pressed", String(!watching && hintVisible));

    let text = `已寫 ${count} 筆。`;
    if (watching) {
      text = cue && (animation || shown)
        ? `第 ${cueIndex + 1} 筆，共 ${strokes.length} 筆。${cue.instruction}`
        : `共 ${strokes.length} 筆。按播放或逐筆看，觀察起點和方向。`;
    } else if (mode === "trace" && cue) {
      text += `接著描第 ${cueIndex + 1} 筆。${cue.instruction}`;
    }
    if (status.textContent !== text) status.textContent = text;
  }

  function refreshInk() {
    ink.replaceChildren(...(draft[mode] ?? []).map(d => svgElement("path", { d })));
  }

  function stopPlayback() {
    animation?.cancel();
    animation = null;
  }

  function playStroke() {
    if (shown === strokes.length || reducedMotion.matches) {
      shown = strokes.length;
      render();
      return;
    }
    const line = strokes[shown].line;
    const running = line.animate(
      [{ strokeDasharray: "100", strokeDashoffset: "100" }, { strokeDasharray: "100", strokeDashoffset: "0" }],
      { duration: 650, easing: "linear" }
    );
    animation = running;
    running.playbackRate = slow.getAttribute("aria-pressed") === "true" ? 0.5 : 1;
    running.onfinish = () => {
      if (animation !== running || !root.isConnected) return;
      animation = null;
      shown++;
      playStroke();
    };
    render();
  }

  function stopPointer(keep) {
    if (!pointer) return;
    const { id, line, d } = pointer;
    pointer = null;
    if (keep) draft[mode].push(d);
    else line.remove();
    if (board.hasPointerCapture(id)) board.releasePointerCapture(id);
    render();
  }

  function point(event, inverse) {
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse);
    return [x, y].map(coordinate => Math.min(boardSize, Math.max(0, coordinate)).toFixed(1)).join(" ");
  }

  function addPoints(event) {
    if (event.pointerId !== pointer?.id) return;
    const inverse = board.getScreenCTM()?.inverse();
    if (!inverse) return;
    const batch = event.getCoalescedEvents?.();
    for (const sample of batch?.length ? batch : [event]) {
      const value = point(sample, inverse);
      if (value !== pointer.last) {
        pointer.d += ` L${value}`;
        pointer.last = value;
      }
    }
    pointer.line.setAttribute("d", pointer.d);
  }

  // 田字格縮放時，以 SVG 座標儲存筆跡。中斷的筆畫不列入練習。
  board.addEventListener("pointerdown", event => {
    if (mode === "watch" || pointer || !event.isPrimary || event.button !== 0) return;
    const inverse = board.getScreenCTM()?.inverse();
    if (!inverse) return;
    event.preventDefault();
    const last = point(event, inverse);
    const d = `M${last} L${last}`;
    const line = svgElement("path", { d });
    board.setPointerCapture(event.pointerId);
    pointer = { id: event.pointerId, line, d, last };
    ink.append(line);
  });
  board.addEventListener("pointermove", addPoints);
  board.addEventListener("pointerup", event => {
    if (event.pointerId !== pointer?.id) return;
    addPoints(event);
    stopPointer(true);
  });
  for (const name of ["pointercancel", "lostpointercapture"]) {
    board.addEventListener(name, event => {
      if (event.pointerId === pointer?.id) stopPointer(false);
    });
  }

  function setMode(value) {
    stopPointer(false);
    stopPlayback();
    mode = value;
    root.dataset.mode = mode;
    select("[data-watch]").hidden = mode !== "watch";
    select("[data-write]").hidden = mode === "watch";
    help.textContent = {
      watch: "先看橙色起點和箭頭，再切換到「跟著描」動筆。",
      trace: "用手指、滑鼠或觸控筆沿著範字寫。抬起一次算一筆。",
      free: "在田字格試著寫出整個字；可顯示範字比對。",
    }[mode];
    root.querySelectorAll("button[data-mode]").forEach(button =>
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode)));
    refreshInk();
    render();
  }

  root.querySelectorAll("button[data-mode]").forEach(button =>
    button.addEventListener("click", () => {
      if (button.dataset.mode !== mode) setMode(button.dataset.mode);
    }));
  play.addEventListener("click", () => {
    if (animation) return;
    if (shown === strokes.length) shown = 0;
    playStroke();
  });
  next.addEventListener("click", () => {
    if (shown >= strokes.length) return;
    stopPlayback();
    shown++;
    render();
  });
  pause.addEventListener("click", () => {
    if (!animation) return;
    if (animation.playState === "paused") animation.play();
    else animation.pause();
    render();
  });
  slow.addEventListener("click", () => {
    const selected = slow.getAttribute("aria-pressed") !== "true";
    slow.setAttribute("aria-pressed", String(selected));
    if (animation) animation.playbackRate = selected ? 0.5 : 1;
  });
  undo.addEventListener("click", () => {
    if (!draft[mode]?.length) return;
    stopPointer(false);
    draft[mode].pop();
    refreshInk();
    render();
  });
  clear.addEventListener("click", () => {
    if (!draft[mode]?.length) return;
    stopPointer(false);
    draft[mode].length = 0;
    refreshInk();
    render();
  });
  hint.addEventListener("click", () => {
    draft.hints[mode] = !draft.hints[mode];
    render();
  });

  function setTarget(value) {
    if (value === target) return;
    stopPointer(false);
    stopPlayback();
    target = value;
    shown = 0;
    if (!drafts.has(target)) drafts.set(target, { trace: [], free: [], hints: { trace: true, free: false } });
    draft = drafts.get(target);
    select("[data-target]").textContent = target;
    strokes = makeStrokes(target, guides, demo);
    setMode(mode);
  }

  setTarget(initialTarget);
  return { setTarget, stop: () => { stopPointer(false); stopPlayback(); render(); } };
}
