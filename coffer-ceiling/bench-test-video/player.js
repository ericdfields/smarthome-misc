// The step list and the stop-after-each-step control for index.html.
{
  const $ = (id) => document.getElementById(id);
  const video = $("v");
  let now = 0;          // the step on screen

  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const el = (tag, props = {}, ...kids) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids);
    return e;
  };

  const rows = STEPS.map((s, i) => {
    const name = s.n ? `step ${s.n}, ${s.title}` : "the opening";
    const play = el("button", { type: "button", textContent: "Play" });
    play.setAttribute("aria-label", `Play ${name}`);
    play.addEventListener("click", () => go(i));
    const stills = el("div", { className: "stills" }, ...s.beats.map((b) => el("figure", { style: "margin:0" },
      el("img", { loading: "lazy", width: 1280, height: 720, alt: b.cap, src: b.frame }))));
    return el("li", {},
      el("div", { className: "row" },
        el("span", { className: "num", textContent: s.n || "" }),
        el("div", {}, el("h2", { textContent: s.n ? s.title : "Opening" }), el("p", { textContent: clock(s.start) })),
        play),
      el("details", {}, el("summary", { textContent: s.beats.length > 1 ? `${s.beats.length} pictures` : "1 picture" }), stills));
  });
  $("steps").append(...rows);

  function mark(i) {
    now = i;
    rows.forEach((r, k) => (k === i ? r.setAttribute("aria-current", "step") : r.removeAttribute("aria-current")));
    $("next").disabled = i === STEPS.length - 1;
  }

  function go(i) {
    mark(i);
    video.currentTime = STEPS[i].start + 0.02;
    video.play().catch(() => {});
  }

  // Stop on the last picture of a step, not on the first one of the next.
  function tick() {
    const t = video.currentTime;
    const s = STEPS[now];
    if ($("stop").checked && !video.paused && !video.seeking && t >= s.end - 0.12 && t < s.end + 0.5) {
      video.pause();
      video.currentTime = s.end - 0.06;
    } else if (t < s.start || t >= s.end) {
      const i = STEPS.findIndex((x) => t >= x.start && t < x.end);
      if (i >= 0) mark(i);
    }
    if (!video.paused) requestAnimationFrame(tick);
  }

  video.addEventListener("play", () => {
    // Pressing play at the end of a step carries on to the next one.
    if ($("stop").checked && now < STEPS.length - 1 && Math.abs(video.currentTime - STEPS[now].end) < 0.15) go(now + 1);
    requestAnimationFrame(tick);
  });
  video.addEventListener("seeked", tick);
  $("next").addEventListener("click", () => go(Math.min(now + 1, STEPS.length - 1)));
  $("again").addEventListener("click", () => go(now));
  mark(0);
}
