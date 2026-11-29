// Standard room photos and convention hall views:
// https://www.rghotels.in/rg-royal/rooms.html
// https://www.rghotels.in/rg-royal/weddings.html
// Hall, Deluxe and Suite covers use originals from rgroyalhotels.com.
// The other Deluxe and Suite views and the Standard cover use labeled scenes
// from https://app.lapentor.com/sphere/rgroyalhotel.
function createPricingGallery(dialog) {
  const photos = {
    "full-event": [
      ["img/pricing-gallery/hall-seating.webp", "68% 52%", "Conference seating", "Rows of red conference chairs face the stage beneath chandeliers."],
      ["img/pricing-gallery/hall-entrance.webp", "50% 57%", "The hall entrance", "Wood-panelled double doors open into the convention hall.", "lift-shadows"],
      ["img/pricing-gallery/hall-dining.webp", "49% 61%", "The dining hall", "Long dining tables extend across the adjoining event space.", "lift-shadows"],
    ],
    "twin-sharing": [
      ["img/pricing-gallery/standard-1.webp", "62% 65%", "The bedroom layout", "The bed sits against a gold patterned wall beside a curtained window."],
      ["img/pricing-gallery/standard-2.webp", "38% 67%", "The bedside view", "A wide view across the bed, bedside lamps and mirrored wall.", "lift-shadows"],
      ["img/pricing-gallery/standard-3.webp", "40% 63%", "The seating corner", "Two armchairs and a low table stand beside the window curtains.", "lift-shadows"],
    ],
    "triple-sharing": [
      ["img/pricing-gallery/deluxe-1.webp", "33% 63%", "The bedroom layout", "The bed faces a recessed television wall, with a window at the far end."],
      ["img/pricing-gallery/deluxe-2.webp", "59% 58%", "The writing desk", "A chair and writing desk sit beside the entry, beneath a long wall mirror."],
      ["img/pricing-gallery/deluxe-3.webp", "43% 54%", "The media wall", "A television and low console face the bed, with a floor lamp by the curtains."],
    ],
    "single-sharing": [
      ["img/pricing-gallery/suite-1.webp", "39% 60%", "The suite bedroom", "The bed sits beneath a copper-toned patterned wall, with an armchair in the foreground."],
      ["img/pricing-gallery/suite-2.webp", "71% 78%", "The separate living area", "Two red armchairs sit beside a small table in the suite's living area."],
      ["img/pricing-gallery/suite-3.webp", "68% 76%", "The bedroom seating", "Two pale armchairs flank a table beside the bedroom curtains."],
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
  const covers = new Map();
  let slides = [];
  let index = 0;
  let playing = false;
  let timer;
  let pan;
  let touchStart;

  function loadSlide(slide, src, priority) {
    const img = slide.lastElementChild;
    img.fetchPriority = priority;
    if (img.hasAttribute("src")) return;
    slide.firstElementChild.srcset = src.replace(".webp", "-portrait.webp");
    img.srcset = src.replace(".webp", "-hd.webp") + " 2x";
    img.src = src;
  }

  function prepareNext() {
    const next = (index + 1) % slides.length;
    loadSlide(strip.children[next], slides[next][0], "low");
  }

  function makeSlide([, position, , alt, toneClass]) {
    const slide = document.createElement("picture");
    slide.className = "pricing-gallery-slide";
    const portrait = document.createElement("source");
    portrait.media = "(max-width: 600px) and (orientation: portrait)";
    const img = new Image();
    img.className = "pricing-gallery-image";
    img.style.setProperty("--crop-position", position);
    img.alt = alt;
    if (toneClass) img.classList.add(toneClass);
    img.draggable = false;
    slide.append(portrait, img);
    const ready = () => {
      if (!stage.hidden && strip.children[index] === slide) {
        prepareNext();
        syncPlayback();
      }
    };
    img.addEventListener("load", ready);
    img.addEventListener("error", ready);
    return slide;
  }

  function prepareCover(category) {
    let cover = covers.get(category);
    const img = cover?.lastElementChild;
    if (!cover || (img.complete && !img.naturalWidth)) {
      cover = makeSlide(photos[category][0]);
      covers.set(category, cover);
    }
    loadSlide(cover, photos[category][0][0], "high");
    return cover;
  }

  function syncPlayback() {
    clearTimeout(timer);
    play.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    play.title = play.getAttribute("aria-label");
    play.classList.toggle("is-playing", playing);
    description.setAttribute("aria-live", playing ? "off" : "polite");
    if (playing && dialog.open && !document.hidden) {
      pan?.play();
      if (strip.children[index]?.lastElementChild.complete) {
        timer = setTimeout(() => show(index + 1), interval);
      }
    } else {
      pan?.pause();
    }
  }

  function show(next) {
    index = (next + slides.length) % slides.length;
    const [, , label] = slides[index];
    Array.from(strip.children).forEach((slide, i) => {
      slide.setAttribute("aria-hidden", String(i !== index));
      track.children[i].classList.toggle("is-current", i === index);
    });
    count.textContent = String(index + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    caption.textContent = label;
    // Hold the outgoing image at its current angle while it fades.
    pan?.pause();
    const slide = strip.children[index];
    loadSlide(slide, slides[index][0], "high");
    const incoming = slide.lastElementChild;
    if (incoming.complete) prepareNext();
    incoming.getAnimations().find(animation => animation.id === "gallery-pan")?.cancel();
    pan = null;
    if (!reducedMotion.matches) {
      pan = incoming.animate([
        { transform: "scale(1)" },
        { transform: "scale(1.012)" },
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
    prepareCover,
    open(category, thumbnail) {
      slides = photos[category];
      strip.replaceChildren();
      track.replaceChildren();
      const cover = prepareCover(category);
      cover.style.backgroundImage = thumbnail;
      slides.forEach((photo, i) => {
        strip.append(i === 0 ? cover : makeSlide(photo));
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
