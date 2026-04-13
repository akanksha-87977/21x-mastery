class MarketplaceService {
  constructor() {
    this.categories = [
      'Programming',
      'Design',
      'Music',
      'Language',
      'Fitness',
      'Business',
      'Marketing',
      'Photography',
      'Writing',
      'Other',
    ];
  }

  // Search listings
  searchListings(listings, searchTerm) {
    const term = searchTerm.toLowerCase();
    return listings.filter(listing =>
      listing.title.toLowerCase().includes(term) ||
      listing.description.toLowerCase().includes(term) ||
      listing.skills.some(skill => skill.toLowerCase().includes(term))
    );
  }

  // Filter listings
  filterListings(listings, filters) {
    let filtered = [...listings];

    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(l => l.category === filters.category);
    }

    if (filters.minRating) {
      filtered = filtered.filter(l => l.rating >= filters.minRating);
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(l => l.pricePerHour <= filters.maxPrice);
    }

    if (filters.experienceLevel) {
      filtered = filtered.filter(l => l.experienceLevel === filters.experienceLevel);
    }

    return filtered;
  }

  // Sort listings
  sortListings(listings, sortBy) {
    const sorted = [...listings];

    switch (sortBy) {
      case 'price_low':
        return sorted.sort((a, b) => a.pricePerHour - b.pricePerHour);
      case 'price_high':
        return sorted.sort((a, b) => b.pricePerHour - a.pricePerHour);
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      case 'popular':
        return sorted.sort((a, b) => b.totalBookings - a.totalBookings);
      default:
        return sorted;
    }
  }

  // Calculate platform fee
  calculateFee(amount) {
    const feePercentage = 0.15; // 15% platform fee
    const fee = amount * feePercentage;
    const expertEarnings = amount - fee;
    
    return {
      total: amount,
      fee,
      expertEarnings,
    };
  }

  // Validate listing data
  validateListing(data) {
    const errors = {};

    if (!data.title || data.title.length < 10) {
      errors.title = 'Title must be at least 10 characters';
    }

    if (!data.description || data.description.length < 50) {
      errors.description = 'Description must be at least 50 characters';
    }

    if (!data.pricePerHour || data.pricePerHour < 5) {
      errors.pricePerHour = 'Price must be at least $5/hour';
    }

    if (!data.category) {
      errors.category = 'Please select a category';
    }

    if (!data.skills || data.skills.length === 0) {
      errors.skills = 'Add at least one skill';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  // Generate availability slots
  generateTimeSlots(date, bookedSlots = []) {
    const slots = [];
    const startHour = 9; // 9 AM
    const endHour = 21; // 9 PM

    for (let hour = startHour; hour < endHour; hour++) {
      const slot = `${hour}:00`;
      const isBooked = bookedSlots.includes(slot);
      
      slots.push({
        time: slot,
        display: this.formatTime(hour),
        available: !isBooked,
      });
    }

    return slots;
  }

  formatTime(hour) {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${period}`;
  }
}

export default new MarketplaceService();