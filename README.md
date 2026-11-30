# anshul-2010.github.io

Personal academic website of Anshul Bagaria, served by GitHub Pages at <https://anshul-2010.github.io>.

Plain HTML/CSS with no build step. Pages: `index.html` (home), `research.html` (research statement), `publications.html`, `projects.html`; design in `assets/css/style.css`.

- **Add a project:** copy any `<article class="card">` in `projects.html`. Set `id` (so `projects.html#id` opens it), `data-tags` (medical, llm, interp, vision, bio, ml) for the filters, `data-lane` (bio, vision, ml, lang) and `data-start`/`data-end` (decimal years) for the timeline. The hidden `.card-detail` is what the reading panel shows. Thumbnails are 16:10 images in `assets/img/projects/`.

- **Photo:** add `assets/img/portrait.jpg` and swap the `monogram` div in `index.html` (instructions in a comment there).
- **Links:** Google Scholar / LinkedIn placeholders are commented out in the sidebar.
- **Preview locally:** open `index.html` in a browser, or run `python -m http.server` and visit `localhost:8000`.
