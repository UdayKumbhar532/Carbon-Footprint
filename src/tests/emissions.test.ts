import { calculateEmissions, EMISSION_FACTORS, BENCHMARKS } from '../lib/emissions';

describe('Emissions Calculator', () => {
  test('should correctly calculate transport emissions', () => {
    // Petrol car: 10 km * 0.192 = 1.92 kg CO2e
    expect(calculateEmissions('transport', 'car_petrol', 10)).toBe(1.92);

    // Electric car: 20 km * 0.062 = 1.24 kg CO2e
    expect(calculateEmissions('transport', 'car_electric', 20)).toBe(1.24);

    // Metro: 15 km * 0.041 = 0.615 kg CO2e
    expect(calculateEmissions('transport', 'metro', 15)).toBe(0.615);
  });

  test('should correctly calculate food emissions', () => {
    // Beef: 2 kg * 60 = 120 kg CO2e
    expect(calculateEmissions('food', 'beef', 2)).toBe(120);

    // Chicken: 1.5 kg * 6.9 = 10.35 kg CO2e
    expect(calculateEmissions('food', 'chicken', 1.5)).toBe(10.35);

    // Vegetables: 3 kg * 2.0 = 6.0 kg CO2e
    expect(calculateEmissions('food', 'vegetables', 3)).toBe(6);
  });

  test('should correctly calculate energy emissions', () => {
    // Electricity: 100 kWh * 0.716 = 71.6 kg CO2e
    expect(calculateEmissions('energy', 'electricity', 100)).toBe(71.6);

    // LPG: 1 cylinder * 29.9 = 29.9 kg CO2e
    expect(calculateEmissions('energy', 'lpg_cylinder', 1)).toBe(29.9);
  });

  test('should correctly calculate shopping and waste emissions', () => {
    // Clothing: 3 items * 8 = 24 kg CO2e
    expect(calculateEmissions('shopping', 'clothing', 3)).toBe(24);

    // Waste landfill: 5 kg * 0.44 = 2.2 kg CO2e
    expect(calculateEmissions('waste', 'landfill', 5)).toBe(2.2);

    // Recycled waste savings: 10 kg * -0.15 = -1.5 kg CO2e, but calculation caps at 0 or handles it
    // Note: calculateEmissions uses Math.max(0, ...)
    expect(calculateEmissions('waste', 'recycled', 10)).toBe(0);
  });

  test('should return 0 for invalid categories or subcategories', () => {
    // @ts-expect-error - testing invalid category
    expect(calculateEmissions('invalid_category', 'car_petrol', 10)).toBe(0);
    expect(calculateEmissions('transport', 'invalid_subcategory', 10)).toBe(0);
  });

  test('should verify benchmarks exist and are defined correctly', () => {
    expect(BENCHMARKS.india_monthly).toBe(158);
    expect(BENCHMARKS.global_monthly).toBe(392);
    expect(BENCHMARKS.target_monthly).toBe(167);
  });
});
