import axios from 'axios';
import { STRIPE_CONFIG, API_CONFIG } from '../config/env';

class PaymentService {
  constructor() {
    // Use environment configuration
    this.apiUrl = API_CONFIG.stripeApiUrl;
    this.apiKey = STRIPE_CONFIG.secretKey;
  }

  // Create payment intent
  async createPaymentIntent(amount, currency = 'usd') {
    try {
      // Validate API key is configured
      if (!this.apiKey || this.apiKey === 'your_stripe_secret_key_here') {
        throw new Error('Stripe secret key not configured. Please add STRIPE_SECRET_KEY to your environment configuration.');
      }

      const response = await axios.post(
        `${this.apiUrl}/payment_intents`,
        {
          amount: Math.round(amount * 100), // Convert to cents
          currency,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('Payment intent error:', error);
      throw error;
    }
  }

  // Process payment
  async processPayment(paymentMethodId, amount) {
    try {
      // Implement actual payment processing
      // This is a placeholder
      return {
        success: true,
        transactionId: `txn_${Date.now()}`,
        amount,
      };
    } catch (error) {
      console.error('Process payment error:', error);
      throw error;
    }
  }

  // Create payout
  async createPayout(expertId, amount) {
    try {
      // Implement payout to expert
      return {
        success: true,
        payoutId: `payout_${Date.now()}`,
        amount,
      };
    } catch (error) {
      console.error('Create payout error:', error);
      throw error;
    }
  }

  // Get publishable key for client-side
  getPublishableKey() {
    return STRIPE_CONFIG.publishableKey;
  }
}

export default new PaymentService();
