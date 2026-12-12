// Amer Karim Illumination and Lighting - the illuminance at a distance from a lamp, the lamps a room needs, the light
// output per watt and what running the lamps costs (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // E = I / d^2, the inverse square law for a small lamp on the axis
  function illuminance(opts) {
    var o = opts || {};
    var i = positive(o.intensityCd, 'شدة الإضاءة');
    var d = positive(o.distanceM, 'المسافة');
    return { lux: i / (d * d), intensityCd: i, distanceM: d };
  }

  function intensityFrom(opts) {
    var o = opts || {};
    var e = positive(o.lux, 'شدة الاستضاءة');
    var d = positive(o.distanceM, 'المسافة');
    return { intensityCd: e * d * d, lux: e, distanceM: d };
  }

  function distanceFor(opts) {
    var o = opts || {};
    var e = positive(o.lux, 'شدة الاستضاءة');
    var i = positive(o.intensityCd, 'شدة الإضاءة');
    return { distanceM: Math.sqrt(i / e), lux: e, intensityCd: i };
  }

  // how many lamps of a given output light a room to a wanted illuminance
  function lampsNeeded(opts) {
    var o = opts || {};
    var lux = positive(o.requiredLux, 'الاستضاءة المطلوبة');
    var area = positive(o.areaM2, 'مساحة الغرفة');
    var lumens = positive(o.lampLumens, 'لومن المصباح');
    var use = o.utilisation === undefined ? 1 : num(o.utilisation, 'معامل الاستفادة');
    if (use <= 0 || use > 1) throw new Error('معامل الاستفادة لازم يكون بين صفر وواحد');
    var total = lux * area / use;
    return {
      totalLumens: total,
      lamps: Math.ceil(total / lumens),
      exact: total / lumens,
      lampLumens: lumens
    };
  }

  // light output for every watt drawn
  function efficacy(opts) {
    var o = opts || {};
    var lumens = positive(o.lumens, 'اللومن');
    var watts = positive(o.watts, 'القدرة بالواط');
    return { lumensPerWatt: lumens / watts, lumens: lumens, watts: watts };
  }

  // the electricity bill for running a set of lamps
  function runningCost(opts) {
    var o = opts || {};
    var watts = positive(o.watts, 'قدرة المصباح');
    var count = o.count === undefined ? 1 : positive(o.count, 'عدد المصابيح');
    var hours = positive(o.hoursPerDay, 'ساعات التشغيل في اليوم');
    var days = o.days === undefined ? 30 : positive(o.days, 'عدد الأيام');
    var price = num(o.pricePerKwh, 'سعر الكيلوواط ساعة');
    if (price < 0) throw new Error('السعر مش ممكن يكون بالسالب');
    var kwh = watts * count * hours * days / 1000;
    return {
      energyKwh: kwh,
      cost: kwh * price,
      watts: watts,
      count: count,
      hoursPerDay: hours,
      days: days
    };
  }

  var api = {
    illuminance: illuminance,
    intensityFrom: intensityFrom,
    distanceFor: distanceFor,
    lampsNeeded: lampsNeeded,
    efficacy: efficacy,
    runningCost: runningCost
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Lighting = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);