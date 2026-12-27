// `npm run fetch-applications`: fetches each pinned application document before the build.
import { fetchApplications } from "./lib/applications.mjs";

try {
  console.log(`fetch-applications: ${await fetchApplications()} document(s).`);
} catch (error) {
  console.error(`fetch-applications: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
}
