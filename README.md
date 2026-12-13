# Off the 6

[Explore NYC outings](https://kejjeh.github.io/off-the-six/)

Find a plan near the 6 train, especially on the Upper East Side. The 2 is included as an alternate route.

1. Filter by time, stop, activity, format or price. Open a card for directions, links and dates.
2. Add a few dates to **My picks** and send the plan link.
3. A friend can mark **Works for me** and send a reply link. Open the reply to save a date or download a calendar file.

Picks stay in this browser when local storage is available. A link contains outing IDs and times in the URL fragment. Anyone with the link can view those choices. Each link is a snapshot. There are no accounts, analytics scripts, live RSVPs or automated bookings.

## Event maintenance

Edit [events.js](events.js) on main. Keep IDs stable for shared links. Enter public venue information only. Check organizer links, prices, holiday closures, event end dates and admission terms regularly. Update the review date after a full check.

- Use dates for explicit YYYY-MM-DD listings and time for a 24-hour New York start. Add end if known. Calendar holds default to one hour when the end is unknown.
- Use days for published weekly windows, with Sunday as 0. For longer intervals, set repeat in days after the first listed date. Use until for seasonal limits. Generated occurrences are labeled as usual schedules.
- Without dates or days the app offers proposed meetups. Use allowed for permitted weekdays, from and until for boundaries and times for bookable options.
- The default browse window projects eight weeks of recurring options. A specific date can search further. Past starts disappear automatically. Availability, cancellations and new program listings require manual review.

This is a dependency-free static site served from the main branch root by GitHub Pages. Open index.html for a local preview. Run `node test.cjs` in this directory for data, sharing, expiry and calendar checks.
