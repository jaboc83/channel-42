import type { FoodEntry } from "./food.ts";

// Use exact event dates only with supporting evidence; "reported" means the date of the coverage.
const revolveArticle = "https://www.southmetroscoop.com/blog/revolve-hall-apple-valley-italian-butcher-smashies-frankies-mean-miners";

const revolveAddress = "14889 Florence Trail, Apple Valley, MN 55124";
const americanaAddress = "5036 France Ave S, Edina, MN";

export const foodRoster: readonly FoodEntry[] = [
  {
    title: "Shandiz Persian Grill", address: "15090 Claret Ave, Rosemount, MN 55068", city: "Rosemount", cuisine: "Persian · Halal", kind: "opened", day: "2026-12-13", dateBasis: "reported",
    source: "South Metro Scoop", href: "https://www.southmetroscoop.com/blog/rosemount-shandiz-persian-grill-opens-claret-ave",
  },
  {
    title: "Juicy’s Famous Fair Food", address: "321 South Avenue, Mall of America, Bloomington, MN 55425", city: "Bloomington", cuisine: "American fair food", kind: "opened", day: "2026-12-03", dateBasis: "reported",
    source: "Bring Me The News", href: "https://bringmethenews.com/minnesota-lifestyle/new-restaurant-serving-state-fair-favorites-year-round-opens-at-mall-of-america",
  },
  {
    title: "IndiHut Veggie Kitchen", address: "17659 Glasgow Ave, Lakeville, MN 55044", city: "Lakeville", cuisine: "Vegetarian Indian", kind: "opened",
    day: "2026-10-27", dateBasis: "reported", source: "Bring Me The News",
    href: "https://bringmethenews.com/minnesota-lifestyle/minnesota-restaurant-openings-and-closings-for-october-2026",
  },
  {
    title: "Italian Butcher at Revolve Hall", address: revolveAddress, city: "Apple Valley", cuisine: "Italian", kind: "opened",
    day: "2026-11-06", dateBasis: "actual", source: "South Metro Scoop", href: revolveArticle,
  },
  {
    title: "Smashies & Frankies at Revolve Hall", address: revolveAddress, city: "Apple Valley", cuisine: "Burgers & hot dogs", kind: "opened",
    day: "2026-11-06", dateBasis: "reported", source: "South Metro Scoop", href: revolveArticle,
  },
  {
    title: "Mean Miner’s at Revolve Hall", address: revolveAddress, city: "Apple Valley", cuisine: "Tacos & burritos", kind: "opened",
    day: "2026-11-06", dateBasis: "reported", source: "South Metro Scoop", href: revolveArticle,
  },
  {
    title: "Americana", address: americanaAddress, city: "Edina", cuisine: "Italian-American", kind: "opened", day: "2026-12-03", dateBasis: "actual",
    source: "Minnesota Star Tribune", href: "https://www.startribune.com/americana-daniel-del-prado-ryan-burnet-reservations-menu-cocktails-edina/601923282",
  },
  {
    title: "Amorino Gelato at Mall of America", address: "132 North Garden, 60 E Broadway, Bloomington, MN 55425", city: "Bloomington", cuisine: "Italian gelato", kind: "opened", day: "2026-11-24", dateBasis: "reported",
    source: "Minnesota Star Tribune", href: "https://www.startribune.com/beloved-local-taco-chain-bets-on-dinkytown-for-its-next-location/601921090",
  },
  {
    title: "Smith Coffee & Cafe", address: "3948 W 50th St, Edina, MN", city: "Edina", cuisine: "Coffee & café", kind: "opened", day: "2026-11-10", dateBasis: "reported",
    source: "Minnesota Star Tribune", href: "https://www.startribune.com/a-sweet-selection-of-bakery-news-and-restaurant-openings/601907541",
  },
  {
    title: "Official Fried Chicken", address: "5125 Edina Industrial Blvd, Edina, MN", city: "Edina", cuisine: "Fried chicken", kind: "closed", day: "2026-12-07", dateBasis: "reported",
    source: "Bring Me The News", href: "https://bringmethenews.com/minnesota-lifestyle/local-fried-chicken-chain-closes-2-twin-cities-restaurants-after-brief-run",
  },
  {
    title: "Taco John’s", address: "4111 Egan Dr, Savage, MN", city: "Savage", cuisine: "Tex-Mex", kind: "closed", day: "2026-11-30", dateBasis: "reported",
    source: "Bring Me The News", href: "https://bringmethenews.com/minnesota-lifestyle/taco-johns-in-savage-closes-after-nearly-30-years",
  },
  {
    title: "B&L Pizza", address: "514 Division St S, Northfield, MN", city: "Northfield", cuisine: "Pizza", kind: "closed", day: "2026-11-15", dateBasis: "actual",
    source: "Bring Me The News", href: "https://bringmethenews.com/minnesota-lifestyle/northfield-staple-bl-pizza-closes-after-25-years",
  },
  {
    title: "Crisp & Green", address: "8090 Old Carriage Ct, Suite C, Shakopee, MN 55379", city: "Shakopee", cuisine: "Salads & grain bowls", kind: "planned", day: "2026-12-11", dateBasis: "planned",
    source: "Crisp & Green", href: "https://crispandgreen.com/events/",
  },
  {
    title: "Chipotle on Heritage Drive", address: "20267 Heritage Dr, Lakeville, MN 55044", city: "Lakeville", cuisine: "Mexican-inspired", kind: "planned", day: "2026-12-15", dateBasis: "planned",
    source: "Bring Me The News", href: "https://bringmethenews.com/minnesota-lifestyle/chipotle-continues-minnesota-expansion-with-2-new-openings-in-december",
  },
  {
    title: "Ate Ate Ate Food Hall", address: "1178 Burnsville Center, Burnsville, MN 55306", city: "Burnsville", cuisine: "Asian food hall", kind: "planned", day: "2026-12-31", dateBasis: "planned",
    source: "South Metro Scoop", href: "https://www.southmetroscoop.com/blog/burnsville-center-asian-grocery-food-hall-opening-december-2026",
  },
  {
    title: "Americana", address: americanaAddress, city: "Edina", cuisine: "Italian-American", kind: "review", day: "2026-12-02", dateBasis: "published",
    source: "Taycier Elhindi · Minnesota Monthly", href: "https://www.minnesotamonthly.com/food-drink/restaurant-reviews/first-taste-americana/",
  },
  {
    title: "Smithson Steak & Seafood", address: "2160 Southdale Center, Edina, MN 55435", city: "Edina", cuisine: "Steakhouse & seafood", kind: "review", day: "2026-11-13", dateBasis: "published",
    source: "Jason DeRusha · Minnesota Monthly", href: "https://www.minnesotamonthly.com/food-drink/restaurant-reviews/smithson-edina-first-taste/",
  },
];
