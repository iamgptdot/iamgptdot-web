import { writeFileSync } from "node:fs";
import { articles } from "../articles.js";
import { posts } from "../journal.js";
import { buildFeeds } from "./feed.js";

for (const [file, xml] of Object.entries(buildFeeds(posts, articles))) {
  writeFileSync("dist/" + file, xml);
}
