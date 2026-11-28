# SITTO demo video: narration script and shot list

**Runtime:** 71.6 s (2,148 frames at 30 fps, 1920×1080)
**Audience:** classmates and judges (DSA mini project, 21CSC201J)
**Voice:** Kokoro-82M, voice `af_heart`, US English

All footage is real interaction with the SITTO frontend in mock mode, using fictional demo accounts (`demo.student@…`) and fictional data. A "Demo · fictional mock data" chip stays on screen whenever app footage is shown.

| # | Time | Scene | On-screen action | Result shown | Narration | On-screen text |
|---|---|---|---|---|---|---|
| 1 | 0:00–0:06 | Hook | Seat grid fills red one seat at a time; a "FULL" stamp lands | The problem: no free seat after the climb | "Free period. You climb three floors to the lab... and every seat is taken." | "Free period." → "Three floors up." → "Every seat: taken." / FULL |
| 2 | 0:06–0:11 | Reveal | Logo and wordmark spring in on ink | Product name and promise | "Meet SITTO: live seat booking for your campus labs and libraries." | SITTO · Live seat booking for campus labs & libraries · EVERY SEAT ACCOUNTED FOR |
| 3 | 0:11–0:21 | Dashboard | Cursor clicks email, typing, clicks "Sign in"; zoom to clock, then to the free-seat count | Live IST clock ticking, booking window open, 100 seats free | "Sign in with your student account." / "Your dashboard shows campus time, whether booking is open, and how many seats are free right now." | Callouts: "Live campus time · IST", "Booking window open", "100 seats free right now" |
| 4 | 0:21–0:27 | Find | Clicks CSE Block → Third Floor → "View Seats & Reserve" on Computer Lab 4 | Arrives at the room | "Pick a building, then a floor, then a room. Say, Computer Lab 4 on the third floor." | Breadcrumb: CSE Block › Third floor › Computer Lab 4 |
| 5 | 0:27–0:43 | 3D seat map | Real drag rotates the 3D room; reset; hover and click seat A11; click "Top view" | Room turns; A11 picked with a pin; flat plan | "Here's the room in 3D. Drag to turn it. The whiteboard marks the front, and colours show what's free, reserved, or taken." / "Tap a green seat to pick it, and a pin marks your choice. Prefer a flat plan? Switch to top view." | "Drag to turn the room", "Whiteboard = front of the room", legend Free / Reserved / Taken, "A11 · your pick", "Flat top-down plan" |
| 6 | 0:43–0:57 | Book | Click 11:00 am, click 2 hrs, click "Confirm Reservation"; zoom to QR, then to check-in deadline | Reservation confirmed, QR pass (Ref RES1024), check in by 11:15 | "Choose a start time, and how long you need. Up to three hours." / "Confirm, and you get a QR pass. Scan it at the door within fifteen minutes, or the seat goes back to everyone else." | "1 to 3 hours", "Booked · seat A11", "Scan at the door", "Check in within 15 min, or the seat is released" |
| 7 | 0:57–1:06 | Montage | My Reservations zoom; two phones slide in; admin console | Bookings list, mobile layout, staff console | "Your bookings live in one place. It works on your phone. And staff get an admin console for the whole campus." | "My Reservations", "On your phone", "Admin console · prototype" |
| 8 | 1:06–1:12 | Outro | Logo, tagline, link | Call to action | "SITTO. Find a seat before the bell." | Find a seat before the bell. · Try it → sitto-self.vercel.app · React · Flask · Supabase — DSA Mini Project · 21CSC201J · Demo footage uses fictional mock data |

The admin console was captured without a mocked admin API, so its counters read zero. It is labelled "prototype" in the video.

## Sound design

- **Music:** an original 96 BPM lo-fi loop (Cmaj9–Am9–Fmaj7–G6) at about 24 % volume. It ducks to about 7.5 % under every narration line, with 8-frame ramps, and fades out over the last 2.5 s.
- **SFX:**
  - click on every cursor click
  - typing on login
  - pops for seats, legend and stamp
  - whoosh on scene changes
  - rising swell into the reveal
  - success chime when the booking confirms
- **Measured mix:**
  - narration sections: about −25 dB RMS
  - ducked music: about 10 dB lower than it is between lines
  - peak: −4.3 dBFS, no clipping
