import type { FoodEntry } from "./food.ts";

// Use exact event dates only with supporting evidence; "reported" means the date of the coverage.
export const foodRoster: readonly FoodEntry[] = [
  {
    title: "Americana", city: "Edina", kind: "opened", day: "2026-12-03", dateBasis: "actual",
    source: "Minnesota Star Tribune", href: "https://www.startribune.com/americana-daniel-del-prado-ryan-burnet-reservations-menu-cocktails-edina/601923282",
  },
  {
    title: "Amorino Gelato at Mall of America", city: "Bloomington", kind: "opened", day: "2026-11-24", dateBasis: "reported",
    source: "Minnesota Star Tribune", href: "https://www.startribune.com/beloved-local-taco-chain-bets-on-dinkytown-for-its-next-location/601921090",
  },
  {
    title: "Smith Coffee & Cafe", city: "Edina", kind: "opened", day: "2026-11-10", dateBasis: "reported",
    source: "Minnesota Star Tribune", href: "https://www.startribune.com/a-sweet-selection-of-bakery-news-and-restaurant-openings/601907541",
  },
  {
    title: "Official Fried Chicken", city: "Edina", kind: "closed", day: "2026-12-07", dateBasis: "reported",
    source: "Bring Me The News", href: "https://bringmethenews.com/minnesota-lifestyle/local-fried-chicken-chain-closes-2-twin-cities-restaurants-after-brief-run",
  },
  {
    title: "Taco John’s", city: "Savage", kind: "closed", day: "2026-11-30", dateBasis: "reported",
    source: "Bring Me The News", href: "https://bringmethenews.com/minnesota-lifestyle/taco-johns-in-savage-closes-after-nearly-30-years",
  },
  {
    title: "B&L Pizza", city: "Northfield", kind: "closed", day: "2026-11-16", dateBasis: "reported",
    source: "Bring Me The News", href: "https://bringmethenews.com/minnesota-lifestyle/northfield-staple-bl-pizza-closes-after-25-years",
  },
  {
    title: "Boil Seafood", city: "Lakeville", kind: "planned", day: "2026-12-10", dateBasis: "planned",
    source: "South Metro Scoop", href: "https://www.southmetroscoop.com/blog/boil-seafood-lakeville-cedar-ave-coming-soon",
  },
  {
    title: "Crisp & Green", city: "Shakopee", kind: "planned", day: "2026-12-11", dateBasis: "planned",
    source: "Crisp & Green", href: "https://crispandgreen.com/events/",
  },
  {
    title: "Chipotle on Heritage Drive", city: "Lakeville", kind: "planned", day: "2026-12-15", dateBasis: "planned",
    source: "Bring Me The News", href: "https://bringmethenews.com/minnesota-lifestyle/chipotle-continues-minnesota-expansion-with-2-new-openings-in-december",
  },
  {
    title: "Ate Ate Ate Food Hall", city: "Burnsville", kind: "planned", day: "2026-12-31", dateBasis: "planned",
    source: "South Metro Scoop", href: "https://www.southmetroscoop.com/blog/burnsville-center-asian-grocery-food-hall-opening-december-2026",
  },
  {
    title: "Americana", city: "Edina", kind: "review", day: "2026-12-02", dateBasis: "published",
    source: "Taycier Elhindi · Minnesota Monthly", href: "https://www.minnesotamonthly.com/food-drink/restaurant-reviews/first-taste-americana/",
  },
  {
    title: "Smithson Steak & Seafood", city: "Edina", kind: "review", day: "2026-11-13", dateBasis: "published",
    source: "Jason DeRusha · Minnesota Monthly", href: "https://www.minnesotamonthly.com/food-drink/restaurant-reviews/smithson-edina-first-taste/",
  },
];
