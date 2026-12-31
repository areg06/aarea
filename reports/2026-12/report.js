const contents = document.querySelector("details");
const links = [...contents.querySelectorAll("a")];
const sections = links.map(a => document.querySelector(a.hash));
const progress = document.querySelector("#progress");
const mobile = matchMedia("(max-width: 960px)");
function setLayout() { contents.open = !mobile.matches; }
setLayout();
mobile.addEventListener("change", setLayout);
contents.addEventListener("click", event => {
  if (event.target.closest("a") && mobile.matches) contents.open = false;
});
let pending = false;
function track() {
  pending = false;
  const maximum = document.documentElement.scrollHeight - innerHeight;
  const percent = Math.min(1, Math.max(0, scrollY / Math.max(1, maximum)));
  progress.style.transform = "scaleX(" + percent + ")";
  let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= 150);
  if(percent > 0.999) active = sections.length - 1;
  links.forEach((link, i) => {
    if (active === i) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function schedule() {
  if(!pending) requestAnimationFrame(track);
  pending = true;
}
addEventListener("scroll", schedule, {passive: true});
addEventListener("resize", schedule);
track();
