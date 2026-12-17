# Older HTML prototype

These pages and scripts are the earlier login and CRUD demo. They are kept together for reference while the Spark
dashboard is being adapted. The Vercel site is built from `landing-page/`, not from this folder.

The landing page's demo login uses a deployed copy of `login-process.js` in `landing-page/public/`, and routes both
roles to the Spark Admin dashboard in `landing-page/public/dashboard/`. Keep the script copy synchronized when
changing this prototype. This client-side role switch does not verify passwords and is for demonstration only, not
production authentication.
