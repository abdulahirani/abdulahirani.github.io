# Gund Katira — Portfolio

Professional portfolio website for Gund Katira (Muhammad Naeem), developer & creator from Pakistan.

**Live site:** https://abdulahirani.github.io/
**Repo:** https://github.com/abdulahirani/abdulahirani.github.io

## What is on the site

- Hero: Gund Katira (Muhammad Naeem), Developer & Creator, Pakistan
- About
- Projects (with status badges: Live / In Review / In Progress / Completed / Ongoing)
  - NuvoraPK, Rewarder, YouTube Bulk Unsubscribe, Paint Slide Animals,
    ScanDeepFake, City Biz Guide, Experts Opinion, KDP Children's Books,
    Google Maps Local Guide
- Company Profile section
- Skills, Contact, Footer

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
