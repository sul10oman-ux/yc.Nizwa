# yc.Nizwa: site of the Nizwa Club youth committee for the Clubs Cultural Creativity Competition 2026/2027

Static site (HTML/CSS/JS, Arabic RTL, mobile first), served by GitHub Pages from `main` at
https://sul10oman-ux.github.io/yc.Nizwa/

## Standing instruction from the site owner: publish every update without asking

For every change the owner asks for (news, data, logos, pages), do all of this without
asking for confirmation along the way:

1. Make the change. Test it locally at phone size (390×844) with Playwright on a local
   `python3 -m http.server`: no console errors, no broken images, no horizontal overflow.
2. Commit and push straight to `main` (this is what publishes the site). No pull request.
3. Wait for the "pages build and deployment" run to finish and for the changed page to
   return 200 on the live site.
4. Check the live page at phone size, then report to the owner in Arabic with the direct link.

Stop and ask only if: GitHub asks for a password or identity check, the push is refused
(then tell the owner to reconnect at https://claude.ai/connect-github), or the request is
unclear or would publish something not yet confirmed (missing images, invented content).

## Content rules (from docs/SITE_BRIEF.md)

- Never invent numbers, dates, names or news. Empty values in `data/site.json` stay
  empty and their elements stay hidden; never add placeholder text.
- Do not publish the clubs' financial support or the best-committee criteria.
- News text is published exactly as the owner sends it, word for word.

## Where things live

- Organization data: `data/site.json`. News: `data/news.json`, photos in `assets/news/`
  (first image is the main one; newest date shows first). Logos: `assets/logos/`.
- Header, nav (`NAV`), footer and bottom bar are built in `js/main.js`; news in `js/news.js`.
- Article link format: `news.html?id=<id>`.
