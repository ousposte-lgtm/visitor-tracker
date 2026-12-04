VERCEL VISITOR TRACKER

This version is for Vercel (Node.js Functions) and Supabase Postgres.
It is not PHP. Do not put the Supabase service-role key in browser code.

DEPLOY:
1. Create a Supabase project, or install Supabase from the Vercel Marketplace.
2. In Supabase SQL Editor, run the contents of supabase.sql.
3. Upload this folder to a GitHub repository.
4. In Vercel, choose Add New > Project and import the GitHub repository.
5. In Vercel Project > Settings > Environment Variables, add:
   SUPABASE_URL = your Supabase project URL
   SUPABASE_SERVICE_ROLE_KEY = your Supabase service_role/secret key
   ADMIN_PASSWORD = a long, unique dashboard password
6. Redeploy the project after adding environment variables.
7. Open the deployed domain. Dashboard is at /admin.html.

PRIVACY / SECURITY:
- The homepage shows a privacy notice. Adapt it to your actual purposes and applicable privacy law.
- IP addresses can be personal data. Limit access and retention; do not expose visitor logs publicly.
- The service role key must remain server-side as an environment variable.
- The dashboard password is a simple shared-password gate; use a strong secret and consider proper authentication/rate limiting for production.
- The dashboard displays IP and browser user-agent only. It does not identify a person's real name or exact home address.
- Vercel's ipAddress helper reads the request IP from Vercel's request headers.


FIXED VERSION NOTES:
- API files must be placed in the /api folder as api/visit.js and api/visitors.js.
- This version uses standard Vercel Node.js request/response handling.
- Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and ADMIN_PASSWORD in Vercel Environment Variables.
- Redeploy after changing environment variables or source files.
