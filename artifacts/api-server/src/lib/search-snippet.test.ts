import { describe, expect, it } from "vitest";
import { trimHighlight } from "./search-snippet";

describe("trimHighlight", () => {
  it("keeps a whole phrase match together even near the end of a long passage", () => {
    const lead = "I have long held this opinion, ".repeat(10);
    const input = `${lead}until <mark>Ben</mark> <mark>Zoma</mark> interpreted it.`;
    const out = trimHighlight(input);
    expect(out).toContain("<mark>Ben</mark> <mark>Zoma</mark>");
    expect(out.startsWith("… ")).toBe(true);
    expect(out.endsWith("interpreted it.")).toBe(true);
  });

  it("returns short passages unchanged", () => {
    const input = "<mark>Ben</mark> <mark>Zoma</mark> derived it.";
    expect(trimHighlight(input)).toBe(input);
  });

  it("trims long text after the match at a word boundary", () => {
    const input = `<mark>ben</mark> <mark>Zoma</mark> says ${"word ".repeat(100)}end`;
    const out = trimHighlight(input, 100, 50);
    expect(out.startsWith("<mark>ben</mark> <mark>Zoma</mark> says")).toBe(true);
    expect(out.endsWith("word …")).toBe(true);
  });

  it("leaves a passage with no match as it is", () => {
    expect(trimHighlight("no match here")).toBe("no match here");
  });
});
