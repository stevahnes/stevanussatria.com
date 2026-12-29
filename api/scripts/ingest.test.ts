import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import test from "node:test";
import {
  buildContext,
  buildFlightSection,
  collectSourceFiles,
  parseFlightRows,
  renderContextFile,
  sourceHash,
} from "./ingest";
import { SITE_CONTEXT, SITE_CONTEXT_SOURCE_HASH } from "../src/context";

const docsDir = path.join(__dirname, "../../frontend/docs");

test("parseFlightRows extracts and sorts flight rows", () => {
  const rows = parseFlightRows(
    '["2027-01-01", "15:00:00", "SIN", "ICN", "TW162", "TW"],\n["2026-09-15", "10:35:00", "MAN", "SIN", "SQ301", "SQ"],',
  );
  assert.equal(rows.length, 2);
  assert.equal(rows[0].flightNumber, "SQ301");
  assert.equal(rows[1].destination, "ICN");
});

test("flight section lists every row with stats, nothing summarised away", () => {
  const section = buildFlightSection(
    '["2027-01-01", "15:00:00", "SIN", "ICN", "TW162", "TW"],\n["2027-01-18", "14:20:00", "SIN", "SFO", "UA28", "UA"],',
  );
  assert.match(section, /dataset holds 2 flights from 2027-01-01 to 2027-01-18/);
  assert.match(section, /Rows dated after today are upcoming, not yet flown/);
  assert.match(section, /- 2027-01-01 15:00:00 UTC SIN -> ICN TW162/);
  assert.match(section, /- 2027-01-18 14:20:00 UTC SIN -> SFO UA28/);
});

test("committed context is fresh: regenerating from site content is a no-op", async () => {
  const sources = await collectSourceFiles(docsDir);
  assert.equal(sourceHash(sources), SITE_CONTEXT_SOURCE_HASH);
  const committed = fs.readFileSync(
    path.join(__dirname, "../src/context.ts"),
    "utf-8",
  );
  assert.equal(
    committed,
    renderContextFile(buildContext(sources), sourceHash(sources)),
  );
});

test("context carries the latest and upcoming flights", () => {
  for (const needle of [
    "TW162",
    "KE1127",
    "TW165",
    "2027-01-18",
    "SIN -> SFO UA28",
    "SFO -> SIN UA1",
    "SFO -> SEA UA2192",
    "SEA -> SFO UA2016",
    "2026-09-15",
    "MAN -> SIN SQ301",
  ]) {
    assert.ok(SITE_CONTEXT.includes(needle), `context missing ${needle}`);
  }
});
