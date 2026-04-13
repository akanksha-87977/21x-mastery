// Firebase service wrapper - Demo mode only (no Firebase imports to avoid crashes)
// This runs without Firebase configuration

class FirebaseService {
  constructor() {
    this.isConfigured = false;
    console.log('🎭 Firebase running in demo mode (no Firebase SDK)');
  }

  // ==================== AUTHENTICATION ====================

  // Email/Password Sign Up - Demo mode
  async signUpWithEmail(email, password, displayName) {
    console.log('🎭 Demo mode: Creating demo account');
    return {
      user: { 
        uid: `demo_${Date.now()}`, 
        email, 
        displayName,
      },
      isDemo: true,
    };
  }

  // Email/Password Sign In - Demo mode
  async signInWithEmail(email, password) {
    console.log('🎭 Demo mode: Signing in demo account');
    return {
      user: { uid: `demo_${Date.now()}`, email },
      isDemo: true,
    };
  }

  // Anonymous Sign In - Demo mode
  async signInAnonymously() {
    console.log('🎭 Demo mode: Returning demo user');
    return { uid: `demo_${Date.now()}` };
  }

  // Get Current User - Demo mode
  getCurrentUser() {
    return null;
  }

  // Send Password Reset Email - Demo mode
  async sendPasswordResetEmail(email) {
    console.log('🎭 Demo mode: Password reset email sent (simulated)');
    return;
  }

  // Sign Out - Demo mode
  async signOut() {
    console.log('🎭 Demo mode: Sign out');
    return;
  }

  // Update User Profile - Demo mode
  async updateUserProfile(updates) {
    console.log('🎭 Demo mode: Profile updated locally');
    return;
  }

  // Handle Auth Errors
  handleAuthError(error) {
    const errorMessages = {
      'auth/email-already-in-use': 'This email is already registered',
      'auth/invalid-email': 'Invalid email address',
      'auth/weak-password': 'Password should be at least 6 characters',
      'auth/user-not-found': 'No account found with this email',
      'auth/wrong-password': 'Incorrect password',
      'auth/too-many-requests': 'Too many attempts. Try again later',
      'auth/network-request-failed': 'Network error. Check your connection',
    };
    return new Error(errorMessages[error.code] || error.message);
  }

  // ==================== USER PROFILE ====================

  async createUserProfile(userId, profileData) {
    console.log('🎭 Demo mode: Profile created locally');
    return;
  }

  async getUserProfile(userId) {
    console.log('🎭 Demo mode: Returning null profile');
    return null;
  }

  async updateUserProfile(userId, updates) {
    console.log('🎭 Demo mode: Profile updated locally');
    return;
  }

  async addSkillToProfile(userId, skill, type = 'toSell') {
    console.log('🎭 Demo mode: Skill added locally');
    return;
  }

  async removeSkillFromProfile(userId, skill, type = 'toSell') {
    console.log('🎭 Demo mode: Skill removed locally');
    return;
  }

  // ==================== JOURNEY MANAGEMENT ====================

  async createJourney(userId, journeyData) {
    console.log('🎭 Demo mode: Journey created locally');
    return `local_journey_${Date.now()}`;
  }

  async getCurrentJourney(userId) {
    console.log('🎭 Demo mode: Returning null journey');
    return null;
  }

  async updateJourney(userId, journeyId, updates) {
    console.log('🎭 Demo mode: Journey updated locally');
    return;
  }

  // ==================== DAILY SESSIONS ====================

  async createDailySession(userId, journeyId, sessionData) {
    console.log('🎭 Demo mode: Session created locally');
    return;
  }

  async getJourneySessions(userId, journeyId) {
    console.log('🎭 Demo mode: Returning empty sessions');
    return [];
  }

  // ==================== NEUROSYNC DATA ====================

  async updateNeuroSyncMetrics(userId, journeyId, metrics) {
    console.log('🎭 Demo mode: NeuroSync metrics updated locally');
    return;
  }

  async getNeuroSyncMetrics(userId, journeyId) {
    console.log('🎭 Demo mode: Returning null metrics');
    return null;
  }

  // ==================== MARKETPLACE ====================

  async createSkillListing(userId, listingData) {
    console.log('🎭 Demo mode: Listing created locally');
    return `local_listing_${Date.now()}`;
  }

  async getSkillListings(filters = {}) {
    console.log('🎭 Demo mode: Returning empty listings');
    return [];
  }

  async getSkillListing(listingId) {
    console.log('🎭 Demo mode: Returning null listing');
    return null;
  }

  async getUserListings(userId) {
    console.log('🎭 Demo mode: Returning empty user listings');
    return [];
  }

  async updateSkillListing(listingId, updates) {
    console.log('🎭 Demo mode: Listing updated locally');
    return;
  }

  // ==================== BOOKINGS ====================

  async createBooking(bookingData) {
    console.log('🎭 Demo mode: Booking created locally');
    return `local_booking_${Date.now()}`;
  }

  async getUserBookings(userId) {
    console.log('🎭 Demo mode: Returning empty bookings');
    return [];
  }

  async getExpertBookings(userId) {
    console.log('🎭 Demo mode: Returning empty expert bookings');
    return [];
  }

  async updateBookingStatus(bookingId, status) {
    console.log('🎭 Demo mode: Booking status updated locally');
    return;
  }

  // ==================== REVIEWS ====================

  async createReview(reviewData) {
    console.log('🎭 Demo mode: Review created locally');
    return `local_review_${Date.now()}`;
  }

  async getListingReviews(listingId) {
    console.log('🎭 Demo mode: Returning empty reviews');
    return [];
  }

  // ==================== EARNINGS ====================

  async getUserEarnings(userId) {
    console.log('🎭 Demo mode: Returning demo earnings');
    return {
      totalEarnings: 0,
      availableBalance: 0,
      pendingBalance: 0,
      totalPayouts: 0,
    };
  }

  async updateEarnings(userId, amount, type = 'add') {
    console.log('🎭 Demo mode: Earnings updated locally');
    return;
  }

  // ==================== MESSAGING ====================

  async getOrCreateConversation(userId1, userId2) {
    console.log('🎭 Demo mode: Conversation created locally');
    return { id: `local_conv_${Date.now()}`, participants: [userId1, userId2] };
  }

  async sendMessage(conversationId, senderId, message) {
    console.log('🎭 Demo mode: Message sent locally');
    return;
  }

  getMessages(conversationId, callback) {
    console.log('🎭 Demo mode: Returning empty messages');
    callback([]);
    return () => {};
  }
}

export default new FirebaseService();

