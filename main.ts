// Entry program for boost-x-daily-20261207-2000 (Node 22, standard library only).
//
// The entry itself is the set of X posts named in POSTS.json. This program
// guards that manifest before handing it to the house: it parses every
// address strictly, confirms the list names 1-4 distinct posts from a single
// account, and only then copies the manifest byte-for-byte into the output
// directory. Any defect stops the run with a non-zero exit and a reason on
// stderr, so a malformed list can never slip through as a silent success.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HOSTS = new Set(["x.com", "www.x.com", "twitter.com", "www.twitter.com"]);
const PATH_WORDS = new Set([
  "home", "explore", "notifications", "messages", "search", "settings",
  "i", "web", "compose", "login", "signup",
]);
const HANDLE_SHAPE = /^[A-Za-z0-9_]{1,15}$/;
const ID_SHAPE = /^[0-9]+$/;
// X snowflake ids pack a millisecond timestamp above bit 22, counted from
// 2010-11-04T01:42:54.657Z. A plausible post id decodes inside 2020..2035;
// the bounds are fixed constants, so the check needs no wall clock.
const SNOWFLAKE_EPOCH_MS = 1288834974657n;
const EARLIEST_MS = 1577836800000n; // 2020-01-01T00:00:00Z
const LATEST_MS = 2051222400000n; // 2035-01-01T00:00:00Z

function fail(reason) {
  process.stderr.write(`POSTS.json rejected: ${reason}\n`);
  process.exit(1);
}

function snowflakeMillis(id) {
  return (id >> 22n) + SNOWFLAKE_EPOCH_MS;
}

function parsePostAddress(raw, slot) {
  const where = `posts[${slot}]`;
  if (typeof raw !== "string") fail(`${where} must be a string`);
  if (raw.trim() !== raw || raw === "") fail(`${where} is blank or padded`);
  let url;
  try {
    url = new URL(raw);
  } catch {
    fail(`${where} is not a URL: ${raw}`);
  }
  if (url.protocol !== "https:") fail(`${where} must use https`);
  if (!HOSTS.has(url.hostname)) fail(`${where} host is not X: ${url.hostname}`);
  if (url.search !== "" || url.hash !== "") {
    fail(`${where} must be a bare post address, without query or fragment`);
  }
  const segments = url.pathname.split("/").filter((part) => part !== "");
  if (segments.length !== 3 || segments[1] !== "status") {
    fail(`${where} path is not /<handle>/status/<id>`);
  }
  const handle = segments[0];
  const idText = segments[2];
  if (!HANDLE_SHAPE.test(handle) || !/[A-Za-z0-9]/.test(handle)) {
    fail(`${where} handle is malformed: ${handle}`);
  }
  if (PATH_WORDS.has(handle.toLowerCase())) {
    fail(`${where} uses the reserved path word "${handle}" as a handle`);
  }
  if (!ID_SHAPE.test(idText)) fail(`${where} id is not numeric: ${idText}`);
  const id = BigInt(idText);
  if (id.toString() !== idText) fail(`${where} id is not canonical: ${idText}`);
  const millis = snowflakeMillis(id);
  if (millis < EARLIEST_MS || millis > LATEST_MS) {
    fail(`${where} id decodes outside the plausible post window: ${idText}`);
  }
  return { handle: handle.toLowerCase(), idText };
}

function readManifest(file) {
  let raw;
  try {
    raw = readFileSync(file);
  } catch (err) {
    fail(`cannot read ${file} (${err.code ?? err.message})`);
  }
  let data;
  try {
    data = JSON.parse(raw.toString("utf8"));
  } catch {
    fail("POSTS.json is not valid JSON");
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    fail("POSTS.json must contain a JSON object");
  }
  if (!Array.isArray(data.posts)) fail('POSTS.json needs a "posts" array');
  if (data.posts.length < 1 || data.posts.length > 4) {
    fail(`posts must name 1 to 4 addresses, found ${data.posts.length}`);
  }
  return { raw, posts: data.posts };
}

function auditManifest(posts) {
  const parsed = posts.map((value, slot) => parsePostAddress(value, slot));
  const authors = new Set(parsed.map((p) => p.handle));
  if (authors.size !== 1) {
    fail(`posts span ${authors.size} accounts, expected exactly one`);
  }
  const ids = parsed.map((p) => p.idText);
  if (new Set(ids).size !== ids.length) fail("the same post id appears twice");
  return parsed[0].handle;
}

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const { raw, posts } = readManifest(join(botDir, "POSTS.json"));
const author = auditManifest(posts);
// Copy the manifest exactly as committed; the house reads those bytes.
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);
console.log(`ok: ${posts.length} post(s) by @${author} written to ${join(outputDir, "POSTS.json")}`);
