import { courtWatchId, upcomingVotesId } from "../lib/government-navigation";
import SupremeCourtWatch from "./court-watch";
import UpcomingVotes from "./upcoming-votes";

export default function GovernmentView() {
  return <section className="representatives-view" id="government" aria-labelledby="government-title">
    <div className="section-title representatives-heading"><div>
      <h2 id="government-title">Government</h2>
      <p>Bill briefs, voting agendas, and U.S. Supreme Court cases.</p>
    </div></div>
    <nav className="representatives-jump government-jump" aria-label="Jump to a Government section">
      <a href={`#${upcomingVotesId}`}>Legislation &amp; votes</a>
      <a href={`#${courtWatchId}`}>Supreme Court cases</a>
    </nav>
    <UpcomingVotes defaultOpen />
    <SupremeCourtWatch />
  </section>;
}
