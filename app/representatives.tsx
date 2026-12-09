import {
  districtLookups,
  representatives,
  representativesDateLabel,
  representativesUpdated,
  type ContactLink,
} from "../lib/representatives";

export const representativesFragment = "#representatives";

function OfficialLink({ link }: { link: ContactLink }) {
  return <a href={link.href} target="_blank" rel="noreferrer">{link.label}</a>;
}

export default function Representatives() {
  return <section className="representatives-view" id="representatives" aria-labelledby="representatives-title">
    <div className="section-title">
      <div>
        <p className="eyebrow">Civic directory</p>
        <h2 id="representatives-title">Your representatives</h2>
        <p>For Lakeville residents in Minnesota House District 57B and Lakeville Area Schools (ISD 194).</p>
      </div>
    </div>
    <aside className="representatives-note" aria-label="About this directory">
      <p><strong>Current officeholders</strong> · Verified <time dateTime={representativesUpdated}>{representativesDateLabel}</time>. New terms start on different dates in January.</p>
      <p>Districts don’t always overlap. These official lookups open outside Channel 42; we don’t ask for your address.</p>
      <ul className="representatives-links">{districtLookups.map((link) => <li key={link.href}><OfficialLink link={link} /></li>)}</ul>
    </aside>
    <nav className="representatives-jump" aria-label="Jump to a government level">
      {representatives.map((group) => <a key={group.id} href={`${representativesFragment}-${group.id}`}>{group.title}</a>)}
    </nav>
    {representatives.map((group) => <section className="representatives-group" key={group.id} id={`representatives-${group.id}`} aria-labelledby={`representatives-title-${group.id}`}>
      <h3 id={`representatives-title-${group.id}`}>{group.title}</h3>
      <p>{group.description}</p>
      <ul className="representatives-links">
        {group.groupEmail && <li><a href={`mailto:${group.groupEmail}`}>Email the full council</a></li>}
        {group.links.map((link) => <li key={link.href}><OfficialLink link={link} /></li>)}
      </ul>
      <ul className="representatives-list">
        {group.contacts.map((contact) => <li key={contact.name}>
          <p className="representatives-role">{contact.role}</p>
          <h4>{contact.name}</h4>
          {contact.detail && <p className="representatives-detail">{contact.detail}</p>}
          <ul className="representatives-links">
            <li><a href={`tel:+1${contact.phone.replace(/\D/g, "")}`} aria-label={`Call ${contact.name} at ${contact.phone}`}>{contact.phone}</a></li>
            {contact.email && <li><a href={`mailto:${contact.email}`} aria-label={`Email ${contact.name}`}>Email</a></li>}
            {contact.website && <li><OfficialLink link={contact.website} /></li>}
          </ul>
        </li>)}
      </ul>
    </section>)}
  </section>;
}
