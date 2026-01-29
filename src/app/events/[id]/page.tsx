"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { CalendarIcon, ClockIcon, MapPinIcon, QrCodeIcon } from '@heroicons/react/24/outline';

export default function EventDetailsPage(){
  const params = useParams();
  const router = useRouter();
  const id = Number(params?.id);
  const [event, setEvent] = useState<any>(null);
  const [qr, setQr] = useState<string|null>(null);

  useEffect(()=>{
    const load = async ()=>{
      const res = await fetch(`/api/events/${id}`);
      const j = await res.json();
      setEvent(j?.data||null);
    };
    if(id) load();
  },[id]);

  const getRSVP = async ()=>{
    try{ const res = await fetch('/api/events/rsvp',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ eventId:id, status:'going'})}); const j=await res.json(); if(res.ok && j?.qr?.qrCode){ setQr(j.qr.qrCode);} }catch(e){}
  };

  return (
    <DashboardLayout title="Event Details" subtitle="View event info and RSVP">
      {!event ? (
        <div className="text-gray-500">Loading...</div>
      ):(
        <div className="max-w-3xl space-y-4">
          {(event as any).posterUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt="poster" src={(event as any).posterUrl} className="w-full h-64 object-cover rounded-xl border" />
          )}
          <h1 className="text-2xl font-semibold">{event.name}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1"><CalendarIcon className="w-4 h-4"/>{new Date(event.eventDate).toLocaleDateString()}</span>
            <span className="flex items-center gap-1"><ClockIcon className="w-4 h-4"/>09:00 - 12:00</span>
            <span className="flex items-center gap-1"><MapPinIcon className="w-4 h-4"/>{event.location}</span>
          </div>
          <p className="text-gray-700">{event.description||'No description'}</p>
          <div className="flex items-center gap-2">
            <button onClick={getRSVP} className="px-4 py-2 bg-indigo-600 text-white rounded-lg flex items-center gap-1"><QrCodeIcon className="w-4 h-4"/> RSVP & Get QR</button>
            <button onClick={()=>router.push('/scanner')} className="px-4 py-2 border rounded-lg">Open Scanner</button>
          </div>
          {qr && (
            <div className="mt-4 p-4 border rounded-lg">
              <div className="text-sm text-gray-600 mb-2">Your RSVP QR payload:</div>
              <code className="block text-xs break-all">{qr}</code>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
