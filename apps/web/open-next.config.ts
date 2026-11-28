// OpenNext adapter config for Cloudflare Workers.
// Docs: https://opennext.js.org/cloudflare
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
  // No incremental cache for Phase A — the free tool has no DB.
});
