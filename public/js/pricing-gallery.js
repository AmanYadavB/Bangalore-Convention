// Room photographs follow RG Royal's own Standard, Deluxe and Suite galleries.
// https://www.rghotels.in/rg-royal/rooms.html
// https://www.rghotels.in/rg-royal/weddings.html
// The hall and Deluxe covers use originals from rgroyalhotels.com. The Standard
// cover is a still from RG Royal's Lapentor Standard room scene.
function createPricingGallery(dialog) {
  const photos = {
    "full-event": [
      ["img/pricing-gallery/hall-seating.webp", "Conference seating", "Rows of red conference chairs face the stage beneath chandeliers."],
      ["img/pricing-gallery/hall-entrance.webp", "The hall entrance", "Wood-panelled double doors open into the convention hall.", "lift-shadows"],
      ["img/pricing-gallery/hall-dining.webp", "The dining hall", "Long dining tables extend across the adjoining event space.", "lift-shadows"],
    ],
    "twin-sharing": [
      ["img/pricing-gallery/standard-1.webp", "The bedroom layout", "The bed sits against a gold patterned wall beside a curtained window."],
      ["img/pricing-gallery/standard-2.webp", "The bedside view", "A wide view across the bed, bedside lamps and mirrored wall.", "lift-shadows"],
      ["img/pricing-gallery/standard-3.webp", "The seating corner", "Two armchairs and a low table stand beside the window curtains.", "lift-shadows"],
    ],
    "triple-sharing": [
      ["img/pricing-gallery/deluxe-1.webp", "The bedroom layout", "The bed faces a recessed television wall, with a window at the far end."],
      ["img/pricing-gallery/deluxe-2.webp", "Across the bedroom", "A view from the foot of the bed toward the desk and entryway.", "lift-shadows"],
      ["img/pricing-gallery/deluxe-3.webp", "The window seating", "Armchairs beside the curtains overlook the bed and its copper-toned headboard wall.", "lift-shadows"],
    ],
    "single-sharing": [
      ["img/pricing-gallery/suite-1.webp", "A view from the entrance", "A view down the suite, with the television on the left and the bed on the right.", "lift-shadows"],
      ["img/pricing-gallery/suite-2.webp", "The media wall", "The television and long console face the bed across the room.", "lift-shadows"],
      ["img/pricing-gallery/suite-3.webp", "Beside the window", "Bedside lamps and a pair of armchairs frame the curtained end of the bedroom.", "lift-shadows"],
    ],
  };
  const stage = dialog.querySelector(".pricing-gallery");
  const strip = stage.querySelector(".pricing-gallery-photos");
  const track = stage.querySelector(".pricing-gallery-track");
  const description = stage.querySelector(".pricing-gallery-description");
  const caption = stage.querySelector(".pricing-gallery-caption");
  const count = stage.querySelector(".pricing-gallery-count");
  const play = stage.querySelector('[data-action="play"]');
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const interval = 4500;
  let slides = [];
  let index = 0;
  let playing = false;
  let timer;
  let pan;
  let touchStart;

  function syncPlayback() {
    clearTimeout(timer);
    play.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    play.title = play.getAttribute("aria-label");
    play.classList.toggle("is-playing", playing);
    description.setAttribute("aria-live", playing ? "off" : "polite");
    if (playing && dialog.open && !document.hidden) {
      pan?.play();
      timer = setTimeout(() => show(index + 1), interval);
    } else {
      pan?.pause();
    }
  }

  function show(next) {
    index = (next + slides.length) % slides.length;
    const [, label] = slides[index];
    Array.from(strip.children).forEach((img, i) => {
      img.setAttribute("aria-hidden", String(i !== index));
      track.children[i].classList.toggle("is-current", i === index);
    });
    count.textContent = String(index + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    caption.textContent = label;
    // Hold the outgoing image at its current angle while it fades.
    pan?.pause();
    const incoming = strip.children[index];
    incoming.getAnimations().find(animation => animation.id === "gallery-pan")?.cancel();
    pan = null;
    if (!reducedMotion.matches) {
      const direction = index % 2 ? -1 : 1;
      pan = incoming.animate([
        { transform: "scale(1.025)" },
        { transform: `scale(1.10) translateX(${direction * 1.4}%)` },
      ], { id: "gallery-pan", duration: interval + 900, fill: "both", easing: "ease-in-out" });
      caption.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
        { duration: 420, easing: "ease-out" });
    }
    syncPlayback();
  }

  function step(direction) {
    playing = false;
    show(index + direction);
  }

  stage.querySelector('[data-action="previous"]').addEventListener("click", () => step(-1));
  stage.querySelector('[data-action="next"]').addEventListener("click", () => step(1));
  play.addEventListener("click", () => {
    playing = !playing;
    syncPlayback();
  });
  dialog.addEventListener("keydown", event => {
    if (stage.hidden || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  });
  stage.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.pointerType === "mouse" || event.target.closest("button")) return;
    stage.setPointerCapture(event.pointerId);
    touchStart = { x: event.clientX, y: event.clientY };
  });
  stage.addEventListener("pointerup", event => {
    if (!event.isPrimary || !touchStart) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
  stage.addEventListener("pointercancel", () => { touchStart = null; });
  document.addEventListener("visibilitychange", syncPlayback);
  reducedMotion.addEventListener("change", () => {
    if (!stage.hidden && reducedMotion.matches) {
      playing = false;
      show(index);
    }
  });

  return {
    open(category) {
      slides = photos[category];
      strip.replaceChildren();
      track.replaceChildren();
      slides.forEach(([src, , alt, toneClass]) => {
        const img = new Image();
        img.alt = alt;
        if (toneClass) img.classList.add(toneClass);
        img.draggable = false;
        img.srcset = src.replace(".webp", "-hd.webp") + " 2x";
        img.src = src;
        strip.append(img);
        track.append(document.createElement("span"));
      });
      stage.hidden = false;
      playing = !reducedMotion.matches;
      show(0);
    },
    close() {
      stage.hidden = true;
      playing = false;
      touchStart = null;
      syncPlayback();
      pan = null;
      strip.replaceChildren();
      track.replaceChildren();
    },
  };
}
