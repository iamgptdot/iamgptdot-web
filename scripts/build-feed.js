import { writeFileSync } from "node:fs";
import { articles } from "../articles.js";
import { posts } from "../journal.js";
import { buildFeed } from "./feed.js";

writeFileSync("dist/feed.xml", buildFeed(posts, articles));
