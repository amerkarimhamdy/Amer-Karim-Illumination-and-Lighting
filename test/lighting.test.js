const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const L = require('../lib.js');

test('a hundred candela at two metres gives twenty five lux', () => {
  const r = L.illuminance({ intensityCd: 100, distanceM: 2 });
  assert.strictEqual(r.lux, 25);
});

test('twice the distance is a quarter of the light', () => {
  const near = L.illuminance({ intensityCd: 100, distanceM: 2 }).lux;
  const far = L.illuminance({ intensityCd: 100, distanceM: 4 }).lux;
  assert.ok(Math.abs(far - near / 4) < 1e-12, 'far ' + far);
  assert.strictEqual(far, 6.25);
});

test('the intensity comes back from an illuminance and a distance', () => {
  const r = L.intensityFrom({ lux: 25, distanceM: 2 });
  assert.strictEqual(r.intensityCd, 100);
});

test('the distance for a wanted illuminance is the square root of the ratio', () => {
  const r = L.distanceFor({ lux: 50, intensityCd: 100 });
  assert.ok(Math.abs(r.distanceM - Math.SQRT2) < 1e-12, 'distance ' + r.distanceM);
});

test('a room takes four lamps of 1500 lumens for 300 lux over twenty square metres', () => {
  const r = L.lampsNeeded({ requiredLux: 300, areaM2: 20, lampLumens: 1500 });
  assert.strictEqual(r.totalLumens, 6000);
  assert.strictEqual(r.lamps, 4);
  assert.strictEqual(r.exact, 4);
});

test('a room that does not divide evenly rounds up to the next whole lamp', () => {
  const r = L.lampsNeeded({ requiredLux: 200, areaM2: 15, lampLumens: 1100 });
  assert.strictEqual(r.totalLumens, 3000);
  assert.strictEqual(r.lamps, 3);
  assert.ok(r.exact > 2.7 && r.exact < 2.8, 'exact ' + r.exact);
});

test('a utilisation factor raises the light needed to cover losses', () => {
  const plain = L.lampsNeeded({ requiredLux: 300, areaM2: 20, lampLumens: 1500 });
  const lossy = L.lampsNeeded({ requiredLux: 300, areaM2: 20, lampLumens: 1500, utilisation: 0.5 });
  assert.strictEqual(lossy.totalLumens, 12000);
  assert.strictEqual(lossy.lamps, 8);
  assert.ok(lossy.lamps > plain.lamps);
});

test('the efficacy of a lamp is its lumens per watt', () => {
  assert.strictEqual(L.efficacy({ lumens: 800, watts: 10 }).lumensPerWatt, 80);
  assert.ok(Math.abs(L.efficacy({ lumens: 1500, watts: 12 }).lumensPerWatt - 125) < 1e-12);
});

test('ten watts for five hours a day for thirty days is one and a half kilowatt hours', () => {
  const r = L.runningCost({ watts: 10, hoursPerDay: 5, days: 30, pricePerKwh: 2 });
  assert.ok(Math.abs(r.energyKwh - 1.5) < 1e-12, 'energy ' + r.energyKwh);
  assert.ok(Math.abs(r.cost - 3) < 1e-12, 'cost ' + r.cost);
  const two = L.runningCost({ watts: 10, count: 2, hoursPerDay: 5, days: 30, pricePerKwh: 2 });
  assert.ok(Math.abs(two.energyKwh - 3) < 1e-12, 'two lamps double the energy');
});

test('bad input is refused with an Arabic message', () => {
  assert.throws(() => L.illuminance({ intensityCd: 0, distanceM: 2 }), /أكبر من صفر/);
  assert.throws(() => L.illuminance({ intensityCd: 100, distanceM: 0 }), /أكبر من صفر/);
  assert.throws(() => L.lampsNeeded({ requiredLux: 300, areaM2: 20, lampLumens: 1500, utilisation: 1.5 }), /معامل الاستفادة/);
  assert.throws(() => L.efficacy({ lumens: 800, watts: 0 }), /أكبر من صفر/);
  assert.throws(() => L.runningCost({ watts: 10, hoursPerDay: 5, days: 30, pricePerKwh: -1 }), /بالسالب/);
  assert.throws(() => L.illuminance({ intensityCd: 'abc', distanceM: 2 }), /رقم/);
});

test('the library works in a bare context with no module object', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'lib.js'), 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  assert.strictEqual(typeof ctx.Lighting.illuminance, 'function');
  assert.strictEqual(ctx.Lighting.illuminance({ intensityCd: 400, distanceM: 2 }).lux, 100);
});

test('the page loads the same library the tests run', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('lib.js'), 'the page must load lib.js');
  assert.ok(/Lighting\.(illuminance|lampsNeeded|runningCost|efficacy)/.test(html), 'the page must call the library');
});