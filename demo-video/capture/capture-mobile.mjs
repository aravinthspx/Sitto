// Captures the SITTO flow at phone size (390x844 CSS px at 3x -> 1170x2532 PNGs)
// for the vertical Short, plus the position of everything tapped (boxes-mobile.json).
// Mock mode, fictional demo data only.
//
// Run with the mock dev server up:  npm --prefix ../../frontdend run dev -- --mode mock --port 5174
//                                   node capture-mobile.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const BASE = process.env.SITTO_URL || 'http://localhost:5174';
const OUT = fileURLToPath(new URL('../remotion/public/shots/m/', import.meta.url));
const BOXES = new URL('../remotion/src/boxes-mobile.json', import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const DPR = 3;
const CLOCK = new Date('2026-11-30T10:31:56+05:30');
const boxes = {};

const b = await chromium.launch({ headless: true });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
await p.clock.install({ time: CLOCK });

const anyRole = (name) => p.getByRole('link', { name }).or(p.getByRole('button', { name })).first();
const shot = async (name, wait = 700) => {
  await p.waitForTimeout(wait);
  await p.screenshot({ path: OUT + `${name}.png` });
  console.log('shot', name);
};
const box = async (name, loc) => {
  const r = await loc.boundingBox();
  boxes[name] = { x: Math.round((r.x + r.width / 2) * DPR), y: Math.round((r.y + r.height / 2) * DPR) };
};
// Scroll so the element's top sits `top` CSS px below the top of the screen
const scrollTo = async (loc, top = 120) => {
  const r = await loc.boundingBox();
  await p.evaluate(([y]) => window.scrollBy(0, y), [r.y - top]);
  await p.waitForTimeout(400);
};

try {
  // Sign in
  await p.goto(BASE + '/login');
  await p.getByRole('button', { name: 'Got it' }).click().catch(() => {});
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('login-empty', 1200);
  const email = p.locator('input[type=email]');
  await scrollTo(email, 330);
  await shot('login-form', 300);
  await box('login-email', email);
  await email.pressSequentially('demo.student@example.com', { delay: 10 });
  await p.locator('input[type=password]').fill('demo-pass');
  const submit = p.getByRole('button', { name: /Sign in to SITTO/ });
  await box('login-submit', submit);
  await shot('login-filled');
  await submit.tap();
  await p.waitForURL((u) => !u.pathname.startsWith('/login'));

  // Dashboard, clock ticking
  await p.waitForTimeout(1500);
  for (let i = 0; i < 3; i++) {
    await p.screenshot({ path: OUT + `dash-${i}.png` });
    await p.waitForTimeout(1000);
  }
  await p.evaluate(() => window.scrollTo(0, 520));
  await shot('dash-scroll', 600);
  await p.evaluate(() => window.scrollTo(0, 0));

  // Campus -> building -> floor
  await p.goto(BASE + '/campus');
  await shot('campus', 1200);
  const bld = anyRole(/CSE Block/);
  await box('campus-cse', bld);
  await bld.tap();
  await p.waitForURL(/BLD01/);
  await shot('building', 1200);
  const fl = anyRole(/Third Floor/);
  await box('building-fl3', fl);
  await fl.tap();
  await p.waitForURL(/floor/);
  await shot('floor', 1200);
  const room = anyRole(/View Seats & Reserve/);
  await scrollTo(room, 520);
  await shot('floor-room', 400);
  await box('floor-room', room);
  await room.tap();
  await p.waitForURL(/space/);
  await p.waitForTimeout(1500);

  // 3D room: drag to turn it
  const stage = p.locator('.seat3d-stage');
  await scrollTo(stage, 150);
  await shot('map-3d', 900);
  const s = await stage.boundingBox();
  const sx = s.x + s.width * 0.35;
  const sy = s.y + s.height * 0.6;
  const path = [];
  for (let i = 1; i <= 16; i++) path.push([sx + i * 5, sy - i * 0.6]);
  for (let i = 15; i >= -10; i--) path.push([sx + i * 5, sy - i * 0.6]);
  for (let i = -9; i <= 0; i++) path.push([sx + i * 5, sy - i * 0.6]);
  await p.mouse.move(sx, sy);
  await p.mouse.down();
  let f = 0;
  for (const [x, y] of path) {
    await p.mouse.move(x, y);
    await p.waitForTimeout(30);
    await p.screenshot({ path: OUT + `drag-${String(f).padStart(2, '0')}.png` });
    boxes[`drag-${f}`] = { x: Math.round(x * DPR), y: Math.round(y * DPR) };
    f++;
  }
  await p.mouse.up();
  boxes.dragFrames = f;
  await p.getByRole('button', { name: 'Reset view' }).tap();
  await shot('map-reset', 900);

  // Pick A11
  const seat = p.getByRole('button', { name: /^Seat A11/ });
  await box('seat-a11', seat);
  await seat.tap();
  await shot('map-picked', 900);
  const top = p.getByRole('tab', { name: 'Top view' });
  await box('map-topview', top);
  await top.tap();
  await shot('map-top', 1100);
  await p.getByRole('tab', { name: '3D room' }).tap();
  await p.waitForTimeout(800);

  // Time, duration, confirm
  const t11 = p.getByRole('button', { name: /11:00 am/ });
  await scrollTo(t11, 260);
  await shot('summary', 600);
  await box('summary-11', t11);
  await t11.tap();
  await p.waitForTimeout(300);
  const hrs = p.getByRole('button', { name: /2 hrs/ });
  await box('summary-2h', hrs);
  await hrs.tap();
  await shot('summary-picked', 700);
  const confirm = p.getByRole('button', { name: /Confirm Reservation/ });
  await scrollTo(confirm, 600);
  await shot('summary-ready', 600);
  await box('summary-confirm', confirm);
  await confirm.tap();
  await p.getByText('Reservation Successfully Confirmed').waitFor();
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('pass-top', 1200);
  const qrBox = await p.evaluate(() => {
    const el = [...document.querySelectorAll('svg, canvas, img')].find((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 140 && Math.abs(r.width - r.height) < 8;
    });
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { y: r.top + window.scrollY };
  });
  if (qrBox) await p.evaluate(([y]) => window.scrollTo(0, y - 200), [qrBox.y]);
  else await p.evaluate(() => window.scrollTo(0, 600));
  await shot('pass-qr', 900);

  // My Reservations
  const nav = p.getByRole('link', { name: /Bookings/ }).last();
  await box('nav-bookings', nav);
  await nav.tap();
  await p.waitForURL(/reserv|booking/);
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot('reservations', 1500);
} finally {
  fs.writeFileSync(BOXES, JSON.stringify(boxes, null, 1));
  await ctx.close();
  await b.close();
}
