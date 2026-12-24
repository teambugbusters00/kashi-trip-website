# Shri Kashi Trip — independent redesign concept
A mobile-first travel experience prototype by [KLYRO Labs](https://klyrolabs.in). Not affiliated with or operated by Shri Kashi Trip. No real booking, payment, personal-data collection, or dispatch of enquiries.

## Demo
- Three-mode cab fare calculator with six vehicles, local time/km packages, airport transfer and outstation minimum billable kilometres.
- Destination filtering, boat option cards, and clickable vehicle comparisons.
- Rule-based Smart Kashi Yatra Planner: selected sights, duration, travel pace, group size, preferences, editable order and downloadable enquiry summary.
- Clearly marked reference estimates and unscheduled destinations, no invented customer reviews or availability.
- Original SVG illustration and custom CSS; no third-party photo assets or copied logos.

Run locally: `python3 -m http.server 8000`, then open http://localhost:8000.
Deploy as a static site from repository root, with no build command.
Published reference fares: [official website](https://shrikashitrip.com/) and [boat information](https://shrikashitrip.com/boat-booking-in-varanasi-for-ganga-aarti/). Always confirm actual pricing, capacity, road distance and availability. Visuals are illustrative.

### Added in the enhanced demo
- Three curated trip templates, side-by-side trip comparison, interactive schematic destination explorer.
- Browser-local departure checklist and save/restore itinerary, print-friendly plan. No tracking or transmission to a server.

### Photo-rich multi-page edition
Ten separate pages: Home, Tours, Cabs, Boats, Stays, Family, Destinations, Gallery, Planner, Travel Guide. Original scroll-responsive 3D cab rendered with Canvas; no external animation package. Eight genuine destination photographs from Wikimedia Commons are stored locally, resized and WebP encoded. Original license terms and credits remain attached; see gallery.html#photo-credits and PHOTO_CREDITS.md. Vehicle visuals are illustrative; the accommodation page does not represent verified hotel inventory.

### Page-wide 3D route (reference revision)
The cab is a transparent, click-through canvas overlay that travels along a winding gold SVG route directly over the website. It begins on the upper right, sweeps diagonally left and down on scroll, and follows additional section-dependent waypoints. No floating card. The visible motion toggle and reduced-motion preference allow visitors to disable it. The larger interactive cab model remains on the dedicated Cabs page.

Performance revision: scroll events are coalesced into a single animation frame; the 3D model is repainted only when its quantized orientation or canvas size changes. CSS transform compositing moves the cab; the route is static and no continuous render loop runs.
