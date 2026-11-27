import { render } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { ShareButton } from "./share-button";

describe("ShareButton a11y", () => {
  it("has no axe violations", async () => {
    const { container } = render(<ShareButton />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
