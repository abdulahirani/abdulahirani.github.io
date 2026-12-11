# Gund Katira — Portfolio

Professional portfolio website for Gund Katira (Muhammad Naeem), developer & creator from Pakistan.

**Live site:** https://abdulahirani.github.io/
**Repo:** https://github.com/abdulahirani/abdulahirani.github.io

## What is on the site

- Hero: Gund Katira (Muhammad Naeem), Developer & Creator, Pakistan — with
  Download CV and Hire Me buttons
- About
- AI Expertise — Working with AI (AI-assisted development, AI content &
  media, AI detection / ScanDeepFake, AI workflows)
- Projects (with status badges: Live / In Review / In Progress / Completed / Ongoing)
  - NuvoraPK, ScanDeepFake (In Review, Amazon), Sudoku Daily (In Review,
    Amazon), Word Find (In Progress), Rewarder, YouTube Bulk Unsubscribe
    (Live on Firefox), Waffle — Free Ad Blocker (In Review), PlayStore ASO
    Toolkit (Completed v1.0.0), DealKaro / CouponNest (Live), GoldenWin Casino
    (Live), Paint Slide Animals, City Biz Guide, Experts Opinion, Pump and
    Lactation Guide, Small SEO Tools, Best SEO Tools, KDP Children's Books
    (4 books live), Google Maps Local Guide (Level 7)
- Services — What I Can Do for Your Company
- Company Profile section
- Skills (including AI skills: Prompt Engineering, AI-Assisted Development,
  AI Image / Video Generation, AI Content Workflows, AI Detection)
- Hire Me call-to-action, Contact, Footer
- `cv.html` — one-page CV (print / save as PDF from the browser)

## How to update it later

1. Edit `index.html` — projects live in the clearly commented
   `PROJECTS — EDIT HERE TO UPDATE THE SITE` section. Copy one
   `<article class="card">` block to add a project, or change a
   badge class/text to change a status.
2. Commit and push to `main`:
   ```bash
   cd ~/workspace/gundkatira-portfolio
   git add -A && git commit -m "Update portfolio" && git push
   ```
3. GitHub Pages rebuilds automatically (usually under a minute).
   Check https://abdulahirani.github.io/

## Moving to a subdomain later

The site uses relative links (no hardcoded domain, except the
YouTube Bulk Unsubscribe privacy-policy link, which is a real
GitHub Pages URL). To move it, point the subdomain's DNS at GitHub
Pages and add a `CNAME` file with the subdomain — no code changes
needed.
