import { featuredArtist, minnesotaTags } from "../lib/bluesky";

export default function SocialLinks() {
  return <section aria-labelledby="bluesky-links-title">
    <div className="section-title"><div>
      <h2 id="bluesky-links-title">Bluesky</h2>
      <p>Open the original posts on Bluesky. This site doesn’t load posts or images from Bluesky.</p>
    </div></div>
    <div className="vote-chambers">
      <section className="vote-chamber">
        <h3>Pants comics &amp; drawings</h3>
        <p><a href={featuredArtist.href + "/media"} target="_blank" rel="noreferrer">Browse Mr. Joshua’s drawings</a></p>
      </section>
      <section className="vote-chamber">
        <h3>Minnesota on Bluesky</h3>
        <ul>{minnesotaTags.map(tag => <li key={tag}>
          <a href={"https://bsky.app/hashtag/" + tag} target="_blank" rel="noreferrer">#{tag}</a>
        </li>)}</ul>
      </section>
    </div>
  </section>;
}
