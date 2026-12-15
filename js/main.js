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

    document.querySelectorAll(`option[data-${lang}]`).forEach((o) => {
      o.textContent = o.getAttribute(`data-${lang}`);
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

  // ---- Carousel (Sobre → Parcerias): endless loop, slides by itself, arrows move one partner ----
  document.querySelectorAll(".logos[id]").forEach((track) => {
    const items = [...track.children];
    if (items.length < 2) return;
    // a copy of every logo after the originals, so the end runs straight into the start
    items.forEach((li) => {
      const copy = li.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.inert = true;
      track.appendChild(copy);
    });
    const firstCopy = track.children[items.length];
    const loopWidth = () => firstCopy.offsetLeft - items[0].offsetLeft;
    const step = () => items[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
    const jump = (x) => {
      track.style.scrollBehavior = "auto";
      track.scrollLeft = x;
      track.style.scrollBehavior = "";
    };
    const move = (dir) => {
      const w = loopWidth();
      if (dir > 0 && track.scrollLeft >= w - 2) jump(track.scrollLeft - w);
      if (dir < 0 && track.scrollLeft <= 2) jump(track.scrollLeft + w);
      track.scrollBy({ left: step() * dir, behavior: "smooth" });
    };
    document.querySelectorAll(`.carousel-btn[aria-controls="${track.id}"]`).forEach((btn) => {
      btn.addEventListener("click", () => {
        move(Number(btn.dataset.dir));
        restart();
      });
    });

    // autoplay: pauses on hover, keyboard focus, hidden tab and reduced motion
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = track.closest("section") || track;
    let paused = false;
    let timer;
    const restart = () => {
      clearInterval(timer);
      if (still) return;
      timer = setInterval(() => {
        if (!paused && !document.hidden) move(1);
      }, 3500);
    };
    box.addEventListener("mouseenter", () => (paused = true));
    box.addEventListener("mouseleave", () => (paused = false));
    box.addEventListener("focusin", () => (paused = true));
    box.addEventListener("focusout", () => (paused = false));
    restart();
  });

  // ---- Tabs (Comunidade: Atualmente / Alumni) ----
  document.querySelectorAll("[role=tablist]").forEach((list) => {
    const tabs = [...list.querySelectorAll("[role=tab]")];
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => {
        select(t);
        history.replaceState(null, "", "#" + t.getAttribute("aria-controls"));
      });
      t.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) select(tabs[(i + d + tabs.length) % tabs.length], true);
      });
    });
    // open the right tab from the address (#alumni, or a profile inside a tab)
    const target = location.hash && document.getElementById(location.hash.slice(1));
    const panel = target && target.closest("[role=tabpanel]");
    if (panel) select(tabs.find((t) => t.getAttribute("aria-controls") === panel.id));
  });

  // ---- People lists (Comunidade): school + role filters, 2 rows at a time + "Load more" ----
  const panels = [...document.querySelectorAll("[role=tabpanel]")].filter((p) => p.querySelector(".profiles"));
  if (panels.length) {
    const ROWS = 2;
    const active = { school: "", role: "" };
    const rows = new Map(panels.map((p) => [p, ROWS])); // rows shown per list
    const cols = (list) => getComputedStyle(list).gridTemplateColumns.split(" ").length || 1;
    const apply = () => {
      panels.forEach((panel) => {
        const list = panel.querySelector(".profiles");
        const limit = rows.get(panel) * cols(list);
        const matches = [...list.querySelectorAll(".profile")].filter(
          (p) => (!active.school || p.dataset.school === active.school) && (!active.role || p.dataset.role === active.role)
        );
        list.querySelectorAll(".profile").forEach((p) => (p.hidden = true));
        matches.slice(0, limit).forEach((p) => (p.hidden = false));
        const empty = panel.querySelector(".filter-empty");
        if (empty) empty.hidden = matches.length > 0;
        const btn = panel.querySelector(".load-more button");
        if (btn) {
          btn.hidden = matches.length <= limit;
          btn.querySelector(".load-more-count").textContent = `(${matches.length - limit})`;
        }
        const count = document.querySelector(`[aria-controls="${panel.id}"] .tab-count`);
        if (count) count.textContent = matches.length;
      });
    };
    panels.forEach((panel) => {
      const btn = panel.querySelector(".load-more button");
      if (btn)
        btn.addEventListener("click", () => {
          rows.set(panel, rows.get(panel) + ROWS);
          apply();
        });
    });
    document.querySelectorAll(".filters .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const group = chip.dataset.group;
        active[group] = chip.dataset.filter;
        document.querySelectorAll(`.filters .chip[data-group="${group}"]`).forEach((c) => {
          c.setAttribute("aria-pressed", String(c === chip));
        });
        panels.forEach((p) => rows.set(p, ROWS)); // new filter: back to 2 rows
        apply();
      });
    });
    // a link to a profile further down the list (e.g. #lucas-ono) opens enough rows to show it
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target && target.classList.contains("profile")) {
      const panel = target.closest("[role=tabpanel]");
      const list = panel.querySelector(".profiles");
      const i = [...list.querySelectorAll(".profile")].indexOf(target);
      rows.set(panel, Math.max(ROWS, Math.ceil((i + 1) / cols(list))));
    }
    apply();
    // a hidden list has no grid to measure: lay it out again once its tab opens
    document.querySelectorAll("[role=tab]").forEach((t) => {
      t.addEventListener("click", apply);
      t.addEventListener("keyup", apply);
    });
    if (target && target.classList.contains("profile")) target.scrollIntoView();
    let w = innerWidth;
    addEventListener("resize", () => {
      if (innerWidth !== w) (w = innerWidth), apply();
    });
  }

  // ---- Footer year ----
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // ---- Network sign-up (comunidade.html) ----
  // With data-endpoint: posts the answers and the photo to that address.
  // Without it (today): opens the visitor's email app with the profile filled in; they attach the photo there.
  const rede = document.querySelector("#form-rede");
  if (rede) {
    const foto = rede.querySelector("#r-foto");
    const preview = rede.querySelector(".foto-preview");
    const status = rede.querySelector(".form-status");
    const MAX = 5 * 1024 * 1024;
    const say = (pt, en) => {
      if (status) status.textContent = root.dataset.lang === "pt" ? pt : en;
    };
    const fotos = rede.querySelector("#r-fotos");
    if (fotos) {
      fotos.addEventListener("change", () => {
        const list = [...fotos.files];
        const pt = root.dataset.lang === "pt";
        let msg = "";
        if (list.length > 5) msg = pt ? "Escolha no máximo 5 fotos." : "Choose up to 5 photos.";
        else if (list.some((f) => !/^image\/(jpeg|png|webp)$/.test(f.type))) msg = pt ? "Use imagens JPG, PNG ou WebP." : "Use JPG, PNG or WebP images.";
        else if (list.some((f) => f.size > MAX)) msg = pt ? "Cada foto pode ter até 5 MB." : "Each photo can be up to 5 MB.";
        fotos.setCustomValidity(msg);
        if (msg) fotos.reportValidity();
      });
    }
    if (foto) {
      foto.addEventListener("change", () => {
        const file = foto.files[0];
        foto.setCustomValidity("");
        if (preview) {
          if (preview.src) URL.revokeObjectURL(preview.src);
          preview.hidden = true;
          preview.removeAttribute("src");
        }
        if (!file) return;
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
          foto.setCustomValidity(root.dataset.lang === "pt" ? "Use uma imagem JPG, PNG ou WebP." : "Use a JPG, PNG or WebP image.");
        } else if (file.size > MAX) {
          foto.setCustomValidity(root.dataset.lang === "pt" ? "A foto passa de 5 MB." : "The photo is over 5 MB.");
        }
        if (!foto.validity.valid) {
          foto.reportValidity();
          return;
        }
        if (preview) {
          preview.src = URL.createObjectURL(file);
          preview.alt = file.name;
          preview.hidden = false;
        }
      });
    }

    rede.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!rede.reportValidity()) return;
      const d = new FormData(rede);
      const pt = root.dataset.lang === "pt";
      const file = foto && foto.files[0];
      const extras = fotos ? [...fotos.files] : [];

      if (rede.dataset.endpoint) {
        const btn = rede.querySelector("[type=submit]");
        btn.disabled = true;
        say("Enviando…", "Sending…");
        try {
          const res = await fetch(rede.dataset.endpoint, { method: "POST", body: d, headers: { Accept: "application/json" } });
          if (!res.ok) throw new Error(res.status);
          rede.reset();
          if (preview) preview.hidden = true;
          say("Recebido! Obrigado. Vamos colocar seu perfil no site em breve.", "Received, thank you! We'll add your profile to the site soon.");
        } catch (err) {
          say(
            "Não deu para enviar agora. Tente de novo ou escreva para " + rede.dataset.email + ".",
            "Couldn't send right now. Try again or write to " + rede.dataset.email + "."
          );
        } finally {
          btn.disabled = false;
        }
        return;
      }

      const subject = (pt ? "Rede de brasileiros em Harvard: " : "Network of Brazilians at Harvard: ") + d.get("nome");
      const body = [
        `${pt ? "Nome" : "Name"}: ${d.get("nome")}`,
        `Email: ${d.get("email")}`,
        `${pt ? "Situação" : "Status"}: ${d.get("situacao")}`,
        `${pt ? "Tipo de programa" : "Program type"}: ${d.get("vinculo")}`,
        `${pt ? "Escola" : "School"}: ${d.get("escola")}`,
        `${pt ? "Programa e ano" : "Program and year"}: ${d.get("programa")}`,
        `${pt ? "Atuação" : "Work"}: ${d.get("faz")}`,
        `LinkedIn: ${d.get("linkedin") || "-"}`,
        `${pt ? "Sobre mim" : "About me"}: ${d.get("bio") || "-"}`,
        `${pt ? "Foto" : "Photo"}: ${file ? file.name + (pt ? " (em anexo)" : " (attached)") : "-"}`,
        `${pt ? "Fotos para o site" : "Photos for the website"}: ${extras.length ? extras.map((f) => f.name).join(", ") + (pt ? " (em anexo)" : " (attached)") : "-"}`,
        `${pt ? "Como melhorar o site" : "How to improve the website"}: ${d.get("feedback") || "-"}`,
        "",
        pt ? "Autorizo a HBASS a publicar essas informações e fotos no site." : "I allow HBASS to publish this information and these photos on the website.",
      ].join("\n");
      window.location.href = `mailto:${rede.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const names = [file, ...extras].filter(Boolean).map((f) => `"${f.name}"`).join(", ");
      if (names) {
        say(
          `Seu app de email vai abrir com tudo preenchido. Anexe ${extras.length || !file ? "as fotos" : "a foto"} ${names} e envie.`,
          `Your email app will open with everything filled in. Attach ${extras.length || !file ? "the photos" : "the photo"} ${names} and send.`
        );
      } else {
        say(
          "Obrigado! Seu app de email vai abrir com tudo preenchido. Anexe uma foto, se quiser, e envie.",
          "Thank you! Your email app will open with everything filled in. Attach a photo if you like, and send."
        );
      }
    });
  }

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
