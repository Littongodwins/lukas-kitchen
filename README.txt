LUKAS KITCHEN LTD — ONLINE FOOD & CATERING WEBSITE

Open index.html or serve the folder via an HTTP server. Keep the relative file structure intact.
- Six static website pages with responsive layouts, gallery, menu, outdoor experiences and order bag.
- Native locally hosted HD MP4 video clips, no social redirect required.
- Itemized WhatsApp order, catering quotation and contact enquiry handoff to the business number.
- Ordering is a direct message handoff; the customer sends the prepared message in WhatsApp and management handles price, scheduling, payment and fulfilment.
- No live payments backend. Catering availability uses booking-capacity.json and an optional live counts API; maximum five confirmed events per day. Requests are not reservations. Dates without authoritative counts require confirmation by the team. Never fill the calendar with invented confirmed bookings.
- For media origins, see PHOTO-SOURCES.md.
- Delivery rates: dedicated delivery.html page with nine published corridors, individual/bulky and further-area rates. Checkout includes selected corridor, package size, rate guidance and preferred address in the WhatsApp order.
- If an API endpoint is configured in booking-capacity.json, it must return confirmedCounts (date-to-count), trackedFrom, trackedThrough and updatedAt. The service must atomically reject a sixth confirmed booking and support cancellations. The public site checks again before opening WhatsApp. Never put administrator credentials or customer data in this public file.

- Live booking register: https://lukas-kitchen-booking-register.godwin-1995.chatgpt.site/admin (only approved signed-in management can confirm or cancel). Enter existing confirmed future events before marking the calendar up to date.

Operations dashboard: https://lukas-kitchen-booking-register.godwin-1995.chatgpt.site/admin
The website reads live menus and catering package prices from the shared service. Customer order and catering request forms submit a pending record and display its reference; the customer can then continue on WhatsApp. Price snapshots are validated server-side. Staff manage order status, confirmed events, menu availability, item descriptions, and catering menu and tier prices. Direct WhatsApp or phone orders can be added manually by staff.

Booking update: use the single availability calendar to choose a catering date. A maximum of five confirmed events can be recorded per day. Customers receive a unique enquiry reference and provide an email address for documents. Staff issue final quotations and record verified payments in the protected dashboard; PDF links can be shared manually through WhatsApp or email. Automatic transactional email is prepared but requires authorized sender credentials.
