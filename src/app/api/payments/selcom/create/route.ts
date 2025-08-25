import { NextRequest, NextResponse } from 'next/server';
import { SelcomApiClient, SelcomOrderPayload } from '@/lib/selcom';

// Minimal Selcom checkout integration using the provided client library
// Env required: SELCOM_BASE_URL, SELCOM_API_KEY, SELCOM_API_SECRET, SELCOM_VENDOR

type JsonRecord = Record<string, unknown>;

export async function POST(req: NextRequest) {
  try {
    const { SELCOM_BASE_URL, SELCOM_API_KEY, SELCOM_API_SECRET, SELCOM_VENDOR } = process.env as Record<string, string | undefined>;
    if (!SELCOM_BASE_URL || !SELCOM_API_KEY || !SELCOM_API_SECRET || !SELCOM_VENDOR) {
      return NextResponse.json({ success: false, message: 'Selcom env not configured (SELCOM_BASE_URL, SELCOM_API_KEY, SELCOM_API_SECRET, SELCOM_VENDOR).'}, { status: 500 });
    }

    const body = await req.json();
    const amount = Number(body?.amount);
    let currency = (body?.currency || 'TZS').toString().toUpperCase();
    // Normalize and restrict supported currencies to TZS and USD
    if (currency === 'TSH') currency = 'TZS';
    if (!['TZS','USD'].includes(currency)) {
      return NextResponse.json({ success: false, message: 'Unsupported currency. Use TZS or USD.' }, { status: 400 });
    }
  const donor = body?.donor || {};
    const note = (body?.note || '').toString();
    const type = (body?.type || 'Donation').toString();
  const method = (body?.method || 'card').toString();
  const mobileNetwork = (body?.mobileNetwork || '').toString();
  const bankDetails = body?.bankDetails || null;

    if (!amount || isNaN(amount) || amount <= 0) {
      return NextResponse.json({ success: false, message: 'Invalid amount' }, { status: 400 });
    }

    // Generate a simple order id (ensure uniqueness on your side if persisting)
    const orderId = `don_${Date.now()}_${Math.floor(Math.random()*10000)}`;

    // Build order payload for minimal checkout
    const orderJson = {
      vendor: SELCOM_VENDOR,
      order_id: orderId,
      buyer_email: donor.email || 'no-reply@example.com',
      buyer_name: donor.name || 'Anonymous',
      buyer_phone: donor.phone || '255700000000',
  amount: amount,
  currency: currency,
      buyer_remarks: note || type,
      merchant_remarks: [
        type,
        method==='mobile' && mobileNetwork ? `(${mobileNetwork})` : '',
        method==='bank' && bankDetails?.reference ? `[Ref:${bankDetails.reference}]` : '',
      ].filter(Boolean).join(' '),
      no_of_items: 1,
    } as Record<string, any>;

    // Attach optional bank details for record-keeping (won't be used by minimal checkout directly)
    if (method==='bank' && bankDetails) {
      orderJson.metadata = {
        ...orderJson.metadata,
        bank: {
          bankName: bankDetails.bankName,
          accountName: bankDetails.accountName,
          accountNumber: bankDetails.accountNumber,
          branchName: bankDetails.branchName,
          swiftBic: bankDetails.swiftBic,
          reference: bankDetails.reference,
          depositorName: bankDetails.depositorName,
          depositorPhone: bankDetails.depositorPhone,
        }
      };
    }

  // Use internal client implementation to avoid external module issues
  const client = new SelcomApiClient(SELCOM_BASE_URL, SELCOM_API_KEY, SELCOM_API_SECRET);
    const path = '/v1/checkout/create-order-minimal';

  const response = await client.post(path, orderJson as SelcomOrderPayload);

    // Try to extract a redirect/checkout URL from various possible fields
    const redirectUrl = (response?.data?.data?.redirect_url
      || response?.data?.redirect_url
      || response?.data?.data?.checkout_url
      || response?.data?.checkout_url
      || response?.redirect_url
      || response?.checkout_url) ?? null;

    return NextResponse.json({ success: true, data: response, redirectUrl });
  } catch (err: any) {
    console.error('Selcom create error:', err);
    const message = err?.response?.data || err?.message || 'Failed to create Selcom order';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
