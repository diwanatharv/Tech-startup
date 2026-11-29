import type { CSSProperties } from "react";

const COLS = 12;
const ROWS = 5;
const EMPTY = 3; // the last cells stay free: a real plan rarely fills the floor
const STEP_S = 0.055;

// Item colours, as the calculator paints SKUs. Data, not chrome.
const SKUS = [
  { from: 0, colour: "#56B4E9" }, // token-literal-ok
  { from: 5, colour: "#E69F00" }, // token-literal-ok
  { from: 9, colour: "#CC79A7" }, // token-literal-ok
];

function skuFor(col: number): string {
  return [...SKUS].reverse().find((s) => col >= s.from)!.colour;
}

/**
 * A top-down load plan drawn as keycaps. Cartons light from the door end,
 * flash lime as they land ("now"), settle into their SKU colour, then the
 * plan clears and loads again. Static and fully lit under reduced motion.
 */
export function HeroLoadGrid() {
  const total = COLS * ROWS;
  const filled = total - EMPTY;
  const cells = [];
  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < ROWS; row++) {
      const order = col * ROWS + row;
      const lit = order < filled;
      const style = {
        gridColumn: col + 1,
        gridRow: row + 1,
        "--c": skuFor(col),
        "--d": `${(order * STEP_S).toFixed(3)}s`,
      } as CSSProperties;
      cells.push(
        <span
          key={order}
          style={style}
          className={lit ? "keycap-cell key-load" : "keycap-cell bg-plum"}
        />,
      );
    }
  }

  return (
    <figure className="rounded-xl bg-surface p-5 rise" style={{ "--d": "0.12s" } as CSSProperties}>
      <figcaption className="flex items-center justify-between gap-3">
        <span className="flex flex-col gap-px">
          <span className="text-[13.5px] font-bold text-milk">40 ft high cube</span>
          <span className="text-[12px] font-semibold text-lilac">Loading from the door</span>
        </span>
        <span className="h-[22px] px-[9px] inline-flex items-center rounded-chip bg-lilac text-on-accent text-[11.5px] font-semibold">
          Top view
        </span>
      </figcaption>

      <div className="mt-4 flex gap-2.5">
        <div className="flex flex-col items-center gap-1.5" aria-hidden>
          <span className="flex-1 w-1.5 rounded-chip bg-lime" />
          <span className="text-[10px] font-semibold text-lilac-text [writing-mode:vertical-rl] rotate-180">
            Door
          </span>
        </div>
        <div
          role="img"
          aria-label={`Top-down plan: ${filled} cartons in three item colours fill ${Math.round((filled / total) * 100)} % of the floor, loaded from the door.`}
          className="flex-1 grid gap-[3px] sm:gap-1 rounded-panel bg-paper p-2"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {cells}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-[12px] font-medium text-lilac tabular">
        <span>
          <span className="font-bold text-milk">{filled}</span> cartons, layer 1
        </span>
        <span>
          <span className="font-bold text-milk">{Math.round((filled / total) * 100)} %</span> of the floor
        </span>
      </div>
    </figure>
  );
}
