// GET /api/vin?vin=XXXXXXXXXXXXXXXXX -> { year, make, model, trim } from NHTSA's free vPIC decoder.
const { isVin } = require('../lib/dv');
const VPIC = 'https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues';

// vPIC returns makes in capitals ("TOYOTA"); show them the way people write them.
const SPECIAL = { BMW: 'BMW', GMC: 'GMC', MINI: 'Mini', 'MERCEDES-BENZ': 'Mercedes-Benz', 'ROLLS-ROYCE': 'Rolls-Royce', 'LAND ROVER': 'Land Rover', 'ALFA ROMEO': 'Alfa Romeo', 'ASTON MARTIN': 'Aston Martin', RAM: 'Ram', VINFAST: 'VinFast', MCLAREN: 'McLaren' };
const titleCase = s => SPECIAL[s.toUpperCase()] || s.toLowerCase().replace(/\b[a-z]/g, m => m.toUpperCase());

function makeHandler({ fetchImpl = fetch } = {}) {
  return async function handler(req, res) {
    const vin = String((req.query && req.query.vin) || '').trim().toUpperCase();
    if (!isVin(vin)) return res.status(400).json({ error: 'A VIN has 17 letters and numbers (no I, O or Q).' });
    try {
      const r = await fetchImpl(`${VPIC}/${encodeURIComponent(vin)}?format=json`, { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(`vPIC ${r.status}`);
      const row = ((await r.json()).Results || [])[0] || {};
      const year = parseInt(row.ModelYear, 10);
      if (!row.Make || !row.Model || !year) return res.status(404).json({ error: 'We couldn’t decode this VIN. Check it, or pick the car from the lists.' });
      res.setHeader('Cache-Control', 'public, s-maxage=2592000');
      return res.status(200).json({ vin, year, make: titleCase(String(row.Make).trim()), model: String(row.Model).trim(), trim: String(row.Trim || row.Series || '').trim() });
    } catch (err) {
      console.error('vin decode failed', err && err.message);
      return res.status(502).json({ error: 'VIN lookup is unavailable right now. Pick the car from the lists.' });
    }
  };
}

module.exports = makeHandler();
module.exports.makeHandler = makeHandler;
