import { Category, CategoryFactors } from './types';

// India-specific emission factors (kg CO2e per unit)
// Sources: IPCC AR6, CEA India Grid 2023, Our World in Data
export const EMISSION_FACTORS: Record<Category, CategoryFactors> = {
  transport: {
    car_petrol: {
      label: 'Car (Petrol)',
      unit: 'km',
      kgCO2ePerUnit: 0.192,
      icon: '🚗',
      description: 'Average petrol car emission per km',
    },
    car_diesel: {
      label: 'Car (Diesel)',
      unit: 'km',
      kgCO2ePerUnit: 0.171,
      icon: '🚗',
      description: 'Average diesel car emission per km',
    },
    car_electric: {
      label: 'Car (Electric)',
      unit: 'km',
      kgCO2ePerUnit: 0.062,
      icon: '⚡',
      description: 'EV on India grid (0.716 kg CO2/kWh)',
    },
    bike_motorcycle: {
      label: 'Motorcycle/Scooter',
      unit: 'km',
      kgCO2ePerUnit: 0.114,
      icon: '🛵',
      description: 'Average two-wheeler',
    },
    bus: {
      label: 'Bus (City)',
      unit: 'km',
      kgCO2ePerUnit: 0.089,
      icon: '🚌',
      description: 'City bus per passenger-km',
    },
    metro: {
      label: 'Metro/Train',
      unit: 'km',
      kgCO2ePerUnit: 0.041,
      icon: '🚇',
      description: 'Metro rail per passenger-km',
    },
    auto_rickshaw: {
      label: 'Auto Rickshaw',
      unit: 'km',
      kgCO2ePerUnit: 0.098,
      icon: '🛺',
      description: 'CNG auto-rickshaw per km',
    },
    flight_domestic: {
      label: 'Flight (Domestic)',
      unit: 'km',
      kgCO2ePerUnit: 0.255,
      icon: '✈️',
      description: 'Including radiative forcing',
    },
    flight_international: {
      label: 'Flight (International)',
      unit: 'km',
      kgCO2ePerUnit: 0.195,
      icon: '🌍',
      description: 'Long-haul per passenger-km',
    },
    bicycle: {
      label: 'Bicycle / Walking',
      unit: 'km',
      kgCO2ePerUnit: 0.0,
      icon: '🚴',
      description: 'Zero direct emissions',
    },
  },
  food: {
    beef: {
      label: 'Beef',
      unit: 'kg',
      kgCO2ePerUnit: 60.0,
      icon: '🥩',
      description: 'Highest impact animal protein',
    },
    lamb: {
      label: 'Lamb / Mutton',
      unit: 'kg',
      kgCO2ePerUnit: 24.0,
      icon: '🐑',
      description: 'High methane from ruminants',
    },
    chicken: {
      label: 'Chicken',
      unit: 'kg',
      kgCO2ePerUnit: 6.9,
      icon: '🍗',
      description: 'Per kg including feed',
    },
    fish: {
      label: 'Fish / Seafood',
      unit: 'kg',
      kgCO2ePerUnit: 5.1,
      icon: '🐟',
      description: 'Average farmed/wild caught',
    },
    eggs: {
      label: 'Eggs',
      unit: 'dozen',
      kgCO2ePerUnit: 2.7,
      icon: '🥚',
      description: 'Per dozen eggs',
    },
    dairy_milk: {
      label: 'Milk / Dairy',
      unit: 'litre',
      kgCO2ePerUnit: 1.34,
      icon: '🥛',
      description: 'Per litre of milk equivalent',
    },
    rice: {
      label: 'Rice',
      unit: 'kg',
      kgCO2ePerUnit: 2.7,
      icon: '🍚',
      description: 'Paddy cultivation methane',
    },
    vegetables: {
      label: 'Vegetables',
      unit: 'kg',
      kgCO2ePerUnit: 2.0,
      icon: '🥦',
      description: 'Mixed vegetables average',
    },
    pulses: {
      label: 'Pulses / Legumes',
      unit: 'kg',
      kgCO2ePerUnit: 0.9,
      icon: '🌱',
      description: 'Lowest protein source impact',
    },
    restaurant_meal: {
      label: 'Restaurant Meal',
      unit: 'meal',
      kgCO2ePerUnit: 2.5,
      icon: '🍽️',
      description: 'Average mixed meal',
    },
  },
  energy: {
    electricity: {
      label: 'Electricity',
      unit: 'kWh',
      kgCO2ePerUnit: 0.716,
      icon: '⚡',
      description: 'India grid average (CEA 2023)',
    },
    lpg_cylinder: {
      label: 'LPG Cylinder',
      unit: 'cylinder',
      kgCO2ePerUnit: 29.9,
      icon: '🔥',
      description: '14.2 kg cylinder combustion',
    },
    natural_gas: {
      label: 'Natural Gas (PNG)',
      unit: 'cubic_meter',
      kgCO2ePerUnit: 2.04,
      icon: '🔵',
      description: 'Piped natural gas per m³',
    },
    wood_burning: {
      label: 'Firewood',
      unit: 'kg',
      kgCO2ePerUnit: 1.6,
      icon: '🪵',
      description: 'Biomass burning (net)',
    },
    solar: {
      label: 'Solar Energy',
      unit: 'kWh',
      kgCO2ePerUnit: 0.041,
      icon: '☀️',
      description: 'Lifecycle emissions only',
    },
  },
  shopping: {
    clothing: {
      label: 'Clothing',
      unit: 'item',
      kgCO2ePerUnit: 8.0,
      icon: '👕',
      description: 'Average garment lifecycle',
    },
    electronics_small: {
      label: 'Electronics (Small)',
      unit: 'item',
      kgCO2ePerUnit: 70.0,
      icon: '📱',
      description: 'Phone / tablet level',
    },
    electronics_large: {
      label: 'Electronics (Large)',
      unit: 'item',
      kgCO2ePerUnit: 300.0,
      icon: '💻',
      description: 'Laptop / TV level',
    },
    furniture: {
      label: 'Furniture',
      unit: 'item',
      kgCO2ePerUnit: 50.0,
      icon: '🪑',
      description: 'Average piece of furniture',
    },
    online_delivery: {
      label: 'Online Delivery Package',
      unit: 'package',
      kgCO2ePerUnit: 0.4,
      icon: '📦',
      description: 'Last-mile delivery emissions',
    },
  },
  waste: {
    landfill: {
      label: 'Waste to Landfill',
      unit: 'kg',
      kgCO2ePerUnit: 0.44,
      icon: '🗑️',
      description: 'Per kg of mixed waste',
    },
    recycled: {
      label: 'Recycled Waste',
      unit: 'kg',
      kgCO2ePerUnit: -0.15,
      icon: '♻️',
      description: 'Net savings from recycling',
    },
    compost: {
      label: 'Composted Waste',
      unit: 'kg',
      kgCO2ePerUnit: -0.1,
      icon: '🌿',
      description: 'Net savings from composting',
    },
  },
};

export function calculateEmissions(
  category: Category,
  subcategory: string,
  value: number
): number {
  const factor = EMISSION_FACTORS[category]?.[subcategory];
  if (!factor) return 0;
  return Math.max(0, parseFloat((factor.kgCO2ePerUnit * value).toFixed(3)));
}

// India national average: ~1.9 tonnes CO2 per year = ~158 kg/month
// Global average: ~4.7 tonnes/year = ~392 kg/month
// 1.5°C pathway: ~2 tonnes/year = ~167 kg/month
export const BENCHMARKS = {
  india_monthly: 158,
  global_monthly: 392,
  target_monthly: 167, // 1.5°C pathway
  india_daily: 5.2,
  global_daily: 12.9,
  target_daily: 5.5,
};

export const CATEGORY_COLORS: Record<Category, string> = {
  transport: '#6366f1',
  food: '#10b981',
  energy: '#f59e0b',
  shopping: '#ec4899',
  waste: '#8b5cf6',
};

export const CATEGORY_LABELS: Record<Category, string> = {
  transport: 'Transport',
  food: 'Food',
  energy: 'Energy',
  shopping: 'Shopping',
  waste: 'Waste',
};

export const REDUCTION_TIPS: Record<Category, string[]> = {
  transport: [
    'Switch to metro/bus for commutes — saves up to 90% vs driving alone',
    'Work from home 2 days/week to cut commute emissions by 40%',
    'Consider an electric two-wheeler for daily travel',
    'Carpool with colleagues — halves your per-person emissions',
    'Combine errands into single trips to reduce total km driven',
  ],
  food: [
    'Go meatless on Mondays — one less meat meal saves ~1.5 kg CO₂',
    'Reduce rice consumption or switch to millets (lower methane)',
    'Buy local and seasonal produce — reduces food miles',
    'Reduce food waste: 30% of emissions come from discarded food',
    'Choose pulses and legumes over animal protein 3x a week',
  ],
  energy: [
    'Switch to LED bulbs throughout your home — 75% less energy',
    'Set AC to 24°C (not 18°C) — each degree saves ~6% electricity',
    'Unplug devices at night — standby power adds up to 10% of your bill',
    'Install solar panels — offset 80-100% of household electricity',
    'Use energy-efficient appliances (BEE 5-star rated)',
  ],
  shopping: [
    'Buy second-hand clothing — saves 80% of a garment\'s footprint',
    'Repair electronics instead of replacing — extends life by 5+ years',
    'Choose fewer, higher-quality items that last longer',
    'Avoid fast fashion — one T-shirt takes 2,700L of water to make',
    'Rent or borrow items you need infrequently',
  ],
  waste: [
    'Start composting kitchen scraps — diverts 50% of household waste',
    'Segregate wet/dry waste for effective recycling',
    'Use cloth bags and refuse single-use plastics',
    'Buy products with minimal packaging',
    'Donate old items instead of throwing them away',
  ],
};
