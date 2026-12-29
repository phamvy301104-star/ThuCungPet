// Demo catalogue figures shown in headers/filters so the storefront reads like a full marketplace.
// Listings and pagination themselves always come from the real collections.
export const demoStats = {
  pets: {
    total: 12480,
    likes: 28670,
    species: { dog: 6532, cat: 4121, rabbit: 682, bird: 473, other: 672 } as Record<string, number>,
  },
  products: {
    total: 3426,
    categories: { food: 892, toys: 426, bed: 318, grooming: 540, accessories: 748, health: 207 } as Record<string, number>,
    brands: [
      { name: 'Royal Canin', count: 54 },
      { name: 'Whiskas', count: 48 },
      { name: 'Pedigree', count: 46 },
      { name: 'Catit', count: 28 },
    ],
  },
};
