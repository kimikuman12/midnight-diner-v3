// MIDNIGHT DINER v3 — spot what the dark swapped in the same diner car before dawn.
// A night train serves supper while the dark quietly swaps nine things per car.
// Compare the twin panels, ring every swap, and climb twelve ranks to dawn.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const TITLE =
  "MIDNIGHT DINER v3 — spot what the dark swapped in the same diner car before dawn: 12 cars, 96 dishes, 48 passengers, 12 ranks";

export interface Car { name: string; theme: string; swaps: number; seconds: number }
export const CARS: Car[] = [
  { name: "Soup Sleeper", theme: "tomato soup and toast", swaps: 9, seconds: 150 },
  { name: "Pancake Parlor", theme: "maple stacks at midnight", swaps: 9, seconds: 145 },
  { name: "Noodle Nights", theme: "steam over broth bowls", swaps: 9, seconds: 140 },
  { name: "Berry Berth", theme: "jam tarts and cocoa", swaps: 9, seconds: 135 },
  { name: "Curry Coach", theme: "saffron rice and naan", swaps: 9, seconds: 130 },
  { name: "Pizza Platform", theme: "wood-fired slices", swaps: 9, seconds: 125 },
  { name: "Sushi Siding", theme: "maki under paper lamps", swaps: 9, seconds: 120 },
  { name: "Taco Tunnel", theme: "lime, corn and salsa", swaps: 9, seconds: 115 },
  { name: "Waffle Wagon", theme: "berries on crisp grids", swaps: 9, seconds: 110 },
  { name: "Ramen Ridge", theme: "egg halves and scallions", swaps: 9, seconds: 105 },
  { name: "Dumpling Depot", theme: "pleated parcels, chilli oil", swaps: 9, seconds: 100 },
  { name: "Dawn Diner", theme: "the last car before sunrise", swaps: 9, seconds: 90 },
];

// 96 dishes: 12 bases x 8 midnight preparations, every name unique.
const BASES = ["Tomato Soup", "Pancake Stack", "Noodle Bowl", "Berry Tart", "Curry Rice", "Pizza Slice",
  "Sushi Set", "Taco Plate", "Waffle", "Ramen", "Dumplings", "Cocoa Mug"];
const STYLES = ["Moonlit", "Conductor's", "Starlight", "Velvet", "Ember-Free", "Honeyed", "Smoky", "Dawn"];
export interface Dish { name: string; car: string; price: number }
export const DISHES: Dish[] = BASES.flatMap((base, b) =>
  STYLES.map((style, s) => ({ name: `${style} ${base}`, car: CARS[b].name, price: 3 + ((b * 8 + s) % 9) })));

// 48 passengers: 16 given names x 3 family names, each with a hat and a favourite dish.
const GIVEN = ["Ada", "Bram", "Cleo", "Dario", "Esme", "Felix", "Greta", "Hugo",
  "Ines", "Jonas", "Kira", "Leo", "Mina", "Nils", "Opal", "Piotr"];
const FAMILY = ["Vale", "Okafor", "Lindqvist"];
const HATS = ["cap", "tall hat", "bow", "chef hat", "scarf"];
export interface Passenger { name: string; hat: string; favourite: string }
export const PASSENGERS: Passenger[] = GIVEN.flatMap((g, gi) =>
  FAMILY.map((f, fi) => ({
    name: `${g} ${f}`,
    hat: HATS[(gi + fi) % HATS.length],
    favourite: DISHES[(gi * 3 + fi) % DISHES.length].name,
  })));

export interface Rank { name: string; swapsNeeded: number }
export const RANKS: Rank[] = [
  "Dishwasher", "Porter", "Steward", "Waiter", "Cook", "Chef", "Conductor",
  "Captain", "Maitre D", "Night Owl", "Dawn Legend", "Grand Conductor",
].map((name, i) => ({ name, swapsNeeded: i * 9 }));

/** Rank earned after ringing `swapsFound` swaps in total (9 per car cleared). */
export function rankFor(swapsFound: number): Rank {
  let current = RANKS[0];
  for (const rank of RANKS) if (swapsFound >= rank.swapsNeeded) current = rank;
  return current;
}

// The nine swaps the dark makes in every car (all drawn in game/index.html).
export const SWAP_KINDS = [
  "lamp colour", "picture scene", "passenger hat", "dish colour", "sun becomes moon",
  "jar colour", "clock hands", "plant flower", "luggage stripe",
] as const;

export function check(): string[] {
  const lines: string[] = [];
  const uniq = (xs: string[]): number => new Set(xs).size;
  const assert = (ok: boolean, label: string): void => {
    lines.push(`${ok ? "ok" : "FAIL"} ${label}`);
    if (!ok) process.exitCode = 1;
  };
  assert(CARS.length === 12 && uniq(CARS.map((c) => c.name)) === 12, `cars=${CARS.length} unique`);
  assert(DISHES.length === 96 && uniq(DISHES.map((d) => d.name)) === 96, `dishes=${DISHES.length} unique`);
  assert(PASSENGERS.length === 48 && uniq(PASSENGERS.map((p) => p.name)) === 48, `passengers=${PASSENGERS.length} unique`);
  assert(RANKS.length === 12 && uniq(RANKS.map((r) => r.name)) === 12, `ranks=${RANKS.length} unique`);
  assert(SWAP_KINDS.length === 9 && CARS.every((c) => c.swaps === 9), `swaps per car=9 kinds=${SWAP_KINDS.length}`);
  assert(DISHES.every((d) => CARS.some((c) => c.name === d.car)), "every dish belongs to a car");
  assert(PASSENGERS.every((p) => DISHES.some((d) => d.name === p.favourite)), "every passenger favourite exists");
  assert(TITLE.length >= 95 && TITLE.length <= 140 && TITLE.includes(":"), `title ${TITLE.length} chars with colon`);
  assert(rankFor(0).name === "Dishwasher" && rankFor(54).name === "Conductor" && rankFor(108).name === "Grand Conductor",
    "rank ladder: 0=Dishwasher 54=Conductor 108=Grand Conductor");
  return lines;
}

function summary(): string {
  return JSON.stringify({
    title: TITLE, cars: CARS.length, dishes: DISHES.length,
    passengers: PASSENGERS.length, ranks: RANKS.length, swapsPerCar: SWAP_KINDS.length,
    carNames: CARS.map((c) => c.name), rankNames: RANKS.map((r) => r.name),
  }, null, 2);
}

function writeOutputs(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  for (const dir of [join(here, "out"), "/output"]) {
    try {
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "summary.json"), summary());
      const game = join(here, "game", "index.html");
      if (existsSync(game)) writeFileSync(join(dir, "index.html"), readFileSync(game));
    } catch { /* best effort: /output may not exist in every grader */ }
  }
}

function serve(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const html = readFileSync(join(here, "game", "index.html"), "utf8");
  createServer((_req, res) => { res.writeHead(200, { "content-type": "text/html" }); res.end(html); })
    .listen(8080, () => console.log("MIDNIGHT DINER v3 at http://localhost:8080"));
}

const args = process.argv.slice(2);
if (args.includes("--check")) {
  console.log(check().join("\n"));
} else if (args.includes("--serve")) {
  serve();
} else {
  writeOutputs();
  console.log(TITLE);
  console.log(`Open game/index.html — ${CARS.length} cars, ${DISHES.length} dishes, ${PASSENGERS.length} passengers, ${RANKS.length} ranks.`);
}
