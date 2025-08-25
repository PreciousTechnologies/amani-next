'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useMemo, useState } from 'react';
import {
  HeartIcon,
  BanknotesIcon,
  CreditCardIcon,
  CalendarIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

export default function DonationPage(){
  const donationTypes = ['Tithe','Offering','Seed','Thanksgiving','Project','Welfare','Other'] as const;
  type DonationType = typeof donationTypes[number];

  const [type, setType] = useState<DonationType>('Offering');
  const [currency, setCurrency] = useState<'USD'|'TZS'>('TZS');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [recurring, setRecurring] = useState(false);
  const [frequency, setFrequency] = useState<'weekly' | 'monthly' | 'quarterly'>('monthly');
  const [method, setMethod] = useState<'card' | 'bank' | 'mobile'>('card');
  const [mobileNetwork, setMobileNetwork] = useState<'M-Pesa' | 'Mixx by YAS' | 'Airtel Money'>('M-Pesa');
  const [bank, setBank] = useState<{ bankName:string; accountName:string; accountNumber:string; branchName?:string; swiftBic?:string; reference:string; depositorName?:string; depositorPhone?:string }>(
    { bankName:'', accountName:'', accountNumber:'', branchName:'', swiftBic:'', reference:'', depositorName:'', depositorPhone:'' }
  );
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{show:boolean; type:'success'|'error'|'info'; message:string}>({show:false,type:'info',message:''});

  const presets = useMemo(()=>{
    if (currency === 'USD') return [10, 25, 50, 100, 250];
    // TZS typical presets
    return [5000, 10000, 20000, 50000, 100000];
  },[currency]);

  const fmt = (n:number) => new Intl.NumberFormat(undefined, { style:'currency', currency }).format(n);

  const parsedAmount = Number(amount);
  const amountValid = !isNaN(parsedAmount) && parsedAmount > 0;

  const showToast = (type:'success'|'error'|'info', message:string) => {
    setToast({show:true,type,message});
    window.setTimeout(()=>setToast(t=>({...t,show:false})), 2500);
  };

  const handleSubmit = async (e:any) => {
    e.preventDefault();
    if (!amountValid) {
      showToast('error','Enter a valid amount');
      return;
    }
    if (!anonymous && !name.trim()) {
      showToast('error','Please enter your name or give anonymously');
      return;
    }
    if (method === 'mobile' && currency !== 'TZS') {
      showToast('error','Mobile payments are available in TZS. Switch currency to TZS.');
      return;
    }
    if (method === 'bank') {
      const required = [
        { key:'bankName', label:'Bank name' },
        { key:'accountName', label:'Account name' },
        { key:'accountNumber', label:'Account number' },
        { key:'reference', label:'Payment reference' },
      ] as const;
      for (const r of required){
        const v = (bank as any)[r.key];
        if (!v || String(v).trim()===''){
          showToast('error', `${r.label} is required for bank payments`);
          return;
        }
      }
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/payments/selcom/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parsedAmount,
          currency,
          type,
          note,
          donor: anonymous ? {} : { name, email },
          method,
          mobileNetwork: method==='mobile' ? mobileNetwork : undefined,
          bankDetails: method==='bank' ? bank : undefined,
          recurring,
          frequency,
        })
      });
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.message || 'Failed to create payment');
      if (j.redirectUrl) {
        window.location.href = j.redirectUrl;
        return; // Don't clear state when redirecting
      }
      showToast('info', 'Order created. Awaiting next step.');
    } catch (err:any) {
      showToast('error', err?.message || 'Payment init failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 rounded-2xl p-8 text-white mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-2"><HeartIcon className="w-8 h-8 text-white"/> Give</h1>
              <p className="text-indigo-100">Support the ministry with a one-time or recurring gift.</p>
            </div>
            <div className="hidden md:block p-3 bg-white/20 rounded-xl">
              <ShieldCheckIcon className="w-8 h-8 text-white" title="Secure demo UI"/>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            {/* Type & Currency */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Gift type</label>
              <div className="flex flex-wrap gap-2">
                {donationTypes.map(t => (
                  <button
                    type="button"
                    key={t}
                    onClick={()=>setType(t)}
                    className={`px-3 py-2 rounded-lg text-sm border transition-colors ${type===t? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                  >{t}</button>
                ))}
                <div className="ml-auto">
                  <select value={currency} onChange={e=>setCurrency(e.target.value as any)} className="px-3 py-2 border rounded-lg text-sm">
                    <option value="TZS">TZS</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Amount */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
              <div className="flex gap-2 mb-3 flex-wrap">
                {presets.map(v => (
                  <button
                    type="button"
                    key={v}
                    onClick={()=>setAmount(String(v))}
                    className={`px-3 py-2 rounded-lg text-sm border transition-colors ${Number(amount)===v? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                  >{fmt(v)}</button>
                ))}
                <button type="button" onClick={()=>setAmount('')} className="px-3 py-2 rounded-lg text-sm border bg-white text-gray-700 border-gray-200 hover:bg-gray-50">Custom</button>
              </div>
              <div className="flex items-center gap-3">
                <input
                  inputMode="decimal"
                  value={amount}
                  onChange={e=>setAmount(e.target.value)}
                  type="number"
                  min={0}
                  step="0.01"
                  className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Enter amount"
                />
                <div className="text-sm text-gray-500">{amountValid ? fmt(parsedAmount) : '--'}</div>
              </div>
              {!amountValid && amount!=='' && (
                <p className="text-xs text-red-600 mt-1">Please enter a positive amount.</p>
              )}
            </div>

            {/* Recurring */}
            <div className="mb-6">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <input type="checkbox" checked={recurring} onChange={e=>setRecurring(e.target.checked)} />
                Make this a recurring gift
              </label>
              {recurring && (
                <div className="mt-3 flex items-center gap-3">
                  <CalendarIcon className="w-5 h-5 text-gray-500" />
                  <select value={frequency} onChange={e=>setFrequency(e.target.value as any)} className="px-3 py-2 border rounded-lg text-sm">
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                  </select>
                  <span className="text-sm text-gray-500">(Demo only)</span>
                </div>
              )}
            </div>

            {/* Donor info */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Donor information</label>
                <label className="flex items-center gap-2 text-xs text-gray-600">
                  <input type="checkbox" checked={anonymous} onChange={e=>setAnonymous(e.target.checked)} /> Give anonymously
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input disabled={anonymous} value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" className={`border rounded-lg px-3 py-2 ${anonymous?'bg-gray-50':''}`} />
                <input disabled={anonymous} value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email (receipt)" className={`border rounded-lg px-3 py-2 ${anonymous?'bg-gray-50':''}`} />
              </div>
            </div>

            {/* Note */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
              <textarea value={note} onChange={e=>setNote(e.target.value)} className="w-full border rounded-lg px-3 py-2" placeholder="Designation or message to the finance team"/>
            </div>

            {/* Pay method (placeholders) */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment method</label>
              <div className="grid grid-cols-3 gap-3">
                <button type="button" onClick={()=>setMethod('card')} className={`flex items-center justify-center gap-2 border rounded-lg py-2 ${method==='card'?'border-indigo-600 bg-indigo-50 text-indigo-700':'border-gray-200 hover:bg-gray-50'}`}>
                  <CreditCardIcon className="w-5 h-5"/> Card
                </button>
                <button type="button" onClick={()=>setMethod('bank')} className={`flex items-center justify-center gap-2 border rounded-lg py-2 ${method==='bank'?'border-indigo-600 bg-indigo-50 text-indigo-700':'border-gray-200 hover:bg-gray-50'}`}>
                  <BanknotesIcon className="w-5 h-5"/> Bank
                </button>
                <button type="button" onClick={()=>setMethod('mobile')} className={`flex items-center justify-center gap-2 border rounded-lg py-2 ${method==='mobile'?'border-indigo-600 bg-indigo-50 text-indigo-700':'border-gray-200 hover:bg-gray-50'}`}>
                  <HeartIcon className="w-5 h-5"/> Mobile
                </button>
              </div>
              {method==='bank' && (
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Bank name</label>
                    <input value={bank.bankName} onChange={e=>setBank({...bank, bankName:e.target.value})} className="border rounded-lg px-3 py-2 w-full" placeholder="e.g., CRDB, NMB" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Branch (optional)</label>
                    <input value={bank.branchName||''} onChange={e=>setBank({...bank, branchName:e.target.value})} className="border rounded-lg px-3 py-2 w-full" placeholder="Branch name" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Account name</label>
                    <input value={bank.accountName} onChange={e=>setBank({...bank, accountName:e.target.value})} className="border rounded-lg px-3 py-2 w-full" placeholder="Church account name" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Account number</label>
                    <input value={bank.accountNumber} onChange={e=>setBank({...bank, accountNumber:e.target.value})} className="border rounded-lg px-3 py-2 w-full" placeholder="XXXXXXXXXX" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">SWIFT/BIC (optional)</label>
                    <input value={bank.swiftBic||''} onChange={e=>setBank({...bank, swiftBic:e.target.value})} className="border rounded-lg px-3 py-2 w-full" placeholder="e.g., NMIBTZTZ" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Payment reference</label>
                    <input value={bank.reference} onChange={e=>setBank({...bank, reference:e.target.value})} className="border rounded-lg px-3 py-2 w-full" placeholder="Reference for this donation" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Depositor name (optional)</label>
                    <input value={bank.depositorName||''} onChange={e=>setBank({...bank, depositorName:e.target.value})} className="border rounded-lg px-3 py-2 w-full" placeholder="Who made the transfer" />
                  </div>
                    <div>
                    <label className="block text-xs text-gray-600 mb-1">Depositor phone (optional)</label>
                    <input value={bank.depositorPhone||''} onChange={e=>setBank({...bank, depositorPhone:e.target.value})} className="border rounded-lg px-3 py-2 w-full" placeholder="e.g., +2557xxxxxxx" />
                  </div>
                </div>
              )}
              {method==='mobile' && (
                <div className="mt-3">
                  <label className="block text-xs text-gray-600 mb-1">Mobile Network (Tanzania)</label>
                  <div className="flex flex-wrap gap-2">
                    {(['M-Pesa','Mixx by YAS','Airtel Money'] as const).map(n=> (
                      <button
                        key={n}
                        type="button"
                        onClick={()=>setMobileNetwork(n)}
                        className={`px-3 py-1.5 rounded-lg text-sm border ${mobileNetwork===n? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                      >{n}</button>
                    ))}
                  </div>
                  {currency!=='TZS' && (
                    <p className="text-xs text-amber-600 mt-2">Mobile payments are available in TZS. Please switch currency to TZS.</p>
                  )}
                </div>
              )}
              <p className="text-xs text-gray-500 mt-2 flex items-center gap-1"><InformationCircleIcon className="w-4 h-4"/> Gateways like Paystack, Flutterwave, or Stripe can be wired here later.</p>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">This is a demo UI. No real charges will be made.</div>
              <button onClick={handleSubmit} disabled={submitting || !amountValid} className={`px-5 py-2 rounded-lg text-white font-medium ${submitting||!amountValid? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                {submitting ? 'Processing…' : 'Give Now'}
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-max">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="text-gray-600">Type</span><span className="font-medium">{type}</span></div>
              <div className="flex items-center justify-between"><span className="text-gray-600">Amount</span><span className="font-semibold">{amountValid? fmt(parsedAmount) : '--'}</span></div>
              {recurring && (
                <div className="flex items-center justify-between"><span className="text-gray-600">Recurring</span><span className="font-medium capitalize">{frequency}</span></div>
              )}
              <div className="flex items-center justify-between"><span className="text-gray-600">Method</span><span className="font-medium capitalize">{method}</span></div>
                {method==='mobile' && (
                  <div className="flex items-center justify-between"><span className="text-gray-600">Network</span><span className="font-medium">{mobileNetwork}</span></div>
                )}
                {method==='bank' && bank.reference && (
                  <div className="flex items-center justify-between"><span className="text-gray-600">Bank Ref</span><span className="font-medium">{bank.reference}</span></div>
                )}
              <div className="flex items-center justify-between"><span className="text-gray-600">Donor</span><span className="font-medium">{anonymous? 'Anonymous' : (name || '—')}</span></div>
            </div>
            <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100">
              <div className="flex items-start gap-3">
                <CheckCircleIcon className="w-5 h-5 text-indigo-600 mt-0.5"/>
                <div className="text-sm text-gray-700">
                  Your generosity makes a difference. Thank you for partnering with us.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast.show && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg shadow-lg text-white ${toast.type==='success' ? 'bg-green-600' : toast.type==='error' ? 'bg-red-600' : 'bg-blue-600'}`}>
          {toast.message}
        </div>
      )}
    </DashboardLayout>
  );
}
