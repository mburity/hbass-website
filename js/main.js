/* HBASS website: shared behaviour */

(function () {
  "use strict";

  const root = document.documentElement;

  // ---- Language: Portuguese by default, English on request ----
  // Texts live in pairs: <span class="pt">…</span><span class="en">…</span>
  // Attributes use data-pt-* / data-en-* (placeholder, aria-label).
  function setLang(lang) {
    root.dataset.lang = lang;
    root.lang = lang === "pt" ? "pt-BR" : "en";
    try {
      localStorage.setItem("hbass-lang", lang);
    } catch (e) {}

    const title = root.dataset["title" + (lang === "pt" ? "Pt" : "En")];
    if (title) document.title = title;

    ["placeholder", "aria-label"].forEach((attr) => {
      document.querySelectorAll(`[data-${lang}-${attr}]`).forEach((el) => {
        el.setAttribute(attr, el.getAttribute(`data-${lang}-${attr}`));
      });
    });

    document.querySelectorAll(".lang-toggle").forEach((btn) => {
      btn.textContent = lang === "pt" ? "EN" : "PT";
      btn.setAttribute("aria-label", lang === "pt" ? "Switch to English" : "Mudar para português");
      btn.setAttribute("lang", lang === "pt" ? "en" : "pt-BR");
    });
  }

  setLang(root.dataset.lang === "en" ? "en" : "pt");

  document.querySelectorAll(".lang-toggle").forEach((btn) => {
    btn.addEventListener("click", () => setLang(root.dataset.lang === "pt" ? "en" : "pt"));
  });

  // ---- Mobile menu ----
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // ---- Accordions: + turns into ×, opens the panel below ----
  // Markup: .acc > ... .acc-toggle[aria-controls] ... .acc-panel#id
  function setOpen(acc, open) {
    const btn = acc.querySelector(".acc-toggle");
    const panel = acc.querySelector(".acc-panel");
    acc.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    const lang = root.dataset.lang;
    const key = open ? "close" : "open";
    btn.setAttribute("aria-label", btn.dataset[lang + key[0].toUpperCase() + key.slice(1)] || "");
  }
  document.querySelectorAll(".acc").forEach((acc) => {
    setOpen(acc, false);
    acc.querySelector(".acc-toggle").addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(acc, !acc.classList.contains("is-open"));
    });
    // clicking anywhere on the row header also toggles (not inside the open panel, not on links)
    acc.addEventListener("click", (e) => {
      if (e.target.closest(".acc-panel") || e.target.closest("a")) return;
      setOpen(acc, !acc.classList.contains("is-open"));
    });
  });
  document.querySelectorAll(".lang-toggle").forEach((b) =>
    b.addEventListener("click", () =>
      document.querySelectorAll(".acc").forEach((acc) => setOpen(acc, acc.classList.contains("is-open")))
    )
  );

  // ---- Home slideshow: photos cross-fade on their own, no controls ----
  const show = document.querySelector(".hero-slides");
  if (show) {
    const slides = [...show.querySelectorAll(".slide")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    if (slides.length > 1 && !reduce) {
      setInterval(() => {
        if (document.hidden) return;
        slides[i].classList.remove("is-active");
        i = (i + 1) % slides.length;
        slides[i].classList.add("is-active");
      }, 5000);
    }
  }

  // ---- Carousel (Sobre → Parcerias): arrows scroll one item at a time ----
  document.querySelectorAll(".carousel-btn").forEach((btn) => {
    const track = document.getElementById(btn.getAttribute("aria-controls"));
    if (!track) return;
    const step = () => {
      const item = track.firstElementChild;
      return item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth;
    };
    btn.addEventListener("click", () => track.scrollBy({ left: step() * Number(btn.dataset.dir), behavior: "smooth" }));
  });
  document.querySelectorAll(".logos[id]").forEach((track) => {
    const btns = document.querySelectorAll(`.carousel-btn[aria-controls="${track.id}"]`);
    const update = () =>
      btns.forEach((b) => {
        const back = b.dataset.dir === "-1";
        b.disabled = back ? track.scrollLeft <= 2 : track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  // ---- Footer year ----
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // ---- Sign-up form (participe.html) ----
  // No backend yet: opens the visitor's email app with the answers filled in.
  const form = document.querySelector("#form-participe");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;

      const d = new FormData(form);
      const pt = root.dataset.lang === "pt";
      const subject = (pt ? "Quero participar da HBASS: " : "I want to join HBASS: ") + d.get("nome");
      const body = [
        `${pt ? "Nome" : "Name"}: ${d.get("nome")}`,
        `Email: ${d.get("email")}`,
        `${pt ? "Escola" : "School"}: ${d.get("escola")}`,
        `${pt ? "Programa / ano" : "Program / year"}: ${d.get("programa") || "-"}`,
        `${pt ? "Interesses" : "Interests"}: ${d.getAll("interesses").join(", ") || "-"}`,
        "",
        d.get("mensagem") || "",
      ].join("\n");

      window.location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      const status = form.querySelector(".form-status");
      if (status) {
        status.textContent = pt
          ? "Obrigado! Seu app de email vai abrir com tudo preenchido. É só enviar."
          : "Thank you! Your email app will open with everything filled in. Just hit send.";
      }
    });
  }
})();
