import assert from "node:assert/strict";
import test from "node:test";
import { centralDay, clockMinutes, combineHeadlines, parseEvents, parseNews } from "../lib/feed-model.ts";
import { calendarSources, newsSources } from "../lib/sources.ts";

test("RSS sanitizes headline text and tracking parameters, and labels local topics", () => {
  const [story] = parseNews(`<rss><channel><item><title><![CDATA[City council &amp; the <em>parks</em> budget]]></title>
    <link>https://city.test/story?utm_source=test&amp;id=5#section</link><pubDate>Wed, 09 Dec 2026 20:00:00 GMT</pubDate>
    </item><item><title>Ad</title><link>javascript:alert(1)</link><pubDate>Wed, 09 Dec 2026 20:00:00 GMT</pubDate></item></channel></rss>`, newsSources[0]);
  assert.equal(story.url, "https://city.test/story?id=5");
  assert.equal(story.title, "City council & the parks budget");
  assert.deepEqual(story.topics, ["local", "civic", "outdoors"]);
  assert.throws(() => parseNews("<html>Unavailable</html>", newsSources[0]));
});
test("dedupes stories across URLs, and drops old or future timestamps", () => {
  const [story] = parseNews(`<rss><item><title>A New Park Opens</title><link>https://news.test/story</link><pubDate>Wed, 09 Dec 2026 20:00:00 GMT</pubDate></item></rss>`, newsSources[0]);
  assert.deepEqual(combineHeadlines([story, {...story, id: "other", title: "A new park opens!"}, {...story, id: "older", title: "Old", date: "2025-01-01T08:00:00Z"}, {...story,id:"future",title:"Future",date:"2027-01-01T08:00:00Z"}], new Date("2026-12-09T20:30:00Z")), [story]);
});
test("city calendar reads the actual event date rather than RSS publication date", () => {
  const [event] = parseEvents(`<rss><item><title>City Council Meeting</title><link>https://city.test/event</link>
    <pubDate>Wed, 01 Jan 2025 20:00:00 GMT</pubDate><calendarEvent:EventDates>December 10, 2026</calendarEvent:EventDates><calendarEvent:EventTimes>05:30 PM - 07:30 PM</calendarEvent:EventTimes>
    </item></rss>`, calendarSources[1]);
  assert.equal(event.day, "2026-12-10");
  assert.equal(event.time, "5:30 PM");
  assert.equal(event.kind, "civic");
  assert.equal(clockMinutes("12:00 AM"), 0);
});
test("library events convert UTC into Central dates and unfold iCal lines", () => {
  const [event] = parseEvents("BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nDTSTART:20261210T010000Z\r\nSUMMARY:Library\r\n  craft\\, for kids\r\nURL:https://library.test/event\r\nEND:VEVENT\r\nEND:VCALENDAR", calendarSources[0]);
  assert.equal(event.day, "2026-12-09");
  assert.equal(event.time, "7:00 PM");
  assert.equal(event.title, "Library craft, for kids");
  assert.equal(centralDay(new Date("2026-07-10T03:00:00Z")), "2026-07-09");
});

test("MinnPost's state and Greater Minnesota stories stay off the local front page", () => {
  const sources = newsSources.filter((source) => source.id.startsWith("minnpost-"));
  assert.equal(sources.length, 2);
  for (const source of sources) {
    const [story] = parseNews(`<rss><item><title>How the state budget affects parks and transit</title>
      <link>https://www.minnpost.com/example</link><pubDate>Wed, 09 Dec 2026 20:00:00 GMT</pubDate>
      </item></rss>`, source);
    assert.deepEqual(story.topics, ["state"]);
  }
});
