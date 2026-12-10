import { ArrowUpRight, Landmark, LibraryBig, Palette, Ticket, Trees } from "lucide-react";
import { exploreGroups, historyCalendarLink } from "../lib/explore";
import "./explore-view.css";

const groupIcons = { history: Landmark, art: Palette, parks: Trees, make: LibraryBig, borrow: Ticket } as const;

export default function ExploreView() {
  return <section id="explore" className="explore-view" aria-labelledby="explore-title">
    <div className="section-title"><div>
      <p className="eyebrow">On your own schedule</p>
      <h2 id="explore-title">Explore</h2>
      <p>Local places to visit and library perks worth knowing about.</p>
    </div></div>
    <nav className="explore-jump" aria-label="Jump to an Explore category">
      {exploreGroups.map(group => <a key={group.id} href={`#explore-${group.id}-title`}>{group.title}</a>)}
    </nav>
    {exploreGroups.map(group => {
      const Icon = groupIcons[group.id];
      const heading = `explore-${group.id}-title`;
      return <section className="explore-group" key={group.id} aria-labelledby={heading}>
        <h3 id={heading}><Icon size={19} aria-hidden="true" />{group.title}</h3>
        <ul className="explore-grid">
          {group.cards.map(card => <li className="explore-card" key={card.title}>
            <p className="explore-location">{card.location}</p>
            <h4>{card.title}</h4>
            <p className="explore-access">{card.access}</p>
            <p className="explore-description">{card.description}</p>
            {card.amenities?.length ? <ul className="explore-amenities" aria-label="Amenities">
              {card.amenities.map(amenity => <li key={amenity}>{amenity}</li>)}
            </ul> : null}
            <ul className="explore-links" aria-label={`Links for ${card.title}`}>
              {card.links.map(link => <li key={link.href}>
                <a href={link.href} target="_blank" rel="noreferrer">{link.label}<ArrowUpRight size={13} aria-hidden="true" /></a>
              </li>)}
            </ul>
          </li>)}
        </ul>
        {group.id === "parks" && <p className="explore-calendar-note">
          See the <a href="https://www.lakevillemn.gov/1291/City-Parks-and-Park-Facilities" target="_blank" rel="noreferrer">full Lakeville parks directory</a> for more parks and facilities.
        </p>}
        {group.id === "history" && <p className="explore-calendar-note">
          Looking for a scheduled program? See <a href="#events">Events</a> or the{" "}
          <a href={historyCalendarLink.href} target="_blank" rel="noreferrer">historical society’s full calendar</a>.
        </p>}
      </section>;
    })}
  </section>;
}
