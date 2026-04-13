/**
 * Environment Configuration
 * 
 * Load environment variables for React Native
 * Create a .env.local file in the root directory with your credentials
 */

// Stripe Configuration
export const STRIPE_CONFIG = {
  publishableKey: 'your_stripe_publishable_key_here', // Replace with actual key or use .env
  secretKey: 'your_stripe_secret_key_here', // Replace with actual key or use .env
};

// OpenAI Configuration  
export const OPENAI_CONFIG = {
  apiKey: 'your_openai_api_key_here', // Replace with actual key or use .env
  baseURL: 'https://api.openai.com/v1',
  model: 'gpt-4',
};

// Firebase Configuration
// Note: google-services.json (Android) and GoogleService-Info.plist (iOS)
// should be placed in their respective platform directories
export const FIREBASE_CONFIG = {
  // These values will be auto-loaded from google-services.json on Android
  // and GoogleService-Info.plist on iOS
};

// API Configuration
export const API_CONFIG = {
  stripeApiUrl: 'https://api.stripe.com/v1',
  openaiApiUrl: 'https://api.openai.com/v1',
};

/**
 * Helper function to get environment variable
 * @param {string} key - Environment variable name
 * @param {string} defaultValue - Default value if not found
 */
export const getEnvVar = (key, defaultValue = '') => {
  // In React Native, you would use react-native-config or similar
  // For now, we'll use a simple approach
  try {
    // Check if process.env is available (works in development with metro)
    return process.env[key] || defaultValue;
  } catch (error) {
    console.warn(`Environment variable ${key} not found, using default`);
    return defaultValue;
  }
};

export default {
  STRIPE_CONFIG,
  OPENAI_CONFIG,
  FIREBASE_CONFIG,
  API_CONFIG,
  getEnvVar,
};

