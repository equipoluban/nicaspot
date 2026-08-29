/**
 * paypalCharge.service.js
 * Realiza cobros a traves del billingAgreementId guardado de PayPal (Vault).
 */

const axios = require("axios");
const pool = require("../config/db");

const getPayPalAccessToken = async () => {
    const [settings] = await pool.execute(
        `SELECT setting_key, setting_value FROM platform_settings 
         WHERE setting_key IN ("paypal_client_id", "paypal_secret", "paypal_mode")`
    );
    const map = {};
    settings.forEach(s => { map[s.setting_key] = s.setting_value; });

    const clientId = map.paypal_client_id;
    const secret = map.paypal_secret;
    const mode = map.paypal_mode || "sandbox";

    if (!clientId || !secret) throw new Error("PayPal Client ID o Secret no configurados.");

    const baseUrl = mode === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com";

    const response = await axios.post(
        `${baseUrl}/v1/oauth2/token`,
        "grant_type=client_credentials",
        { auth: { username: clientId, password: secret }, headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
    return { accessToken: response.data.access_token, baseUrl };
};

const chargeViaBillingAgreement = async (billingAgreementId, amount, description) => {
    const { accessToken, baseUrl } = await getPayPalAccessToken();
    const response = await axios.post(
        `${baseUrl}/v1/payments/billing-agreements/${billingAgreementId}/transactions`,
        {
            amount: { value: amount.toFixed(2), currency: "USD" },
            description: description || "Renovacion de suscripcion NicaSpot",
            note_to_payer: "Cobro automatico de suscripcion NicaSpot"
        },
        { headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" } }
    );
    return response.data;
};

const createBillingAgreementToken = async (planDescription, returnUrl, cancelUrl) => {
    const { accessToken, baseUrl } = await getPayPalAccessToken();
    const response = await axios.post(
        `${baseUrl}/v1/billing-agreements/agreement-tokens`,
        {
            description: planDescription,
            payer: { payment_method: "paypal" },
            plan: {
                type: "MERCHANT_INITIATED_BILLING",
                merchant_preferences: {
                    return_url: returnUrl,
                    cancel_url: cancelUrl,
                    accepted_pymt_type: "INSTANT",
                    skip_shipping_address: true,
                    immutable_shipping_address: true
                }
            }
        },
        { headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" } }
    );
    return response.data;
};

const executeBillingAgreement = async (token) => {
    const { accessToken, baseUrl } = await getPayPalAccessToken();
    const response = await axios.post(
        `${baseUrl}/v1/billing-agreements/agreements`,
        { token_id: token },
        { headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" } }
    );
    return response.data;
};

module.exports = { chargeViaBillingAgreement, createBillingAgreementToken, executeBillingAgreement, getPayPalAccessToken };
