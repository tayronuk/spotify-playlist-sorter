import assert from "node:assert/strict";
import { test } from "node:test";
import { sortTracks } from "../lib/sort";
import { planMoves } from "../lib/reorder";
import type { TrackWithFeatures } from "../types/index";

const track = (name: string, ms?: number): TrackWithFeatures => ({
  track: { id: name, uri: `spotify:track:${name}`, name, duration_ms: ms },
  audioFeatures: null,
  addedAt: null,
});
const names = (list: TrackWithFeatures[]) => list.map((t) => t.track.name);

function apply(current: string[], target: string[]): string[] {
  const list = [...current];
  for (const { from, to } of planMoves(current, target)) {
    list.splice(to, 0, ...list.splice(from, 1));
  }
  return list;
}

test("sorts text and numbers in both directions", () => {
  const list = [track("b", 10), track("a", 100), track("c", 9)];
  assert.deepEqual(names(sortTracks(list, "title", "low_to_high")), ["a", "b", "c"]);
  assert.deepEqual(names(sortTracks(list, "duration", "high_to_low")), ["a", "b", "c"]);
});

test("tracks without a value stay last in both directions", () => {
  const list = [track("x"), track("a", 1), track("b", 2)];
  assert.equal(names(sortTracks(list, "duration", "low_to_high"))[2], "x");
  assert.equal(names(sortTracks(list, "duration", "high_to_low"))[2], "x");
});

test("moves keep local files and duplicates", () => {
  const current = ["c", "local", "a", "b", "a"];
  assert.deepEqual(apply(current, ["a", "a", "b", "c"]), ["a", "a", "b", "c", "local"]);
});

test("a sorted playlist needs no moves", () => {
  assert.deepEqual(planMoves(["a", "b"], ["a", "b"]), []);
});

test("stops when the playlist changed in the meantime", () => {
  assert.throws(() => planMoves(["a"], ["a", "b"]), /changed/);
});
