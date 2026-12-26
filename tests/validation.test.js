// Unit tests: pure functions only, no database. Written from the rules in docs/testing/test-cases.md.
const { validateQuantity, validatePickup, orderTotal } = require('../lib/validation');

// A fixed "now": Thursday 10 December 2026, 09:00 local time
const NOW = new Date(2026, 11, 10, 9, 0).getTime();
const opts = { now: NOW, openHour: 7, closeHour: 17 };
const pickup = (time, day = '2026-12-11') => ({ pickup_time: `${day}T${time}` });

describe('validateQuantity', () => {
  it.each([
    ['0 (below minimum)', 0, false],
    ['1 (exact minimum)', 1, true],
    ['20 (exact maximum)', 20, true],
    ['21 (above maximum)', 21, false]
  ])('quantity of %s -> valid: %s', (label, qty, expected) => {
    expect(validateQuantity(String(qty)).valid).toBe(expected);
  });

  it.each([['abc'], [''], ['5abc'], ['1.5'], ['-3']])('rejects %j', (raw) => {
    expect(validateQuantity(raw).valid).toBe(false);
  });

  it('rejects a missing value without throwing', () => {
    expect(validateQuantity(undefined).valid).toBe(false);
  });

  it('accepts surrounding spaces', () => {
    expect(validateQuantity(' 7 ')).toEqual({ valid: true, value: 7 });
  });
});

describe('validatePickup: opening hours (four-value boundary set)', () => {
  it.each([
    ['06:59 (one minute before opening)', '06:59', false],
    ['07:00 (opening time)',              '07:00', true],
    ['17:00 (closing time)',              '17:00', true],
    ['17:01 (one minute after closing)',  '17:01', false]
  ])('pickup at %s -> valid: %s', (label, time, expected) => {
    expect(validatePickup(pickup(time), opts).valid).toBe(expected);
  });

  it('gives the opening-hours message outside the hours', () => {
    const r = validatePickup(pickup('06:59'), opts);
    expect(r.errors).toEqual(['The cafeteria is open 7:00–17:00. Choose a pickup time within these hours.']);
  });
});

describe('validatePickup: lead time', () => {
  it('rejects a pickup 9 minutes from now', () => {
    const r = validatePickup(pickup('09:09', '2026-12-10'), opts);
    expect(r.errors).toEqual(['Pickup time must be at least 10 minutes from now.']);
  });

  it('accepts a pickup exactly 10 minutes from now', () => {
    expect(validatePickup(pickup('09:10', '2026-12-10'), opts).valid).toBe(true);
  });

  it('rejects a pickup in the past', () => {
    expect(validatePickup(pickup('12:00', '2026-12-09'), opts).valid).toBe(false);
  });

  it.each([[''], ['not a date'], [undefined]])('rejects a pickup of %j', (raw) => {
    const r = validatePickup({ pickup_time: raw }, opts);
    expect(r.errors).toContain('Please choose a valid pickup date and time.');
  });
});

describe('validatePickup: notes and output', () => {
  it.each([
    ['255 characters (exact maximum)', 255, true],
    ['256 characters (above maximum)', 256, false]
  ])('notes of %s -> valid: %s', (label, length, expected) => {
    const r = validatePickup({ ...pickup('12:00'), notes: 'a'.repeat(length) }, opts);
    expect(r.valid).toBe(expected);
  });

  it('counts notes after trimming', () => {
    const r = validatePickup({ ...pickup('12:00'), notes: '  ' + 'a'.repeat(255) + '  ' }, opts);
    expect(r.valid).toBe(true);
    expect(r.value.notes).toHaveLength(255);
  });

  it('accepts ñ and apostrophes in notes', () => {
    const r = validatePickup({ ...pickup('12:00'), notes: "Peñafrancia O'Brien, no onions" }, opts);
    expect(r.valid).toBe(true);
  });

  it('turns the browser value into a MySQL date', () => {
    expect(validatePickup(pickup('12:00'), opts).value.pickup_time).toBe('2026-12-11 12:00:00');
  });

  it('handles a missing body without throwing', () => {
    expect(validatePickup(undefined, opts).valid).toBe(false);
  });
});

describe('orderTotal', () => {
  it('adds quantity times unit price: 2 x 75.00 + 1 x 25.00 = 175.00', () => {
    expect(orderTotal([{ quantity: 2, unit_price: 75 }, { quantity: 1, unit_price: 25 }])).toBe(175);
  });

  it('does not drift on decimals: 3 x 0.10 = 0.30', () => {
    expect(orderTotal([{ quantity: 3, unit_price: 0.1 }])).toBe(0.3);
  });

  it('is zero for an empty order', () => {
    expect(orderTotal([])).toBe(0);
  });
});
