# Otter Design & Implementation Decisions

1. **Extra jobs in the driver list (§10):** Two funded orders (`SCR-1039` and `SCR-1040`) are loads too heavy for a tempo (`Truck` and `Trailer`). They show "Needs a truck" or "Needs a trailer" in the job list, and their detail page explains why Imran's tempo cannot carry them and offers "Back to jobs". Imran can never accept an order whose code nobody can read.
2. **"Change price or time" (§4.2):** Opens a form with an optional expected price per kg, pickup date, and time slot. Recyclers see the expected price on the listing. Updating queues fresh demo offers if no unexpired offer remains.
3. **Returned load:** The fares are the trip out and the trip back (`2 × fare`), and the driver receives both. A recycler at fault has it taken from the deposit refund; a factory at fault has it taken from its next payout (`pendingFeePaise`).
4. **New price:** Must be above `0` and strictly below the agreed price.
5. **Maximum post:** `25,000 kg`, matching the largest vehicle (`Trailer`). Entering more shows "Post up to 25,000 kg at a time."
6. **ETA:** `1 minute per km`, scaled by how much of the 8-second demo drive (`driveMs = 8000`) is left. Imran starts in Naroda, so the first drive to Vatva GIDC (12 km) also shows 12 minutes.
7. **Documents:** Sample invoice and e-way bill are attached automatically when an order is funded, labelled "Sample documents for demo".
8. **Switch role:** Switches to the seeded demo user of that role (`demoUserId`). A newly signed-up user logs in with their own mobile number.
9. **Areas:** Vatva GIDC, Odhav GIDC, Naroda, Sanand, and Kalol, with fixed pairwise distances. Signup offers Vatva GIDC, Naroda, and Sanand.
