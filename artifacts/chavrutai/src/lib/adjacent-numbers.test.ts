import { describe, expect, it } from "vitest";
import { replaceTerms } from "@workspace/text-processing";

// Separate number words that sit next to each other must not be added
// together (Arakhin 9a: "seven thirty-day months" became "37-day months").
describe("adjacent separate numbers", () => {
  it.each([
    // Side-by-side count + hyphenated measure: keep the count in words.
    ["only seven thirty-day months", "only seven 30-day months"],
    ["four twelve-hour periods", "four 12-hour periods"],
    ["seven one-year-old lambs", "seven one-year-old lambs"],
    ["for three twenty-four hour periods", "for three 24 hour periods"],
    // Ranges and pairs joined by "and": convert each, never sum.
    ["between the ages of twenty and sixty", "between the ages of 20 and 60"],
    ["between four and ten cubits wide", "between 4 and 10 cubits wide"],
    ["six and six", "6 and 6"],
    ["at eleven and twelve years", "at 11 and 12 years"],
    ["the ages of twelve and twelve and a half", "the ages of 12 and 12½"],
    // Standalone one/two stay in words, so the whole pair stays in words.
    ["between two and three emissions", "between two and three emissions"],
    ["One; one and one; one and two", "One; one and one; one and two"],
  ])("%s → %s", (source, expected) => {
    expect(replaceTerms(source)).toBe(expected);
  });

  it.each([
    // Real compound numbers still convert.
    ["thirty-seven days", "37 days"],
    ["seven and thirty years", "37 years"],
    ["three hundred and eighteen men", "318 men"],
    ["two thousand and twenty-eight", "2,028"],
    ["a hundred and twenty", "120"],
  ])("still converts %s", (source, expected) => {
    expect(replaceTerms(source)).toBe(expected);
  });
});

describe("hyphenated compound ordinals", () => {
  it.each([
    ["in the fifty-first year", "in the 51st year"],
    ["on the sixty-third day", "on the 63rd day"],
    ["the seventy-second day", "the 72nd day"],
    ["until the forty-eighth day", "until the 48th day"],
    ["on the seventy-fourth day", "on the 74th day"],
    ["water less one sixty-fourth of a log", "water less 1/64th of a log"],
    ["close to one forty-ninth of the total", "close to 1/49th of the total"],
  ])("%s → %s", (source, expected) => {
    expect(replaceTerms(source)).toBe(expected);
  });
});
