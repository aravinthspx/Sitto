// Captures crisp 1920x1080 stills of real interactions in SITTO (mock mode,
// fictional demo data) plus the screen position of every element we click,
// so the Remotion edit can animate a cursor onto the exact target.
//
// Run with the mock dev server up:  npm --prefix ../../frontdend run dev -- --mode mock --port 5174
//                                   node capture.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const BASE = process.env.SITTO_URL || 'http://localhost:5174';
const OUT_URL = new URL('../remotion/public/shots/', import.meta.url);
const OUT = fileURLToPath(OUT_URL);
const BOXES = new URL('../remotion/src/boxes.json', import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const DPR = 4 / 3; // 1440x810 CSS px -> 1920x1080 image
const boxes = {};
// Fixed campus time so the booking window is open and the clock reads well
const CLOCK = new Date('2026-11-30T10:31:56+05:30');

const b = await chromium.launch({ headless: true });

const anyRole = (p, name) =>
  p.getByRole('link', { name }).or(p.getByRole('button', { name })).first();

async function desktop() {
  const ctx = await b.newContext({
    viewport: { width: 1440, height: 810 },
    deviceScaleFactor: DPR,
    permissions: ['notifications'],
  });
  const p = await ctx.newPage();
  await p.clock.install({ time: CLOCK });
  const shot = async (name, wait = 700) => {
    await p.waitForTimeout(wait);
    await p.screenshot({ path: OUT + `${name}.png` });
    console.log('shot', name);
  };
  const box = async (name, loc) => {
    const r = await loc.boundingBox();
    boxes[name] = { x: (r.x + r.width / 2) * DPR, y: (r.y + r.height / 2) * DPR, w: r.width * DPR, h: r.height * DPR };
  };

  // 1. Sign in
  await p.goto(BASE + '/login');
  await p.getByRole('button', { name: 'Got it' }).click().catch(() => {});
  await shot('login-empty', 1200);
  await box('login-email', p.locator('input[type=email]'));
  await p.locator('input[type=email]').pressSequentially('demo.student@srmist.edu.in', { delay: 10 });
  await p.locator('input[type=password]').fill('demo-pass');
  await box('login-submit', p.getByRole('button', { name: /Sign in to SITTO/ }));
  await shot('login-filled');
  await p.getByRole('button', { name: /Sign in to SITTO/ }).click();
  await p.waitForURL((u) => !u.pathname.startsWith('/login'));

  // 2. Dashboard with the live clock ticking
  await p.waitForTimeout(1500);
  for (let i = 0; i < 4; i++) {
    await p.screenshot({ path: OUT + `dash-${i}.png` });
    await p.waitForTimeout(1000);
  }
  const find = p.getByRole('link', { name: 'Find Seats' }).first();
  await box('dash-find', find);

  // 3. Campus -> building -> floor -> room
  await find.click();
  await p.waitForURL(/campus/);
  await shot('campus', 1200);
  const bld = anyRole(p, /CSE Block/);
  await box('campus-cse', bld);
  await bld.click();
  await p.waitForURL(/BLD01/);
  await shot('building', 1200);
  const fl = anyRole(p, /Third Floor/);
  await box('building-fl3', fl);
  await fl.click();
  await p.waitForURL(/floor/);
  await shot('floor', 1200);
  const room = anyRole(p, /View Seats & Reserve/);
  await box('floor-lab4', room);
  await room.click();
  await p.waitForURL(/space/);
  await p.waitForTimeout(1500);

  // 4. The 3D seat map: scroll it into view, then drag to turn the room
  const stage = p.locator('.seat3d-stage');
  await p.evaluate(() => {
    const el = document.querySelector('.seat3d-stage');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 150);
  });
  await shot('map-3d', 900);
  const s = await stage.boundingBox();
  const sx = s.x + s.width * 0.1;
  const sy = s.y + s.height * 0.55;
  const path = [];
  for (let i = 1; i <= 24; i++) path.push([sx + i * 7, sy - i * 0.8]); // turn right
  for (let i = 23; i >= -14; i--) path.push([sx + i * 7, sy - i * 0.8]); // swing back
  for (let i = -13; i <= 0; i++) path.push([sx + i * 7, sy - i * 0.8]); // settle
  await p.mouse.move(sx, sy);
  await p.mouse.down();
  let f = 0;
  for (const [x, y] of path) {
    await p.mouse.move(x, y);
    await p.waitForTimeout(30);
    await p.screenshot({ path: OUT + `drag-${String(f).padStart(2, '0')}.png` });
    boxes[`drag-${f}`] = { x: x * DPR, y: y * DPR };
    f++;
  }
  await p.mouse.up();
  boxes.dragFrames = f;
  await p.getByRole('button', { name: 'Reset view' }).click();
  await p.mouse.move(5, 5);
  await shot('map-reset', 900);

  // 5. Pick seat A11
  const seat = p.getByRole('button', { name: /^Seat A11/ });
  await box('seat-a11', seat);
  await seat.hover();
  await shot('map-hover', 500);
  await seat.click();
  await p.mouse.move(5, 5);
  await shot('map-picked', 900);

  // Top view
  const top = p.getByRole('tab', { name: 'Top view' });
  await box('map-topview', top);
  await top.click();
  await shot('map-top', 1100);
  await p.getByRole('tab', { name: '3D room' }).click();
  await p.waitForTimeout(800);

  // 6. Time + duration + confirm
  await p.evaluate(() => {
    const el = document.getElementById('booking-summary');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 110);
  });
  await shot('summary', 900);
  const t11 = p.getByRole('button', { name: /11:00 am/ });
  await box('summary-11', t11);
  await t11.click();
  await p.waitForTimeout(300);
  const hrs = p.getByRole('button', { name: /2 hrs/ });
  await box('summary-2h', hrs);
  await hrs.click();
  await shot('summary-picked', 700);
  await p.evaluate(() => {
    const el = document.getElementById('booking-summary');
    window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY - 780);
  });
  await shot('summary-ready', 800);
  const confirm = p.getByRole('button', { name: /Confirm Reservation/ });
  await box('summary-confirm', confirm);
  await confirm.click();
  await p.getByText('Reservation Successfully Confirmed').waitFor();
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('pass-top', 1200);
  await p.evaluate(() => window.scrollTo(0, 560));
  await shot('pass-qr', 900);

  // 7. Supporting features (in-app navigation keeps the mock booking)
  await p.getByRole('link', { name: 'My Reservations' }).first().click();
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('reservations', 1500);
  await p.getByRole('link', { name: 'Notifications' }).first().click();
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('notifications', 1500);
  await p.getByRole('link', { name: 'Home' }).first().click();
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('dash-booked', 1500);
  await ctx.close();
}

async function admin() {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: DPR });
  const p = await ctx.newPage();
  await p.clock.install({ time: CLOCK });
  await p.goto(BASE + '/login');
  await p.getByRole('button', { name: 'Got it' }).click().catch(() => {});
  await p.getByRole('tab', { name: /Admin/ }).click().catch(() => {});
  await p.locator('input[type=email]').fill('admin.demo@srmist.edu.in');
  await p.locator('input[type=password]').fill('demo-pass');
  await p.locator('button[type=submit]').click();
  await p.waitForTimeout(2500);
  await p.goto(BASE + '/admin');
  await p.waitForTimeout(2500);
  await p.screenshot({ path: OUT + 'admin.png' });
  console.log('shot admin', p.url());
  await ctx.close();
}

async function mobile() {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.clock.install({ time: CLOCK });
  await p.goto(BASE + '/login');
  await p.getByRole('button', { name: 'Got it' }).click().catch(() => {});
  await p.locator('input[type=email]').fill('demo.student@srmist.edu.in');
  await p.locator('input[type=password]').fill('demo-pass');
  await p.getByRole('button', { name: /Sign in to SITTO/ }).click();
  await p.waitForURL((u) => !u.pathname.startsWith('/login'));
  await p.waitForTimeout(1500);
  await p.screenshot({ path: OUT + 'mobile-dash.png' });
  await p.goto(BASE + '/campus');
  await anyRole(p, /CSE Block/).click();
  await anyRole(p, /Third Floor/).click();
  await anyRole(p, /View Seats & Reserve/).click();
  await p.waitForURL(/space/);
  await p.waitForTimeout(1500);
  await p.getByRole('button', { name: /^Seat A11/ }).tap();
  await p.evaluate(() => {
    const el = document.querySelector('.seat3d-stage');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 120);
  });
  await p.waitForTimeout(900);
  await p.screenshot({ path: OUT + 'mobile-map.png' });
  console.log('shot mobile');
  await ctx.close();
}

try {
  await desktop();
  await admin();
  await mobile();
} finally {
  fs.writeFileSync(BOXES, JSON.stringify(boxes, null, 1));
  await b.close();
}
