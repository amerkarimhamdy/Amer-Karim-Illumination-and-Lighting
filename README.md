# Amer Karim - Illumination and Lighting

An Arabic study tool for the lighting part of the Thanawiya Amma physics course: how bright a lamp makes a surface at a distance, how many lamps a room needs, and what running them costs.

**Live page:** https://amerkarimhamdy.github.io/Amer-Karim-Illumination-and-Lighting/

## What it does

- **Illuminance at a distance.** A lamp of a given intensity in candela gives the illuminance in lux at a distance, and the page also shows what the same lamp gives at twice the distance so the inverse square law is visible.
- **Lamps for a room.** The illuminance wanted, the floor area, the output of one lamp and a utilisation factor give the total lumens and the number of whole lamps.
- **Running cost.** The power, the number of lamps, the hours and days and the price of a kilowatt hour give the energy and the cost, with the efficacy of the lamp in lumens per watt.

## The physics

    E = I / d^2

so twice the distance is a quarter of the light. A lamp of 100 candela gives 25 lux at two metres and 6.25 lux at four.

The lumens a room needs are the wanted illuminance times the floor area, divided by the utilisation factor that covers what the walls and the fittings swallow. Dividing by the output of one lamp and rounding up gives the number to buy. The efficacy of a lamp is its lumens over its watts, and the energy it uses is watts times hours divided by a thousand, in kilowatt hours.

The price of a kilowatt hour is an input, not a built-in number, because the tariff is not the same everywhere and changes.

## Running it

Open `index.html` in a browser. Nothing to install, no network calls, no tracking. The formulas live in `lib.js` and run unchanged in the browser and in Node.

```bash
npm test
```

## Tests

Eleven tests in `test/lighting.test.js` with the built-in `node:test` runner: a hundred candela at two metres, twice the distance being a quarter of the light, the intensity recovered from an illuminance and a distance, the distance for a wanted illuminance, a room taking four lamps, a room that does not divide evenly rounding up, a utilisation factor raising the count, the efficacy in lumens per watt, the energy and cost of ten watts for a month with two lamps doubling it, the input checks in Arabic, the library loaded in a bare context with no `module` object, and that the page loads the same library the tests run.

## Licence

MIT, see `LICENSE`.