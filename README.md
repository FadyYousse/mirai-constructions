# MIRAI Constructions

Marketing website for a general contractor in Gilbert, AZ.
Hand-coded in plain HTML, CSS, and JavaScript — no framework, no template.

## Pages

- Home, About, Contact, Careers, Blog, Privacy Policy
- Services: Residential, Commercial, Multifamily, ADU, Design-Build
- Projects gallery

## Structure

```
css/          modular stylesheets (variables, reset, base, layout, components, etc.)
js/           one file per feature (nav, gallery, project filter, form, counters, etc.)
services/    per-service landing pages
blog/        blog posts
assets/      images and icons
```

## Running locally

Just open `index.html`, or serve the folder:

```
python -m http.server 8000
```

then visit http://localhost:8000

## Deploy

Netlify. Drop the folder in, or point it at this repo.
