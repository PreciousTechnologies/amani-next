Selcom Integration (Demo Setup)

Environment variables required (add to .env.local):

- SELCOM_BASE_URL= https://apigw.selcommobile.com
- SELCOM_API_KEY= your-key
- SELCOM_API_SECRET= your-secret
- SELCOM_VENDOR= VENDORTILL

Notes
- This uses the minimal checkout endpoint: /v1/checkout/create-order-minimal
- The donation page posts amount, currency, donor info to /api/payments/selcom/create and redirects to the checkout URL.
- Add a webhook endpoint later to confirm payments server-to-server.
