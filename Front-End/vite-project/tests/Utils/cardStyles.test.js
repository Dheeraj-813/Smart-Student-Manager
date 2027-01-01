
import {
  cardBaseClasses,
  chartCardClasses,
  tableCardClasses,
} from "../../src/Utils/cardStyles";

describe("cardStyles Utility", () => {
  it("should export cardBaseClasses", () => {
    expect(cardBaseClasses).toBeDefined();
    expect(typeof cardBaseClasses).toBe("string");
  });

  it("should contain the base card styling classes", () => {
    expect(cardBaseClasses).toContain("bg-[var(--color-surface)]");
    expect(cardBaseClasses).toContain("border");
    expect(cardBaseClasses).toContain("shadow-md");
    expect(cardBaseClasses).toContain("rounded-xl");
  });

  it("should contain hover and transition effects", () => {
    expect(cardBaseClasses).toContain("transition-all");
    expect(cardBaseClasses).toContain("duration-300");
    expect(cardBaseClasses).toContain("hover:shadow-xl");
    expect(cardBaseClasses).toContain("hover:-translate-y-1");
    expect(cardBaseClasses).toContain("hover:border-[var(--color-accent)]");
  });

  it("should export chartCardClasses", () => {
    expect(chartCardClasses).toBeDefined();
    expect(typeof chartCardClasses).toBe("string");
  });

  it("should contain the expected chart card styling classes", () => {
    expect(chartCardClasses).toContain("bg-[var(--color-surface)]");
    expect(chartCardClasses).toContain("border");
    expect(chartCardClasses).toContain("shadow-md");
    expect(chartCardClasses).toContain("rounded-xl");
    expect(chartCardClasses).toContain("transition-all");
    expect(chartCardClasses).toContain("hover:shadow-xl");
    expect(chartCardClasses).toContain("hover:border-[var(--color-accent)]");
  });

  it("should export tableCardClasses", () => {
    expect(tableCardClasses).toBeDefined();
    expect(typeof tableCardClasses).toBe("string");
  });

  it("should contain the expected table card styling classes", () => {
    expect(tableCardClasses).toContain("bg-[var(--color-surface)]");
    expect(tableCardClasses).toContain("border");
    expect(tableCardClasses).toContain("shadow-md");
    expect(tableCardClasses).toContain("rounded-xl");
  });

  it("should not contain hover effects in tableCardClasses", () => {
    expect(tableCardClasses).not.toContain("hover:");
  });
});
