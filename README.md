# HBASS Website

Site da **HBASS (Harvard Brazilian Association of Students & Scholars)**.
It is plain HTML, CSS and JavaScript, with no build step. Portuguese is the default; the **EN** button in the menu switches to English, and the choice is remembered.

## Pages

| File             | Page                                                         |
| ---------------- | ------------------------------------------------------------ |
| `index.html`     | Início: hero, numbers, areas, mentoria, the team (links to Sobre), agenda |
| `sobre.html`     | Sobre: what we do, areas & team, partner organizations       |
| `comunidade.html` | Comunidade: Brazilians at Harvard, HBASS members or not (photo, what they do, what they study, LinkedIn) |
| `programas.html` | Programas: mentorship (what, who, timeline), mentors call, Brasil em Harvard, full agenda |
| `participe.html` | Participe: ways to join, sign-up form, contacts, FAQ         |

## Visual identity (from "HBASS 26 · Manual de ID e Modelos")

- **Colors:** only the four official ones (`css/styles.css`, top): azul céu `#00ccff`, verde alegrou `#ccff00`, verde sério `#003300`, white `#ffffff`. No black.
- **Type:** IBM Plex Mono, **Medium (500)** and **Bold (700)** only, italic allowed. No Regular or Extralight, no underline, no strikethrough. Links use a highlight bar instead of an underline.
- **Highlight blocks** (`.hl-azul`, `.hl-verde`) behind key words, as in the posts.
- **Logo:** `assets/hbass-mark.png` (header) and `assets/hbass-logo.png` (footer), extracted from the posts PDF. It is never placed on dark green, per the manual. A vector (SVG) logo from the Communications team would be sharper.
- **Symbol:** `assets/simbolo.svg` (the small flag mark), also used as the favicon.

## Images

```
assets/img/fotos/      campus photos cropped from the Instagram posts (no post text)
assets/img/time/       team cards with name and role, from the Canva file "HBASS 26 posts feed" (640×800). Only Rodrigo Gameiro has no card yet (.no-photo)
assets/img/eventos/    event posts shown when an agenda row is opened
assets/img/parceiros/  partner logos (cropped from invitations; low-res)
```

**Stock photos.** Wherever HBASS has no photo of its own yet, the site shows a free [Unsplash](https://unsplash.com/license) photo saved in `assets/img/stock/`. Files named `slide-*` are the slideshow (campus, formal party, talks, networking, classes). The others appear in cells, gallery tiles and agenda rows. Every spot always has a photo, never an empty frame. To swap one for a real HBASS photo, change its `src`:

```html
<img src="assets/img/fotos/new-photo.jpg" alt="" />
```

**Slideshow.** Each `<figure class="slide">` in `index.html` is one slide. Slides change on their own every 5 seconds, with no controls. Use wide (landscape) photos at least 1920 px wide. The text sits on the left, so keep the subject on the right.

**Partner logos** (Sobre → Parcerias) keep their original colors and sit in a carousel: the ← → arrows move one partner at a time (`.logos` in `styles.css`, "Carousel" in `js/main.js`). Order: DRCLAS, Brazil Caucus, LAPA, Lemann, Estudar, Territorio (MIT). The DRCLAS, Lemann and Territorio logos load from their own websites; the others are in `assets/img/parceiros/`. To add a partner, copy one `<li>`.

**People.** The team (Sobre) and the profiles (Comunidade) come from the 2026–27 team table. To add a photo, replace `<div class="media no-photo" …></div>` with `<div class="media"><img src="assets/img/time/name.jpg" alt="Name" /></div>`.

**+ / ×.** Team areas (Sobre) and agenda rows (Início, Programas) open with the + button. Each button's `aria-controls` must match its panel's `id`.

## Editing text (PT + EN)

Every piece of text exists twice:

```html
<span class="pt">Programas</span><span class="en">Programs</span>
```

Edit both. Spots that change each term are marked with `<!-- EDIT -->` (team, mentorship dates, agenda).

## Open in VS Code

1. Open the `HBASS Website` folder (or `HBASS Website.code-workspace`).
2. Install the recommended **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.

## To confirm before publishing

- [ ] Team: names, roles and schools come from the 2026–27 team table. Rodrigo Gameiro has no 2026–27 Canva card. Fernanda Mariano is "Co-head" on the site and "Head de Comunicação" on the Canva card: confirm which is right.
- [ ] Both forms (`#form-rede` on Comunidade, `#form-participe` on Participe) send to `matheus.burity1@gmail.com` (`data-email`). The addresses shown on the pages are unchanged.
- [ ] `harvard.hbass@gmail.com` (general email) comes from a Harvard listing. `mentoria.hbass@gmail.com` comes from the manual.
- [ ] Agenda years were inferred from the posts (e.g. Reunião geral 17.10 → 2026, Friendsgiving 27.11 → 2025).
- [ ] Partner logos: Brazil Caucus and LAPA are cropped from invitations (low-res; the Caucus keeps its white background). Ask partners for official files. Confirm the DRCLAS and Territorio (MIT) partnerships and their descriptions.
- [ ] Confirm that Fundação Lemann is a partner, and check the description written for it (Sobre → Parcerias).
- [ ] Comunidade photos come from the team's Google Drive folder (cropped 4:5 into `assets/img/comunidade/`); Matheus uses his portfolio photo. Rodrigo Gameiro and Lucas Moreno have no photo yet.
- [ ] Comunidade: only Mariana's profile has real text. Replace the lorem ipsum. LinkedIn links point to the HBASS page for now; swap in each person's profile.
- [ ] Comunidade: the Alumni tab has 8 placeholder profiles ("Nome Sobrenome", 20XX). The "Entre para a rede" form (#entrar) opens an email to matheus.burity1@gmail.com with the profile; add each new person by copying a profile.
- [ ] Comunidade filters: each profile has `data-school` (college, hks, hbs, gsd, hls, hms, hsph, hgse, gsas) and `data-role` (undergrad, graduate, researcher, professor). Roles were guessed (Harvard College = undergrad, everyone else = graduate student): confirm them. Nobody is tagged researcher or professor yet, so those filters show "Ninguém com esses filtros".
- [ ] Home: replace the **X** in "X alunos impactados" with the real number.
- [ ] Replace the Unsplash stock photos with HBASS event photos as they become available.
- [ ] "Entre para a rede" (Comunidade) has a photo field. Without a backend the photo cannot travel in the email link: the visitor attaches it in their email app. To receive it directly, put a form service address that accepts files in `data-endpoint` on `#form-rede`; the form then posts everything, photo included. A Google Form with the same questions, photo upload and site feedback exists in the Drive folder GSD/HBASS ("HBASS · Rede de brasileiros em Harvard"); it is published (Dec 14, 2026) but not linked from the site yet. Its questions use the same names as the site form: Tipo de programa, Escola, Programa e ano, Atuação.
- [ ] Sign-up form: there is no backend, so it opens the visitor's email app. To use a Microsoft/Google Form, replace the form with a link or button to it.
