const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const video = $("video");
const tennis = {
  src: video.src,
  poster: video.poster,
  label: video.getAttribute("aria-label"),
};
const pickleball = {
  src: "media/pickleball-overlay.mp4",
  poster: "media/pickleball-poster.webp",
  label:
    "Pickleball skeleton overlay. Watch the near player lunge and recover between shots.",
};
const frame = $(".frames img");
const choices = $$(".switch button");
const modes = $$(".review > div:first-child button");
const shots = $$(".frames button");
let pickle = false;

function select(buttons, index) {
  buttons.forEach((button, i) =>
    button.setAttribute("aria-pressed", i === index),
  );
}
function showFrame(i) {
  select(shots, i);
  frame.src =
    "media/" +
    (pickle
      ? ["pickleball-replay", "pickleball-contact"]
      : ["forehand-load", "forehand-contact"])[i] +
    ".webp";
  frame.alt =
    (pickle ? "Pickleball backhand" : "Tennis forehand") +
    " at " +
    shots[i].textContent.toLowerCase();
}
function review(contact) {
  select(modes, Number(contact));
  video.pause();
  video.hidden = contact;
  $(".frames").hidden = !contact;
  $("#credit").hidden = !pickle || contact;
  if (contact) showFrame(1);
  $("#tip").textContent = contact
    ? pickle
      ? "Compare the gap between ball and paddle just before contact and at impact."
      : "Compare the shoulder turn at load with the racket position at contact."
    : pickle
      ? "Watch how the near player bends his knees to reach the ball, then steps back into a ready stance."
      : "Tennis footage · Follow the near player’s hips and shoulders through the swing.";
}
function switchSport(i) {
  pickle = i === 1;
  const sport = choices[i].textContent;
  select(choices, i);
  document.body.classList.toggle("pickle", pickle);
  $$("[data-sport]").forEach((el) => (el.textContent = sport));
  $("#active").href = $$(".intro a")[i].href;
  $("#duration").textContent = pickle ? "24 min" : "24:18";
  const demo = pickle ? pickleball : tennis;
  video.pause();
  video.muted = true;
  video.preload = "none";
  video.poster = demo.poster;
  video.setAttribute("aria-label", demo.label);
  video.src = demo.src;
  video.load();
  shots[0].textContent = pickle ? "Approach" : "Load";
  $$("[data-shot]").forEach((img) => {
    img.src = "media/" + sport.toLowerCase() + "-" + img.dataset.shot + ".webp";
    if (motion.matches)
      img.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 420 });
  });
  review(false);
  showFrame(1);
}
choices.forEach((button, i) => {
  button.onclick = () => switchSport(i);
  button.onkeydown = (event) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const target = choices[{ Home: 0, End: 1 }[event.key] ?? 1 - i];
      target.focus();
      target.click();
    }
  };
});
modes.forEach((button, i) => (button.onclick = () => review(Boolean(i))));
shots.forEach((button, i) => (button.onclick = () => showFrame(i)));
review(false);
new IntersectionObserver(([entry]) =>
  $(".stats").classList.toggle("visible", entry.isIntersecting),
).observe($(".stats"));
const phones = $(".phones");
function movePhones() {
  const distance =
    phones.getBoundingClientRect().top +
    phones.offsetHeight / 2 -
    innerHeight / 2;
  const delta = Math.min(18, Math.max(-18, distance * 0.06));
  phones.style.setProperty("--shift", (motion.matches ? delta : 0) + "px");
}
addEventListener("scroll", movePhones, { passive: true });
motion.addEventListener("change", movePhones);
movePhones();

const preload = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) {
      video.preload = "metadata";
      preload.disconnect();
    }
  },
  { rootMargin: "400px" },
);
preload.observe($(".demo"));
