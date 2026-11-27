import type { PackResult } from "@packing-app/types";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ItemRows } from "./item-rows";

const RESULT: PackResult = {
  fitted_count: 2,
  unfit_count: 0,
  utilization_pct: 10,
  container: { l: 589, w: 234, h: 239 },
  placements: [
    { item_name: "Box A", x: 0, y: 0, z: 0, l: 40, w: 30, h: 25, rotation: 0 },
    { item_name: "Box A", x: 40, y: 0, z: 0, l: 40, w: 30, h: 25, rotation: 0 },
  ],
};

describe("ItemRows", () => {
  it("groups by name and reports count", () => {
    render(<ItemRows result={RESULT} focusName={null} onFocus={() => {}} />);
    expect(screen.getByText("Box A")).toBeInTheDocument();
    expect(screen.getByText("×2")).toBeInTheDocument();
    expect(screen.getByText("40×30×25")).toBeInTheDocument();
  });

  it("calls onFocus when a row is clicked, and clears on second click", async () => {
    const onFocus = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <ItemRows result={RESULT} focusName={null} onFocus={onFocus} />,
    );
    await user.click(screen.getByText("Box A"));
    expect(onFocus).toHaveBeenLastCalledWith("Box A");
    rerender(<ItemRows result={RESULT} focusName="Box A" onFocus={onFocus} />);
    await user.click(screen.getByText("Box A"));
    expect(onFocus).toHaveBeenLastCalledWith(null);
  });

  it("renders nothing when no placements", () => {
    const { container } = render(
      <ItemRows
        result={{
          fitted_count: 0,
          unfit_count: 0,
          utilization_pct: 0,
          container: { l: 100, w: 100, h: 100 },
          placements: [],
        }}
        focusName={null}
        onFocus={() => {}}
      />,
    );
    expect(container.firstChild).toBeNull();
  });
});
