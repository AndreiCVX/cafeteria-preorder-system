// Pure validation and calculation helpers: no Express, no database.
// The controllers call these, and tests/validation.test.js tests them directly.

const MIN_QTY = 1;
const MAX_QTY = 20;
const MAX_NOTES = 255;
const MIN_LEAD_MINUTES = 10;

// Quantity must be a whole number from 1 to 20 ("5abc", "1.5" and "" are rejected)
function validateQuantity(raw) {
  const text = String(raw === undefined || raw === null ? '' : raw).trim();
  if (!/^\d+$/.test(text)) return { valid: false, value: null };
  const qty = parseInt(text, 10);
  return { valid: qty >= MIN_QTY && qty <= MAX_QTY, value: qty };
}

// Pickup time and notes for a new order.
// options.now is a timestamp in milliseconds (defaults to the current time).
function validatePickup({ pickup_time, notes } = {}, { now = Date.now(), openHour = 7, closeHour = 17 } = {}) {
  const errors = [];
  const raw = String(pickup_time || '').trim();
  const pickup = new Date(raw);

  if (!raw || isNaN(pickup.getTime())) {
    errors.push('Please choose a valid pickup date and time.');
  } else {
    if (pickup.getTime() < now + MIN_LEAD_MINUTES * 60 * 1000) {
      errors.push('Pickup time must be at least 10 minutes from now.');
    }
    const hour = pickup.getHours() + pickup.getMinutes() / 60;
    if (hour < openHour || hour > closeHour) {
      errors.push(`The cafeteria is open ${openHour}:00–${closeHour}:00. Choose a pickup time within these hours.`);
    }
  }

  const cleanNotes = String(notes || '').trim();
  if (cleanNotes.length > MAX_NOTES) errors.push('Notes must be 255 characters or fewer.');

  const mysqlDate = raw.replace('T', ' ') + (raw.length === 16 ? ':00' : '');
  return { valid: errors.length === 0, errors, value: { pickup_time: mysqlDate, notes: cleanNotes } };
}

// Order total in pesos, worked out in centavos so 3 x 0.10 is exactly 0.30
function orderTotal(items) {
  const centavos = items.reduce((sum, i) => sum + Math.round(Number(i.unit_price) * 100) * i.quantity, 0);
  return centavos / 100;
}

module.exports = { MIN_QTY, MAX_QTY, MAX_NOTES, validateQuantity, validatePickup, orderTotal };
