import { serve } from "@hono/node-server";
import app from "./index.js";

const port = Number(process.env.PORT || 4002);
console.log(`@app/api (md2docx) listening on http://localhost:${port}`);
serve({ fetch: app.fetch, port });
