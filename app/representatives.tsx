import type { ReactNode } from "react";
import {
  districtLookups,
  representatives,
  representativesDateLabel,
  representativesUpdated,
  type ContactLink,
  type PoliticalParty,
} from "../lib/representatives";

import { executiveCheckedAt, executiveDateLabel, executiveGroups, executiveSources } from "../lib/executive-roster";
import { representativePortraits } from "../lib/representative-portraits";
import { judicialTenure, supremeCourtBiographies, supremeCourtJustices } from "../lib/supreme-court";
import RepresentativeRole from "./representative-role";
import UpcomingVotes, { upcomingVotesId } from "./upcoming-votes";
import SupremeCourtWatch, { courtWatchId } from "./court-watch";
import { formatOfficeDate, groupOfficeTermSources, officeTerms } from "../lib/office-terms";

function Portrait({ name }: { name: string }) {
  const photo = representativePortraits[name];
  const nameParts = name.split(/\s+/).filter(part => !/^(?:jr\.?|sr\.?|ii|iii|iv)$/i.test(part));
  const initials = [nameParts[0], nameParts.length > 1 ? nameParts.at(-1) : undefined].map(part => part?.[0] ?? "").join("");
  return photo
    ? <img className="representative-portrait" src={photo.image} alt="" width={48} height={48} loading="lazy" decoding="async" />
    : <span className="representative-portrait representative-initials" aria-hidden="true">{initials}</span>;
}

const partyLabels: Record<PoliticalParty, string> = { republican: "Republican", dfl: "DFL", democratic: "Democratic", independent: "Independent" };

function PartyBadge({ party }: { party?: PoliticalParty }) {
  return party ? <span className={`representatives-party representatives-party-${party}`}>{partyLabels[party]}</span> : null;
}

function TermDates({ name }: { name: string }) {
  const term = officeTerms[name];
  if (!term) return <p className="representative-term">Term dates not yet verified.</p>;
  const start = <time dateTime={term.start}>{formatOfficeDate(term.start)}</time>;
  return <div className="representative-term">
    <p>{term.kind === "elected"
      ? <><strong>Current term:</strong> {start} – <time dateTime={term.end}>{formatOfficeDate(term.end)}</time>.</>
      : term.kind === "judicial"
        ? <><strong>Sworn in:</strong> {start}. Lifetime appointment.</>
        : <><strong>{term.inOfficeBy ? "In office by" : "Took office:"}</strong> {start}. No fixed end date.</>}
    </p>
    {term.kind === "elected" && term.note && <p>{term.note}</p>}
  </div>;
}

export const representativesFragment = "#representatives";

function OfficialLink({ link }: { link: ContactLink }) {
  return <a href={link.href} target="_blank" rel="noreferrer">{link.label}</a>;
}

type RosterEntry = { name: string; role: string };

function RosterSection({ id, title, people, initiallyOpen = true, children }: {
  id: string;
  title: string;
  people: readonly RosterEntry[];
  initiallyOpen?: boolean;
  children: ReactNode;
}) {
  return <section className="representatives-group" id={`representatives-${id}`} aria-labelledby={`representatives-title-${id}`}>
    <details className="representatives-disclosure" open={initiallyOpen}>
      <summary><h3 id={`representatives-title-${id}`}>{title}</h3></summary>
      <div className="representatives-group-content">{children}</div>
    </details>
    <ul className="representatives-compact">
      {people.map(({ name, role }) => <li key={name}><strong>{name}</strong><span>{role}</span></li>)}
    </ul>
  </section>;
}

export default function Representatives() {
  return <section className="representatives-view" id="representatives" aria-labelledby="representatives-title">
    <div className="section-title representatives-heading representatives-heading-with-votes">
      <div>
        <h2 id="representatives-title">Your representatives</h2>
        <p>Lakeville · MN House 57B · ISD 194</p>
      </div>
      <a className="vote-shortcut" href={`#${upcomingVotesId}`}>Upcoming votes</a>
    </div>
    <details className="representatives-tools">
      <summary>Jump to a section or find your district</summary>
      <div className="representatives-note">
        <nav className="representatives-jump" aria-label="Jump to a government level">
          {representatives.map((group) => <a key={group.id} href={`${representativesFragment}-${group.id}`}>{group.title}</a>)}
          <a href={`${representativesFragment}-executive`}>Federal executive</a>
          <a href={`${representativesFragment}-supreme-court`}>U.S. Supreme Court justices</a>
          <a href={`#${courtWatchId}`}>U.S. Supreme Court cases</a>
        </nav>
        <p><strong>Current officeholders</strong> · Verified <time dateTime={representativesUpdated}>{representativesDateLabel}</time>. New terms start on different dates in January.</p>
        <p>Hover or tap an office title to see what it does. Party labels appear for partisan elected offices. DFL is Minnesota’s Democratic–Farmer–Labor Party.</p>
        <p>Districts don’t always overlap. These official lookups open outside Channel 42; we don’t ask for your address.</p>
        <ul className="representatives-links">{districtLookups.map((link) => <li key={link.href}><OfficialLink link={link} /></li>)}</ul>
      </div>
    </details>
    {representatives.map((group) => <RosterSection key={group.id} id={group.id} title={group.title} people={group.contacts}>
      <ul className="representatives-list">
        {group.contacts.map((contact) => <li key={contact.name}>
          <div className="representative-person">
            <Portrait name={contact.name} />
            <div><RepresentativeRole title={contact.role} /><h4>{contact.name}</h4><PartyBadge party={contact.party} /></div>
          </div>
          <TermDates name={contact.name} />
          {contact.detail && <p className="representatives-detail">{contact.detail}</p>}
          <ul className="representatives-links">
            <li><a href={`tel:+1${contact.phone.replace(/\D/g, "")}`} aria-label={`Call ${contact.name} at ${contact.phone}`}>{contact.phone}</a></li>
            {contact.email && <li><a href={`mailto:${contact.email}`} aria-label={`Email ${contact.name}`}>Email</a></li>}
            {contact.website && <li><OfficialLink link={contact.website} /></li>}
          </ul>
        </li>)}
      </ul>
      <div className="representatives-group-meta">
        <p>{group.description}</p>
        <ul className="representatives-links">
          {group.groupEmail && <li><a href={`mailto:${group.groupEmail}`}>Email the full council</a></li>}
          {group.links.map((link) => <li key={link.href}><OfficialLink link={link} /></li>)}
        </ul>
      </div>
    </RosterSection>)}
    <UpcomingVotes />
    <RosterSection id="executive" title="Federal executive" people={executiveGroups.flatMap((group) => group.officials)} initiallyOpen={false}>
      <p>Current officeholders · Verified <time dateTime={executiveCheckedAt}>{executiveDateLabel}</time>.</p>
      <ul className="representatives-links">{executiveSources.map((link) => <li key={link.href}><OfficialLink link={link} /></li>)}</ul>
      {executiveGroups.map((group) => <section className="executive-subgroup" key={group.title} aria-label={group.title}>
        <h4>{group.title}</h4>
        <ul className="representatives-list">
          {group.officials.map((person) => <li key={person.name}>
            <div className="representative-person">
              <Portrait name={person.name} />
              <div><RepresentativeRole title={person.role} /><h5>{person.name}</h5><PartyBadge party={person.party} /></div>
            </div>
            <TermDates name={person.name} />
          </li>)}
        </ul>
      </section>)}
    </RosterSection>
    <SupremeCourtWatch />
    <RosterSection id="supreme-court" title="U.S. Supreme Court" people={supremeCourtJustices} initiallyOpen={false}>
      <p>The Court’s nine sitting justices are listed with the chief justice first, then by seniority.</p>
      <ul className="representatives-links">
        <li><OfficialLink link={{ label: "Official biographies and portraits", href: supremeCourtBiographies }} /></li>
      </ul>
      <ul className="representatives-list">
        {supremeCourtJustices.map((person) => <li key={person.name}>
          <div className="representative-person">
            <Portrait name={person.name} />
            <div><RepresentativeRole title={person.role} /><h4>{person.name}</h4></div>
          </div>
          <TermDates name={person.name} />
        </li>)}
      </ul>
    </RosterSection>
    <details className="portrait-credits" id="representatives-sources">
      <summary>Term sources and portrait credits</summary>
      <h4>Term sources</h4>
      <ul>{groupOfficeTermSources().map(({ names, href }) => <li key={href}>
        <OfficialLink link={{ label: names.join(", "), href }} />
      </li>)}
        <li><OfficialLink link={{ label: "Judicial tenure (Article III)", href: judicialTenure }} /></li>
      </ul>
      <h4>Portrait credits</h4>
      <p>Portraits are stored on Channel 42. Initials appear where a reusable portrait wasn’t verified.</p>
      <ul>{Object.entries(representativePortraits).map(([name, photo]) => <li key={name}>
        <OfficialLink link={{ label: name, href: photo.source }} />: {photo.credit}. {photo.licenseUrl
          ? <OfficialLink link={{ label: photo.license, href: photo.licenseUrl }} />
          : photo.license}. Resized and displayed as a thumbnail.
      </li>)}</ul>
    </details>
  </section>;
}
