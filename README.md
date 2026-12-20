# Off the 6

[Explore NYC outings](https://kejjeh.github.io/off-the-six/)

[Download the standalone planner](https://github.com/Kejjeh/off-the-six/blob/main/Off-the-6.html) with **Download raw file** and open the saved HTML in a browser. This edition copies a text message for friends and works offline except for external links.

Find a plan near the 6 train, especially on the Upper East Side. The 2 is included as an alternate route.

1. Browse by week or subway stop. Choose **Meet people** for activities built around joining a group. Star a recurring favorite to keep it on this browser. **Day plans** combines two stops with a suggested start time for each.
2. Add a few dates to **My picks** and send the plan link.
3. Each friend can mark **Works for me**, **Maybe** or **Pass** and send a reply link. Use **Choose this** to send the final itinerary. Save individual calendar files or download several entries together.

Picks stay in this browser when local storage is available. A link contains outing IDs and times in the URL fragment. Anyone with the link can view those choices. Each link is a snapshot. There are no accounts, analytics scripts, live RSVPs or automated bookings.

## Night out

Open the local `Off-the-6.html` and choose **Night out**. The portable copy starts there while a pair is available. Select a date, starting neighborhood, food or drink and optional price cap. Open a card for both stops, evidence links and directions. Save both stops as one choice or copy a message. In the web build friends can vote on each pair as a unit. Calendar exports have a tentative entry per stop. Unknown end times use a one-hour placeholder.

The suggested first stop lasts 45 minutes and ends at least 15 minutes before the menu window closes. The 45–75 minute gap leaves time for travel and check-in. Check the actual route and confirm the offer, seats and any admission with both venues. Prices include one listed item and the known base activity fee per person. Capped results exclude unknown or conditional fees. Tax, tips and extras may change the cost.

For a weekend under $25, choose **Midtown**, **Food** and **Walks**. Meet at [Zen Ramen & Sushi](https://zenramensushiny.com/happy-hour/) at 5:15 pm for one roll or appetizer ($6.49 cash, $6.75 card). Leave by 6 pm for a self-guided photo walk at [Bryant Park](https://bryantpark.org/the-park). Meet at West 40th and Sixth at 6:45 pm. The 45 minutes allow for walking and crowds. The free walk excludes skating and purchases.

The weekend suggestion runs December 20 through January 10. We checked the restaurant menu and [park hours](https://bryantpark.org/the-park/hours-and-directions) on December 20, 2026. Check weather and closures before leaving. Only deal `zen-ramen-sushi-hh` at 150 W 36th St matches [the reviewed NYC Food profile](https://github.com/Kejjeh/nyc-food/blob/44fcd5d8fbb7a62f3cc7eae7a599fbb05751baa8/docs/p/d/25.json) with ID `ChIJwWtKCKxZwokRVZw2bMXkmyU`. The 30-day limit from the December 15 menu check still applies. Please resend older Night out invitations after this revision.

### Updating this sample

The browser reads an embedded, manually checked selection. It makes no background requests. Work from matching public revisions and recheck these sources before refreshing `night.js`.

- [NYC Deals menus](https://github.com/Kejjeh/nyc-deals/blob/10a63990d600d16719459c8b19dd70dde0b462e8/docs/data.json) checked December 15, 2026. Require complete address, weekdays, start and end, proof link, dated check, priced item and place ID. Exclude [flagged offers](https://github.com/Kejjeh/nyc-deals/issues/2). The 30-day cutoff applies to the proposed night as well as today. The sample ends January 14, 2027.
- Match the exact place ID to a profile in [NYC Food](https://github.com/Kejjeh/nyc-food/tree/44fcd5d8fbb7a62f3cc7eae7a599fbb05751baa8/docs/p/d). Link to that venue and its menu. Keep branch-specific conditions and payment notes.
- Check [NYC Events](https://github.com/Kejjeh/nyc-events-dashboard/blob/4923aa90a6ac8021abc486f7f105be888553023f/public/data/events.json) by listing ID, venue and New York start time. The December 18 local snapshot includes two Ticketmaster listings at Irving Plaza on December 19 and 20. The Sunday show moved from Gramercy Theatre. The [December 20 snapshot](https://github.com/Kejjeh/nyc-events-dashboard/blob/8d322b2dd8ef9ccf63bb800f8fcb6cae5f503b07/public/data/events.json) retains Sunday at 6:30 pm and omits the past Saturday listing. Amelia’s offer is weekdays only, so its Monday pairing allows 75 minutes before the game, including the 30 minutes reserved for walk-in signup. Keep event dates exact. Regular activities use the schedules in `events.js`.
- Review nearby pairings individually. Keep short venue codes unique, use a new `nightRevision` on every data or timing change and update dated fixtures. Old invitations must expire safely. Run `node test.cjs`, `node build.cjs`, `node --test tools/handoff/route.test.mjs` and `git diff --check`. Test web and standalone versions at phone and desktop sizes.

## Outing guide

Winter 2026–27 edition, checked December 13. Follow the activity link to confirm availability. The station link opens transit directions to the venue. Walking times are approximate.

| Activity and venue | Train and walk | When | Cost per person |
| --- | --- | --- | --- |
| [Soundview Open Run](https://prod.nyrr.org/races-and-events/2026/soundview-park) · Soundview Park | [6 · Morrison Av](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Morrison%20Ave%20%26%20Lafayette%20Ave%2C%20Bronx%2C%20NY) · 20 min | Sat · 9 am | Free |
| [Choice Pantry shift](https://nycommonpantry.org/volunteer) · NY Common Pantry | [6 · 110 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=8%20E%20109th%20St%2C%20New%20York%2C%20NY) · 9 min | Choose a time | Free |
| [Harlem Meer stroll](https://www.centralparknyc.org/locations/harlem-meer) · Central Park North | [6 · 110 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Charles%20A.%20Dana%20Discovery%20Center%2C%20Central%20Park%2C%20New%20York%2C%20NY) · 9 min | Choose a time | Free |
| [Community skate at the Meer](https://daviscenter.centralparknyc.org/activities/events/community-skate) · Gottesman Rink, Davis Center | [6 · 110 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=106-51%20East%20Drive%2C%20Central%20Park%2C%20New%20York%2C%20NY) · 13 min | Choose a time through Sun, Mar 7, 2027 | $5–10 + rentals |
| [Conservatory Garden stroll](https://www.centralparknyc.org/locations/conservatory-garden) · Central Park | [6 · 103 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Vanderbilt%20Gate%2C%20Fifth%20Ave%20and%20E%20105th%20St%2C%20New%20York%2C%20NY) · 10 min | Choose a time | Free |
| [New York history after work](https://www.mcny.org/event/late-night-wednesdays-dec16) · Museum of the City of New York | [6 · 103 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1220%20Fifth%20Ave%2C%20New%20York%2C%20NY) · 9 min | Wed · 5 pm | Free |
| [Swing for beginners](https://www.92ny.org/class/swing-dance-beginner) · 92NY | [6 · 96 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1395%20Lexington%20Ave%2C%20New%20York%2C%20NY) · 5 min | Dec 15, Dec 22, Jan 5 and more · 7 pm | $22 |
| [Pickleball clinic](https://www.92ny.org/class/pickleball-advanced-beginner-drop-in-clinic) · 92NY | [6 · 96 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1395%20Lexington%20Ave%2C%20New%20York%2C%20NY) · 5 min | Dec 18, Jan 8, Jan 15 and more · 8 am | $60 · members $50 |
| [Weekend lap swim](https://www.92ny.org/ny92/media/92ny/community/health-and-fitness/pdfs/pool-schedule.pdf) · 92NY | [6 · 96 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1395%20Lexington%20Ave%2C%20New%20York%2C%20NY) · 5 min | Dec 19, Dec 20 · 5:30 pm | Check pool access |
| [Walk-up pickleball](https://www.centralparknyc.org/activities/guides/pickleball) · North Meadow Center | [6 · 96 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=North%20Meadow%20Center%2C%20Central%20Park%2C%20New%20York%2C%20NY) · 19 min | Choose a time | Free |
| [Design hour at Cooper Hewitt](https://www.cooperhewitt.org/visit/) · Cooper Hewitt | [6 · 96 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=2%20E%2091st%20St%2C%20New%20York%2C%20NY) · 14 min | Daily · 5 pm | Pay what you wish |
| [Art After Hours](https://thejewishmuseum.org/program/121726-free-third-thursday-evenings-art-after-hours/) · The Jewish Museum | [6 · 96 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1109%20Fifth%20Ave%2C%20New%20York%2C%20NY) · 12 min | Third Thu · 5 pm | Free entry |
| [Ruth Patir in conversation](https://thejewishmuseum.org/program/121726-artist-talk-ruth-patir-and-galit-atlas-in-conversation/) · The Jewish Museum | [6 · 96 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1109%20Fifth%20Ave%2C%20New%20York%2C%20NY) · 12 min | Dec 17 · 7 pm | $14 |
| [Pasta from scratch](https://www.auntjakesnyc.com/nyc-location) · Aunt Jake’s | [6 · 86 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1555%20Second%20Ave%2C%20New%20York%2C%20NY) · 10 min | Choose a time | $60 + extras |
| [Reservoir loop](https://www.centralparknyc.org/locations/reservoir) · Central Park | [6 · 86 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Engineers%E2%80%99%20Gate%2C%20Fifth%20Ave%20%26%20E%2090th%20St%2C%20New%20York%2C%20NY) · 12 min | Choose a time | Free |
| [Coffee and a game](https://openingmovecafe.com/) · Opening Move Café | [6 · 86 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=208%20E%2087th%20St%2C%20New%20York%2C%20NY) · 4 min | Choose a time from Sat, Jan 2 | Check prices |
| [Saturday Greenmarket](https://grownyc.org/locations/82nd-street-greenmarket/) · 82nd Street Greenmarket | [6 · 86 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=E%2082nd%20St%20between%20First%20and%20York%20Avenues%2C%20New%20York%2C%20NY) · 12 min | Sat · 9 am | Free entry |
| [Team trivia at Caledonia](https://nyctrivialeague.com/listings/caledonia-east/) · Caledonia UES | [6 · 86 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1609%20Second%20Ave%2C%20New%20York%2C%20NY) · 6 min | Tue · 8 pm | Free to play |
| [Ping-pong for two](https://pingpod.com/locations/e86th/) · PingPod East 86th | [6 · 86 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=515%20E%2086th%20St%2C%20New%20York%2C%20NY) · 14 min | Choose a time | Table rental |
| [East River promenade](https://nycgovparks.org/parks/carl-schurz-park) · Carl Schurz Park | [6 · 86 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=E%2086th%20St%20and%20East%20End%20Ave%2C%20New%20York%2C%20NY) · 17 min | Choose a time | Free |
| [Late Shift at the Guggenheim](https://www.guggenheim.org/event/late-shift/) · Guggenheim Museum | [6 · 86 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1071%20Fifth%20Ave%2C%20New%20York%2C%20NY) · 11 min | Dec 17 · 6:30 pm | Check ticket |
| [Winter birding](https://www.centralparknyc.org/activities/tours/winter-birding) · Belvedere Castle | [6 · 77 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Belvedere%20Castle%2C%20Central%20Park%2C%20New%20York%2C%20NY) · 25 min | Dec 19 · 10 am | Check ticket |
| [The Ramble tour](https://www.centralparknyc.org/activities/tours/the-ramble-tour) · Belvedere Castle | [6 · 77 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Belvedere%20Castle%2C%20Central%20Park%2C%20New%20York%2C%20NY) · 25 min | Dec 18, Dec 26, Dec 27 · 10 am | Check ticket |
| [Live music at The Met](https://www.metmuseum.org/hubs/date-night-at-the-met) · The Met Fifth Avenue | [6 · 77 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1000%20Fifth%20Ave%2C%20New%20York%2C%20NY) · 15 min | Dec 18, Dec 19, Dec 26 · 5 pm | Museum admission |
| [Drop-in drawing](https://www.metmuseum.org/events/calendar?program=Date+Night+at+The+Met,The+Observant+Eye,Drop-in+Drawing) · The Met Fifth Avenue | [6 · 77 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1000%20Fifth%20Ave%2C%20New%20York%2C%20NY) · 15 min | Jan 8 · 6 pm | Museum admission |
| [The Observant Eye](https://www.metmuseum.org/events/calendar?program=Date+Night+at+The+Met,The+Observant+Eye,Drop-in+Drawing) · The Met Fifth Avenue | [6 · 77 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1000%20Fifth%20Ave%2C%20New%20York%2C%20NY) · 15 min | Jan 8, Feb 19, Mar 12 and more · 6:30 pm | Free program |
| [Board games for two](https://www.hexnyc.com/east/) · Hex & Co. East | [6 · 77 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1462%20First%20Ave%2C%20New%20York%2C%20NY) · 10 min | Choose a time | From $15 |
| [Wednesday at the Frick](https://www.frick.org/tickets) · The Frick Collection | [6 · 68 St–Hunter](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=1%20E%2070th%20St%2C%20New%20York%2C%20NY) · 11 min | Wed · 1:30 pm | Pay what you wish |
| [Iconic views of Central Park](https://www.centralparknyc.org/activities/tours/iconic-views-of-central-park-tour) · Doris C. Freedman Plaza | [6 · 59 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Fifth%20Ave%20and%20E%2060th%20St%2C%20New%20York%2C%20NY) · 8 min | Dec 18, Dec 26 · 2 pm | Check ticket |
| [Board game icebreakers](https://www.meetup.com/boardgame-icebreakers/events/315232529/) · The Hugh | [6 · 51 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=157%20E%2053rd%20St%2C%20New%20York%2C%20NY) · 4 min | Every other Wed from Wed, Dec 16 · 7 pm through Wed, Jun 28, 2028 | Free · $2 optional |
| [Food hall taste test](https://www.thehughnyc.com/) · The Hugh | [6 · 51 St](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=157%20E%2053rd%20St%2C%20New%20York%2C%20NY) · 4 min | Choose a time | Pay for food |
| [Skating at Bryant Park](https://bryantpark.org/calendar/event/copy-bank-of-america-winter-village-ice-skating-rink-at-bryant-park) · Winter Village | [6 · Grand Central](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=The%20Rink%20at%20Bryant%20Park%2C%20New%20York%2C%20NY) · 11 min | Choose a time through Sun, Feb 28, 2027 | Free with skates |
| [Holiday Fair at Grand Central](https://grandcentralterminal.com/holiday-fair/) · Vanderbilt Hall | [6 · Grand Central](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Vanderbilt%20Hall%2C%20Grand%20Central%20Terminal%2C%20New%20York%2C%20NY) · 3 min | Choose a time through Thu, Dec 24, 2026 | Free entry |
| [Learn to juggle](https://bryantpark.org/activities/juggling) · Bryant Park | [6 · Grand Central](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Bryant%20Park%2C%20Upper%20Terrace%2C%20New%20York%2C%20NY) · 11 min | Dec 14, Dec 15, Dec 16 and more · 12 pm | Free |
| [Grand Central tasting walk](https://grandcentralterminal.com/grand-central-market/) · Grand Central Market | [6 · Grand Central](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Grand%20Central%20Market%2C%20Lexington%20Ave%20and%20E%2043rd%20St%2C%20New%20York%2C%20NY) · 2 min | Choose a time | Pay for food |
| [Dungeons & Dragons](https://www.hexnyc.com/hexddencounters/) · Hex & Co. Union Square | [6 · 14 St–Union Sq](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=801%20Broadway%2C%20New%20York%2C%20NY) · 6 min | Mon · 7 pm | Check fee |
| [Union Square food crawl](https://grownyc.org/locations/union-square-greenmarket/) · Union Square Greenmarket | [6 · 14 St–Union Sq](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=E%2017th%20St%20and%20Broadway%2C%20New%20York%2C%20NY) · 4 min | Mon, Wed, Fri, Sat · 8 am | Free entry |
| [Morningside Open Run](https://prod.nyrr.org/races-and-events/2026/morningside-park) · Morningside Park | [2 · Central Park North](https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=W%20110th%20St%20%26%20Manhattan%20Ave%2C%20New%20York%2C%20NY) · 15 min | Sat · 9 am | Free |

## Event maintenance

Run `node build.cjs` and `node test.cjs` before publishing. The first command refreshes this table and the standalone HTML. Keep the station order, indoor and social tags, and outing pairs in planner.js in sync with the listings.

Edit [events.js](events.js) on main. Keep IDs stable for shared links. Enter public venue information only. Check organizer links, prices, holiday closures, event end dates and admission terms regularly. Update the review date after a full check.

- Use dates for explicit YYYY-MM-DD listings and time for a 24-hour New York start. Add end if known. Calendar holds default to one hour when the end is unknown.
- Use days for published weekly windows, with Sunday as 0. For longer intervals, set repeat in days after the first listed date. Use until for seasonal limits. Generated occurrences are labeled as usual schedules.
- Without dates or days the app offers proposed meetups. Use allowed for permitted weekdays, from and until for boundaries and times for bookable options.
- The default browse window projects eight weeks of recurring options. A specific date can search further. Past starts disappear automatically. Availability, cancellations and new program listings require manual review.

This is a dependency-free static site served from the main branch root by GitHub Pages. Open index.html for a local preview. Run `node test.cjs` in this directory for data, sharing, expiry and calendar checks.
