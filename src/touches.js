/* Where the finger is in each phone recording (read from the frames). See finger.js for the two shapes.
   A recording that changes needs its times here checked again. */
const tap = (t, x, y) => ({t, x, y});
const swipe = (t, d, from, to) => ({t, d, from: [0.6, from], to: [0.56, to]});
const up = (t, d = 0.6) => swipe(t, d, 0.76, 0.46); // finger up: the page moves on
const down = (t, d = 0.6) => swipe(t, d, 0.42, 0.72);

export const TOUCHES = {
  'bridge/onboarding': [tap(3.15, .5, .86), tap(4.62, .5, .53), tap(5.18, .5, .65), tap(6.14, .5, .53), tap(7.15, .5, .41), tap(7.98, .5, .86)],
  'bridge/nice-try': [{t: 1.9, d: 1.15, from: [.19, .86], to: [.82, .86]}, tap(9.4, .5, .93)],
  'bridge/gift': [tap(3.62, .5, .86), tap(5.78, .5, .41), tap(6.5, .5, .41), tap(7.2, .5, .41), tap(11.18, .5, .81)],
  'bridge/shop': [tap(1.3, .18, .08), up(3.2), down(4.7), tap(7.15, .38, .57), tap(8.82, .5, .68), tap(11.4, .62, .57), up(12.35, .8)],
  'bridge/achievements': [tap(1.1, .09, .1), tap(3.05, .76, .08), up(4.95), up(6.12), tap(7.35, .66, .68)],
  'bridge/paywall': [tap(1.42, .9, .08), up(4.15, .75), up(6.05, .9)],
  'bridge/stats': [tap(.18, .1, .09), tap(1.5, .5, .94), up(3.5), up(5.25), up(6.9), up(8.1), down(9.4, .7), down(10.45, .7), tap(12.6, .5, .12)],

  'lady-di-bride/browse': [tap(.8, .83, .33), tap(1.82, .5, .33), tap(2.62, .83, .33)],
  'lady-di-bride/select': [tap(.12, .73, .55), up(.4, .7), tap(1.2, .27, .66), tap(1.7, .73, .66), tap(3.3, .5, .94)],
  'lady-di-bride/sizes': [tap(.4, .85, .47), tap(1.2, .85, .55), up(1.8, .9), tap(3.0, .85, .54)],
  'lady-di-bride/custom': [tap(.5, .82, .74), up(.85, .5), tap(2.0, .8, .5), tap(2.95, .5, .82), tap(3.35, .5, .82)],
  'lady-di-bride/bulk': [up(.95), tap(1.9, .85, .66), tap(2.4, .85, .82), up(2.85)],
  'lady-di-bride/pay': [up(.1, 1.0), tap(1.45, .5, .68), tap(2.35, .73, .58)],
  'lady-di-bride/placed': [up(1.45, .8), down(2.5, .8)],

  'shoestore/new-home': [up(1.0, .9), up(2.2, .9), down(5.05, 1.0)],
  'shoestore/new-catalog': [tap(1.48, .18, .53)],
  'shoestore/new-product': [up(.35, .95), tap(2.05, .31, .59), tap(3.3, .5, .75)],

  'siply/fill': [tap(.4, .42, .57), tap(2.9, .42, .57), tap(5.12, .42, .57), tap(6.9, .42, .57)],
  'velotracker/tour': [tap(.9, .5, .93), up(2.05, .9), tap(4.95, .5, .55), tap(9.65, .07, .09)],
};
