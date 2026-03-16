/**
 * PayPal Configuration Helper
 * Returns PayPal environment and credentials
 */

function getPayPalClientId() {
  return process.env.PAYPAL_CLIENT_ID || 'YOUR_PAYPAL_CLIENT_ID';
}

function getPayPalSecret() {
  return process.env.PAYPAL_SECRET || 'YOUR_PAYPAL_SECRET';
}

function isLiveMode() {
  return process.env.PAYPAL_MODE === 'live';
}

/**
 * Creates PayPal HTTP client for API calls
 */
function paypalClient() {
  const clientId = getPayPalClientId();
  const clientSecret = getPayPalSecret();
  const core = require('@paypal/paypal-server-sdk');
  
  const environment = isLiveMode()
    ? new core.LiveEnvironment(clientId, clientSecret)
    : new core.SandboxEnvironment(clientId, clientSecret);
  
  return new core.PayPalHttpClient(environment);
}

/**
 * Creates an order with PayPal
 */
async function createPayPalOrder(amount, currency = 'USD', orderId) {
  const core = require('@paypal/paypal-server-sdk');
  
  const request = new core.orders.OrdersCreateRequest();
  request.requestBody({
    intent: 'CAPTURE',
    purchase_units: [{
      amount: {
        currency_code: currency,
        value: amount.toFixed(2)
      },
      custom_id: orderId,
      description: 'PleasureZone Order'
    }],
    application_context: {
      brand_name: 'PleasureZone',
      landing_page: 'NO_PREFERENCE',
      user_action: 'PAY_NOW',
      return_url: process.env.PAYPAL_RETURN_URL || 'http://localhost:5173/success',
      cancel_url: process.env.PAYPAL_CANCEL_URL || 'http://localhost:5173/checkout'
    }
  });

  const client = paypalClient();
  try {
    const order = await client.execute(request);
    return {
      success: true,
      orderId: order.result.id,
      status: order.result.status
    };
  } catch (error) {
    console.error('PayPal Create Order Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Captures a PayPal payment
 */
async function capturePayPalOrder(paypalOrderId) {
  const core = require('@paypal/paypal-server-sdk');
  
  const request = new core.orders.OrdersCaptureRequest(paypalOrderId);
  request.requestBody({});

  const client = paypalClient();
  try {
    const capture = await client.execute(request);
    return {
      success: true,
      captureId: capture.result.purchase_units[0].payments.captures[0].id,
      status: capture.result.status
    };
  } catch (error) {
    console.error('PayPal Capture Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  getPayPalClientId,
  getPayPalSecret,
  isLiveMode,
  paypalClient,
  createPayPalOrder,
  capturePayPalOrder
};

