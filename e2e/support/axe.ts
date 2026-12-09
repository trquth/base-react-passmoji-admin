import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** A known violation that does not fail the scan, with why it is accepted */
interface AxeException {
  rule: string;
  /** Matched against the violating node's selector */
  selector: string;
  reason: string;
}

/** Keep this list short; each entry needs a reason and should be fixed in the page when it can be. */
export const AXE_EXCEPTIONS: AxeException[] = [];

const allowed = (rule: string, target: string) => AXE_EXCEPTIONS.some((e) => e.rule === rule && target.includes(e.selector));

/** Runs axe on the page and fails on serious or critical violations that are not listed exceptions */
export async function expectNoSeriousA11yIssues(page: Page, name: string): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const problems = results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .flatMap((v) => v.nodes.map((n) => ({ rule: v.id, impact: v.impact, target: n.target.join(" "), help: v.help })))
    .filter((p) => !allowed(p.rule, p.target));
  expect(problems.map((p) => `${p.rule} (${p.impact}) on ${p.target}: ${p.help}`), `Accessibility issues on ${name}`).toEqual([]);
}
