'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import {
  ArrowPathIcon,
  ClipboardIcon,
  CheckIcon,
  CloudArrowDownIcon,
  EyeIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

type QRRecord = {
  id: number;
  qrCode: string;
  expiresAt: string;
  createdAt: string;
  type: 'MEMBERSHIP'|'RSVP'|'EVENT';
  event?: { id: number; name: string; eventDate?: string } | null;
};

export default function MyQRCodesPage(){
  const [data,setData]=useState<{membership:QRRecord|null;rsvps:QRRecord[]}|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [copiedId, setCopiedId] = useState<number|null>(null);
  const [preview, setPreview] = useState<QRRecord|null>(null);
  const [busy, setBusy] = useState(false);

  const load = async ()=>{
    setLoading(true); setError('');
    try{
      const res=await fetch('/api/qr/my');
      const j=await res.json();
      if(!res.ok) throw new Error(j.message||'Failed');
      setData(j.data);
    }catch(e:any){setError(e.message||'Failed to load');}
    finally{setLoading(false);}    
  };

  useEffect(()=>{ load(); },[]);

  const formatDateTime = (s?: string)=> s ? new Date(s).toLocaleString() : '';
  const isExpired = (s?: string)=> s ? new Date(s).getTime() < Date.now() : false;
  const timeLeft = (s?: string)=>{
    if (!s) return '';
    const ms = new Date(s).getTime() - Date.now();
    if (ms <= 0) return 'Expired';
    const d = Math.floor(ms/86400000), h = Math.floor(ms%86400000/3600000);
    return d>0? `${d}d ${h}h` : `${h}h`;
  };

  const copy = async (text: string, id: number)=>{
    try { await navigator.clipboard.writeText(text); setCopiedId(id); setTimeout(()=>setCopiedId(null), 1200); } catch {}
  };

  const downloadSVG = (idOrSelector: string, name: string)=>{
    const svg = document.querySelector(`#${CSS.escape(idOrSelector)}`) as SVGElement | null;
    if(!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
  };

  const downloadPNG = async (idOrSelector: string, name: string)=>{
    const svg = document.querySelector(`#${CSS.escape(idOrSelector)}`) as SVGElement | null;
    if(!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const img = new Image();
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    await new Promise<void>((resolve)=>{ img.onload = ()=>{ resolve(); URL.revokeObjectURL(url); }; img.src = url; });
    const scale = 3; // higher-res
    const canvas = document.createElement('canvas');
    const wAttr = svg.getAttribute('width');
    const hAttr = svg.getAttribute('height');
    const w = wAttr ? parseInt(wAttr, 10) : 256;
    const h = hAttr ? parseInt(hAttr, 10) : 256;
    canvas.width = Math.max(1, w * scale); canvas.height = Math.max(1, h * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const png = canvas.toDataURL('image/png');
    const a = document.createElement('a'); a.href = png; a.download = name; a.click();
  };

  const createMembership = async ()=>{
    try { setBusy(true); const r = await fetch('/api/qr/membership', { method:'POST' }); const j = await r.json(); if(!r.ok) throw new Error(j.message||'Failed'); await load(); } catch(e:any){ setError(e.message||'Failed to create'); } finally { setBusy(false);} }

  const MembershipCard = () => (
    <section className="bg-white p-5 rounded-2xl border shadow-sm">
      <div className="flex items-start justify-between">
        <h2 className="text-lg font-semibold">Membership</h2>
        <button onClick={load} className="px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1">
          <ArrowPathIcon className="w-4 h-4"/> Refresh
        </button>
      </div>
      {data?.membership ? (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="sm:col-span-1 flex justify-center">
            <div className="bg-white p-3 rounded-xl border inline-block">
              <div className="sr-only" id={`qr-label-membership`}>Membership QR</div>
              <QRCode id={`qr-svg-membership`} value={data.membership.qrCode} size={180} aria-labelledby={`qr-label-membership`}/>
            </div>
          </div>
          <div className="sm:col-span-2 space-y-2">
            <div className="text-sm text-gray-600 break-all">{data.membership.qrCode}</div>
            <div className="text-xs text-gray-500">Created: {formatDateTime(data.membership.createdAt)} • Expires: {formatDateTime(data.membership.expiresAt)} ({timeLeft(data.membership.expiresAt)})</div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button onClick={()=>copy(data.membership!.qrCode, data.membership!.id)} className="px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1">
                {copiedId===data.membership.id ? <CheckIcon className="w-4 h-4 text-green-600"/> : <ClipboardIcon className="w-4 h-4"/>}
                {copiedId===data.membership.id ? 'Copied' : 'Copy'}
              </button>
              <button onClick={()=>downloadSVG('qr-svg-membership','membership-qr.svg')} className="px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1">
                <CloudArrowDownIcon className="w-4 h-4"/> SVG
              </button>
              <button onClick={()=>downloadPNG('qr-svg-membership','membership-qr.png')} className="px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1">
                <CloudArrowDownIcon className="w-4 h-4"/> PNG
              </button>
              <button onClick={()=>setPreview(data.membership)} className="px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1">
                <EyeIcon className="w-4 h-4"/> Fullscreen
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-gray-600">No membership QR found.</p>
          <button disabled={busy} onClick={createMembership} className="px-4 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-60">Create one</button>
        </div>
      )}
    </section>
  );

  const RSVPGrid = () => (
    <section className="bg-white p-5 rounded-2xl border shadow-sm">
      <div className="flex items-start justify-between">
        <h2 className="text-lg font-semibold">Event RSVPs</h2>
        <button onClick={load} className="px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1"><ArrowPathIcon className="w-4 h-4"/> Refresh</button>
      </div>
      {data && data.rsvps.length>0 ? (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.rsvps.map((qr)=>{
            const idSvg = `qr-svg-${qr.id}`;
            const expired = isExpired(qr.expiresAt);
            return (
              <div key={qr.id} className="rounded-xl border p-4 hover:shadow-sm transition bg-white">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-medium truncate max-w-[70%]" title={qr.event?.name||'Event'}>{qr.event?.name||'Event'}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${expired?'bg-red-100 text-red-700':'bg-green-100 text-green-700'}`}>{expired?'Expired':'Active'}</span>
                </div>
                <div className="flex justify-center">
                  <div className="bg-white p-2 rounded-lg border inline-block">
                    <div className="sr-only" id={`qr-label-${qr.id}`}>{qr.event?.name||'Event'} RSVP QR</div>
                    <QRCode id={idSvg} value={qr.qrCode} size={140} aria-labelledby={`qr-label-${qr.id}`}/>
                  </div>
                </div>
                <div className="mt-3 text-xs text-gray-500 space-y-0.5">
                  {qr.event?.eventDate && (<div>Event: {formatDateTime(qr.event.eventDate)}</div>)}
                  <div>Expires: {formatDateTime(qr.expiresAt)} ({timeLeft(qr.expiresAt)})</div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={()=>copy(qr.qrCode, qr.id)} className="px-2.5 py-1.5 text-xs rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1">
                    {copiedId===qr.id ? <CheckIcon className="w-4 h-4 text-green-600"/> : <ClipboardIcon className="w-4 h-4"/>}
                    {copiedId===qr.id ? 'Copied' : 'Copy'}
                  </button>
                  <button onClick={()=>downloadSVG(idSvg,`rsvp-${qr.id}.svg`)} className="px-2.5 py-1.5 text-xs rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1">
                    <CloudArrowDownIcon className="w-4 h-4"/> SVG
                  </button>
                  <button onClick={()=>downloadPNG(idSvg,`rsvp-${qr.id}.png`)} className="px-2.5 py-1.5 text-xs rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1">
                    <CloudArrowDownIcon className="w-4 h-4"/> PNG
                  </button>
                  <button onClick={()=>setPreview(qr)} className="px-2.5 py-1.5 text-xs rounded-lg border hover:bg-gray-50 inline-flex items-center gap-1">
                    <EyeIcon className="w-4 h-4"/> Fullscreen
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 text-gray-600">No RSVP QR codes yet. RSVP as Going to an event.</div>
      )}
    </section>
  );

  return (
    <DashboardLayout title="My QR Codes" subtitle="Membership and event RSVP codes for attendance">
      <div className="max-w-6xl mx-auto p-4 space-y-6">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(3)].map((_,i)=>(
              <div key={i} className="rounded-2xl border p-5 animate-pulse">
                <div className="h-5 w-32 bg-gray-200 rounded mb-4"/>
                <div className="h-48 bg-gray-100 rounded"/>
              </div>
            ))}
          </div>
        )}
        {error && <div className="text-red-600 text-sm">{error}</div>}
        {data && (
          <div className="space-y-8">
            <MembershipCard/>
            <RSVPGrid/>
          </div>
        )}
      </div>

      {preview && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md relative">
            <button onClick={()=>setPreview(null)} className="absolute top-3 right-3 p-2 rounded-full hover:bg-gray-100">
              <XMarkIcon className="w-5 h-5"/>
            </button>
            <div className="text-center mb-4">
              <div className="text-lg font-semibold">{preview.type==='MEMBERSHIP' ? 'Membership' : (preview.event?.name || 'Event QR')}</div>
              <div className="text-xs text-gray-500">{preview.type==='RSVP' && preview.event?.eventDate ? `Event: ${formatDateTime(preview.event.eventDate)}` : ''}</div>
            </div>
            <div className="flex justify-center">
              <div className="bg-white p-4 rounded-xl border inline-block">
                <QRCode value={preview.qrCode} size={260}/>
              </div>
            </div>
            <div className="mt-4 text-center text-xs text-gray-500">Expires: {formatDateTime(preview.expiresAt)} ({timeLeft(preview.expiresAt)})</div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
