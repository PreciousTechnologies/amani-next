'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import Loading from '@/components/Loading';
import DashboardLayout from '@/components/DashboardLayout';
import {
  QrCodeIcon,
  CameraIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  UserGroupIcon,
  DocumentTextIcon,
  PlayIcon,
  StopIcon,
  PhotoIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  PlusIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  BoltIcon,
  UserPlusIcon,
  TrashIcon,
  ChevronDownIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import QRCode from 'react-qr-code';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import jsQR from 'jsqr';

// Types
interface ScanResult {
  id: string;
  type: 'member' | 'event' | 'visitor' | 'guest' | 'unknown';
  data: {
    name?: string;
    email?: string;
    phone?: string;
    membershipNumber?: string;
    eventName?: string;
    timestamp: string;
  };
  status: 'success' | 'pending' | 'error' | 'warning';
  message: string;
}

interface AttendanceRecord {
  id: string;
  memberName: string;
  memberNumber: string;
  scanTime: string;
  event: string;
  status: 'checked-in' | 'checked-out';
}

interface ScannerStats {
  totalScans: number;
  successfulScans: number;
  failedScans: number;
  attendanceCount: number;
}

export default function ScannerPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // State management
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState('');
  const [currentEvent, setCurrentEvent] = useState('Sunday Service');
  const [events, setEvents] = useState<{ id: number; name: string; eventDate: string }[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | undefined>(undefined);
  const [scannerMode, setScannerMode] = useState<'attendance' | 'registration' | 'lookup'>('attendance');
  const [activeTab, setActiveTab] = useState<'scanner' | 'results' | 'attendance'>('scanner');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState('');
  const [hasCamera, setHasCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [showMemberQR, setShowMemberQR] = useState(false);
  const [showEventQR, setShowEventQR] = useState(false);
  const [showScanDetail, setShowScanDetail] = useState<ScanResult | null>(null);
  const [showVisitorForm, setShowVisitorForm] = useState(false);
  const [visitorForm, setVisitorForm] = useState({ name: '', email: '', phone: '' });
  const [showLookup, setShowLookup] = useState(false);
  const [lookupMembership, setLookupMembership] = useState('');
  const [lookupName, setLookupName] = useState('');
  const [exporting, setExporting] = useState(false);
  const [beepEnabled, setBeepEnabled] = useState(true);
  // UX states
  const [scanBusy, setScanBusy] = useState(false);
  const [videoStarting, setVideoStarting] = useState(false);
  const [flash, setFlash] = useState<'none'|'green'|'red'>('none');
  const [toast, setToast] = useState<{show:boolean; type:'success'|'error'|'info'; message:string}>({show:false,type:'info',message:''});
  const [autoRefreshAttendance, setAutoRefreshAttendance] = useState(true);
  const [previewActive, setPreviewActive] = useState(false);
  // Pagination & sorting
  const [resultsPage, setResultsPage] = useState(1);
  const [resultsPageSize, setResultsPageSize] = useState(10);
  const [resultsSort, setResultsSort] = useState<'newest' | 'oldest' | 'name' | 'type' | 'status'>('newest');
  const [attendancePage, setAttendancePage] = useState(1);
  const [attendancePageSize, setAttendancePageSize] = useState(10);
  const [attendanceSort, setAttendanceSort] = useState<{ key: 'memberName' | 'memberNumber' | 'scanTime' | 'status'; dir: 'asc' | 'desc' }>({ key: 'scanTime', dir: 'desc' });
  // Bulk selection
  const [selectedScanIds, setSelectedScanIds] = useState<string[]>([]);
  const [selectedAttendanceIds, setSelectedAttendanceIds] = useState<string[]>([]);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRequestRef = useRef<number | null>(null);
  const lastCodeRef = useRef<string | null>(null);
  const lastScanTimestampRef = useRef<number>(0);
  const flashTimerRef = useRef<number | null>(null);

  // Role-based permissions
  const userRole = session?.user?.role || 'MEMBER';
  const isAdmin = userRole === 'ADMIN';
  const isLeader = userRole === 'LEADER';
  const canScan = isAdmin || isLeader;

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }
  // Auto-start camera preview so the real camera shows even before scanning
  startCameraPreview();
    // Load upcoming events for selection
    (async () => {
      try {
        const res = await fetch('/api/events?upcoming=true&limit=50');
        const j = await res.json();
        if (res.ok && j.success) {
          setEvents(j.data.events || []);
          if ((j.data.events || []).length && !selectedEventId) {
            setSelectedEventId(j.data.events[0].id);
            setCurrentEvent(j.data.events[0].name);
          }
        }
      } catch { /* ignore */ }
    })();
  }, [status, router]);

  // Fetch attendance from DB when selectedEventId changes
  useEffect(() => {
    if (!selectedEventId) return;
    setAttendanceLoading(true);
    setAttendanceError('');
    fetch(`/api/attendance/list?eventId=${selectedEventId}`)
      .then(async res => {
        const j = await res.json();
        if (!res.ok || !j.success) throw new Error(j.message || 'Failed');
        // Map DB records to AttendanceRecord[]
        setAttendanceRecords((j.data || []).map((r: any) => ({
          id: `${r.userId}-${r.eventId}`,
          memberName: r.user?.name || 'Unknown',
          memberNumber: String(r.user?.id || ''),
          scanTime: r.createdAt,
          event: r.event?.name || '',
          status: r.attended ? 'checked-in' : 'checked-out',
        })));
      })
      .catch(e => {
        setAttendanceError(e.message || 'Failed to load attendance');
        setAttendanceRecords([]);
      })
      .finally(() => setAttendanceLoading(false));
  }, [selectedEventId]);

  // Computed values
  const filteredResults = scanResults.filter(result => {
    const matchesSearch = searchTerm === '' || 
      result.data.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === '' || result.type === filterType;
    const matchesStatus = filterStatus === '' || result.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Sorting results
  const sortedResults = [...filteredResults].sort((a, b) => {
    switch (resultsSort) {
      case 'oldest':
        return new Date(a.data.timestamp).getTime() - new Date(b.data.timestamp).getTime();
      case 'name':
        return (a.data.name || '').localeCompare(b.data.name || '');
      case 'type':
        return a.type.localeCompare(b.type);
      case 'status':
        return a.status.localeCompare(b.status);
      case 'newest':
      default:
        return new Date(b.data.timestamp).getTime() - new Date(a.data.timestamp).getTime();
    }
  });

  const totalResultsPages = Math.max(1, Math.ceil(sortedResults.length / resultsPageSize));
  const paginatedResults = sortedResults.slice((resultsPage - 1) * resultsPageSize, resultsPage * resultsPageSize);

  const filteredAttendance = attendanceRecords.filter(record => {
    const matchesSearch = attendanceFilter === '' || 
      record.memberName.toLowerCase().includes(attendanceFilter.toLowerCase()) ||
      record.event.toLowerCase().includes(attendanceFilter.toLowerCase());
    return matchesSearch;
  });

  const sortedAttendance = [...filteredAttendance].sort((a, b) => {
    const dir = attendanceSort.dir === 'asc' ? 1 : -1;
    const { key } = attendanceSort;
    if (key === 'scanTime') {
      return (new Date(a.scanTime).getTime() - new Date(b.scanTime).getTime()) * dir;
    }
    return (a[key] as string).localeCompare(b[key] as string) * dir;
  });
  const totalAttendancePages = Math.max(1, Math.ceil(sortedAttendance.length / attendancePageSize));
  const paginatedAttendance = sortedAttendance.slice((attendancePage - 1) * attendancePageSize, attendancePage * attendancePageSize);

  const toggleAllScans = (checked: boolean) => {
    setSelectedScanIds(checked ? paginatedResults.map(r => r.id) : []);
  };
  const toggleScanId = (id: string) => {
    setSelectedScanIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };
  const bulkDeleteScans = () => {
    setScanResults(prev => prev.filter(r => !selectedScanIds.includes(r.id)));
    setSelectedScanIds([]);
  };

  const toggleAllAttendance = (checked: boolean) => {
    setSelectedAttendanceIds(checked ? paginatedAttendance.map(r => r.id) : []);
  };
  const toggleAttendanceId = (id: string) => {
    setSelectedAttendanceIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };
  const bulkCheckoutAttendance = () => {
    setAttendanceRecords(prev => prev.map(r => selectedAttendanceIds.includes(r.id) ? { ...r, status: 'checked-out' } : r));
    setSelectedAttendanceIds([]);
  };
  const bulkDeleteAttendance = () => {
    setAttendanceRecords(prev => prev.filter(r => !selectedAttendanceIds.includes(r.id)));
    setSelectedAttendanceIds([]);
  };

  const stats: ScannerStats = {
    totalScans: scanResults.length,
    successfulScans: scanResults.filter(r => r.status === 'success').length,
    failedScans: scanResults.filter(r => r.status === 'error').length,
    attendanceCount: attendanceRecords.filter(r => r.status === 'checked-in').length
  };

  // Helper functions
  const checkCameraAvailability = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setHasCamera(true);
      stream.getTracks().forEach(track => track.stop()); // Stop the stream immediately
    } catch (error) {
      setHasCamera(false);
      setCameraError('Camera not available or permission denied');
    }
  };

  const showToast = (type: 'success'|'error'|'info', message: string) => {
    setToast({ show: true, type, message });
    window.setTimeout(() => setToast(t => ({ ...t, show: false })), 2500);
  };

  const triggerFlash = (color: 'green'|'red') => {
    setFlash(color);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current as unknown as number);
    flashTimerRef.current = window.setTimeout(() => setFlash('none'), 400) as unknown as number;
  };

  // Differentiated audio + vibration feedback
  const playFeedback = (kind: 'success' | 'already' | 'error') => {
    if (!beepEnabled) return;
    try {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const playTone = (freq: number, start: number, duration: number, gainVal = 0.25) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        const t0 = ctx.currentTime + start;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(gainVal, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        osc.start(t0);
        osc.stop(t0 + duration + 0.01);
      };
      if (kind === 'success') {
        // Two quick ascending beeps
        playTone(900, 0, 0.12);
        playTone(1100, 0.14, 0.12);
      } else if (kind === 'already') {
        // Single short soft, slightly lower tone
        playTone(700, 0, 0.15, 0.2);
      } else {
        // Error: short buzz-like two low tones
        playTone(400, 0, 0.12, 0.25);
        playTone(350, 0.14, 0.12, 0.25);
      }
      // Close context shortly after
      setTimeout(() => {
        if (typeof (ctx as any).close === 'function') {
          try { (ctx as any).close(); } catch {}
        }
      }, 400);
    } catch {}
    if (navigator.vibrate) {
      if (kind === 'error') navigator.vibrate([60, 40, 60]);
      else if (kind === 'already') navigator.vibrate(30);
      else navigator.vibrate([20, 20]);
    }
  };

  const processFrame = async () => {
  if (!isScanning || !videoRef.current) return;
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Try BarcodeDetector first
      // @ts-ignore
      if (window.BarcodeDetector) {
        // @ts-ignore
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const barcodes = await detector.detect(canvas);
        if (barcodes.length > 0) {
          handleDecodedText(barcodes[0].rawValue || barcodes[0].rawData);
        }
      } else {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert'
        });
        if (code?.data) {
          handleDecodedText(code.data);
        }
      }
    } catch (e) {
      // Silent fail per frame
    } finally {
      if (isScanning) {
        frameRequestRef.current = requestAnimationFrame(processFrame);
      }
    }
  };

  const handleDecodedText = async (raw: string) => {
    const now = Date.now();
    if (raw === lastCodeRef.current && now - lastScanTimestampRef.current < 1500) return; // tighter debounce
    if (scanBusy) return;
    lastCodeRef.current = raw;
    lastScanTimestampRef.current = now;

    let parsed: any = {};
    let inferredType: 'member'|'event'|'visitor'|'guest'|'unknown' = 'unknown';
    try {
      parsed = JSON.parse(raw);
    } catch {
      // infer from our stored prefixes
      if (raw.startsWith('member:')) { inferredType = 'member'; parsed = { type: 'member' }; }
      else if (raw.startsWith('rsvp:')) { inferredType = 'member'; parsed = { type: 'member' }; }
      else if (raw.startsWith('event:')) { inferredType = 'event'; parsed = { type: 'event' }; }
      else if (/^MEM\d+/.test(raw)) { inferredType = 'member'; parsed = { type: 'member', membershipNumber: raw }; }
      else parsed = { type: 'unknown', value: raw };
    }

    const scanType: ScanResult['type'] = ['member', 'event', 'visitor', 'guest'].includes(parsed.type) ? parsed.type : inferredType;

    const newScan: ScanResult = {
      id: Date.now().toString(),
      type: scanType,
      data: {
        name: parsed.name,
        email: parsed.email,
        membershipNumber: parsed.membershipNumber,
        eventName: parsed.eventName,
        timestamp: new Date().toISOString()
      },
      status: 'pending',
      message: raw.substring(0, 120)
    };
    setScanResults(prev => [newScan, ...prev]);

    // Try server-side check-in using our attendance API
    try {
      setScanBusy(true);
      // Prefer structured QR payloads we generated (membership/event/rsvp)
      // Our stored qrCode values are plain strings like "member:<userId>:<uuid>" or "rsvp:<eventId>:<userId>:<uuid>"
  let qrCodeString = raw;
      // If the QR content is JSON and contains a field that looks like one of our payloads, try to extract it
      if (typeof parsed === 'object') {
        // If page-generated demo JSON, leave as-is; real app uses plain string codes displayed in /qr
      }

      // Resolve eventId to send when scanning membership QR
      let eventIdToUse: number | undefined = undefined;
      if (scanType === 'member') {
        // Use selected event from dropdown if available
        if (selectedEventId) eventIdToUse = selectedEventId;
        else {
          // No event selected, cannot check in with membership QR
          setScanResults(prev => prev.map(r => r.id === newScan.id ? ({ ...r, status: 'error', message: 'No event selected' }) : r));
          triggerFlash('red');
          showToast('error', 'Select an event to check in');
          playFeedback('error');
          return;
        }
        // Optionally parse eventName if present in payload (demo only)
      }

      const res = await fetch('/api/attendance/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrCode: qrCodeString, eventId: eventIdToUse })
      });
      const j = await res.json();

      setScanResults(prev => prev.map(r => r.id === newScan.id ? ({
        ...r,
        status: res.ok && j.success ? 'success' : (res.status === 409 ? 'warning' : 'error'),
        message: j.message || r.message,
        data: {
          ...r.data,
          name: j.data?.user?.name ?? r.data.name,
          eventName: j.data?.event?.name ?? r.data.eventName,
        }
      }) : r));

      if (res.ok && j.success) {
        triggerFlash('green');
        const already = typeof j.message === 'string' && j.message.toLowerCase().includes('already');
        if (already) {
          showToast('info', 'Already checked in');
          playFeedback('already');
        } else {
          showToast('success', 'Checked in successfully');
          playFeedback('success');
        }
        const att: AttendanceRecord = {
          id: `${j.data.registration.userId}-${j.data.registration.eventId}`,
          memberName: j.data.user?.name || 'Member',
          memberNumber: String(j.data.user?.id || ''),
          scanTime: newScan.data.timestamp,
          event: j.data.event?.name || 'Event',
          status: 'checked-in'
        };
        setAttendanceRecords(prev => {
          const exists = prev.find(x => x.id === att.id);
          return exists ? prev : [att, ...prev];
        });
      } else {
        triggerFlash('red');
        showToast('error', j.message || 'Check-in failed');
        playFeedback('error');
      }
    } catch (e:any) {
      setScanResults(prev => prev.map(r => r.id === newScan.id ? ({ ...r, status: 'error', message: 'Check-in failed' }) : r));
      triggerFlash('red');
      showToast('error', 'Check-in failed');
      playFeedback('error');
    } finally {
      setScanBusy(false);
    }

  if (scanType === 'unknown' && scannerMode === 'registration') {
      // open quick visitor registration
      setVisitorForm({ name: '', email: '', phone: '' });
      setShowVisitorForm(true);
    }

  // Audio/vibration feedback already handled contextually above
  };

  const handleRemoveScan = (id: string) => {
    setScanResults(prev => prev.filter(s => s.id !== id));
  };

  const handleRemoveAttendance = (id: string) => {
    setAttendanceRecords(prev => prev.filter(a => a.id !== id));
  };

  const toggleAttendanceStatus = (id: string) => {
    setAttendanceRecords(prev => prev.map(a => a.id === id ? { ...a, status: a.status === 'checked-in' ? 'checked-out' : 'checked-in' } : a));
  };

  const registerVisitor = () => {
    if (!visitorForm.name.trim()) return;
    const membershipNumber = 'VIS-' + Date.now().toString().slice(-6);
    const scan: ScanResult = {
      id: Date.now().toString(),
      type: 'visitor',
      data: { name: visitorForm.name, email: visitorForm.email, phone: visitorForm.phone, timestamp: new Date().toISOString() },
      status: 'pending',
      message: 'Visitor registered'
    };
    setScanResults(prev => [scan, ...prev]);
    setAttendanceRecords(prev => [{
      id: Date.now().toString(),
      memberName: visitorForm.name,
      memberNumber: membershipNumber,
      scanTime: scan.data.timestamp,
      event: currentEvent,
      status: 'checked-in'
    }, ...prev]);
    setShowVisitorForm(false);
  };

  const manualLookupCheckIn = () => {
    if (!lookupMembership.trim()) return;
    const now = new Date().toISOString();
    const scan: ScanResult = {
      id: Date.now().toString(),
      type: 'member',
      data: { name: lookupName || 'Member', membershipNumber: lookupMembership, timestamp: now },
      status: 'success',
      message: 'Manual check-in'
    };
    setScanResults(prev => [scan, ...prev]);
    setAttendanceRecords(prev => [{
      id: Date.now().toString(),
      memberName: lookupName || lookupMembership,
      memberNumber: lookupMembership,
      scanTime: now,
      event: currentEvent,
      status: 'checked-in'
    }, ...prev]);
    setLookupMembership('');
    setLookupName('');
    setShowLookup(false);
  };

  const exportCSV = () => {
    setExporting(true);
    const headers = ['Type','Name','Membership','Event','Timestamp','Status'];
    const rows = scanResults.map(r => [r.type, r.data.name || '', r.data.membershipNumber || '', r.data.eventName || currentEvent, r.data.timestamp, r.status]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'scan_results.csv'; a.click(); URL.revokeObjectURL(url);
    setExporting(false);
  };

  const exportExcel = () => {
    const data = scanResults.map(r => ({
      Type: r.type,
      Name: r.data.name || '',
      Membership: r.data.membershipNumber || '',
      Event: r.data.eventName || currentEvent,
      Timestamp: r.data.timestamp,
      Status: r.status
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Scans');
    XLSX.writeFile(wb, 'scan_results.xlsx');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text('Scan Results', 14, 16);
    doc.setFontSize(10);
    let y = 24;
    scanResults.slice(0, 40).forEach(r => {
      doc.text(`${r.type} | ${r.data.name || ''} | ${r.data.membershipNumber || ''} | ${r.status}`, 14, y);
      y += 6;
      if (y > 270) { doc.addPage(); y = 20; }
    });
    doc.save('scan_results.pdf');
  };

  const startCameraPreview = async () => {
    if (previewActive) return;
    try {
      // Require secure context (HTTPS) or localhost for camera access in modern browsers
      const isLocalhost = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
      const isSecure = typeof window !== 'undefined' && (window.isSecureContext || isLocalhost);
      if (!isSecure) {
        setCameraError('Camera requires HTTPS or localhost. Open the app at http://localhost:3000 or use HTTPS for your LAN URL.');
        setHasCamera(false);
        setPreviewActive(false);
        return;
      }
      setVideoStarting(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'environment',
        },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraError('');
        setHasCamera(true);
        videoRef.current.onloadedmetadata = () => {
          setVideoStarting(false);
          setPreviewActive(true);
        };
      }
    } catch (error) {
      setCameraError('Failed to start camera');
      setVideoStarting(false);
      setPreviewActive(false);
      setHasCamera(false);
    }
  };

  const startScanning = async () => {
    try {
      if (!previewActive) {
        await startCameraPreview();
      }
      setIsScanning(true);
      // If metadata already loaded, start processing immediately
      if (videoRef.current && (videoRef.current as HTMLVideoElement).readyState >= 2) {
        processFrame();
      } else if (videoRef.current) {
        videoRef.current.onloadedmetadata = () => {
          processFrame();
        };
      }
    } catch (error) {
      setCameraError('Failed to start scanner');
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    if (frameRequestRef.current) cancelAnimationFrame(frameRequestRef.current);
    frameRequestRef.current = null;
    setIsScanning(false);
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setPreviewActive(false);
  };

  // Auto-start preview when entering the scanner tab and camera is available
  useEffect(() => {
    if (hasCamera && activeTab === 'scanner' && !previewActive) {
      startCameraPreview();
    }
  }, [hasCamera, activeTab]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (frameRequestRef.current) cancelAnimationFrame(frameRequestRef.current);
      stopCamera();
    };
  }, []);

  const simulateQRScan = () => {
    const newScan: ScanResult = {
      id: Date.now().toString(),
      type: 'member',
      data: {
        name: 'Test Member',
        email: 'test@example.com',
        membershipNumber: 'TEST001',
        timestamp: new Date().toISOString()
      },
      status: 'success',
      message: 'Test scan successful'
    };

    setScanResults(prev => [newScan, ...prev]);
    
    // Add to attendance if it's a member scan
    if (newScan.type === 'member') {
      const newAttendance: AttendanceRecord = {
        id: Date.now().toString(),
        memberName: newScan.data.name || 'Unknown',
        memberNumber: newScan.data.membershipNumber || 'UNKNOWN',
        scanTime: newScan.data.timestamp,
        event: currentEvent,
        status: 'checked-in'
      };
      setAttendanceRecords(prev => [newAttendance, ...prev]);
    }
  };

  if (status === 'loading') {
    return <Loading />;
  }

  if (!canScan) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white shadow-lg rounded-lg p-8 text-center">
            <ExclamationTriangleIcon className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Restricted</h2>
            <p className="text-gray-600 mb-6">
              You need admin or leader privileges to access the QR scanner functionality.
            </p>
            <button
              onClick={() => router.push('/dashboard')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <>
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 rounded-2xl p-8 text-white">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div className="mb-6 lg:mb-0">
                <h1 className="text-3xl font-bold mb-2">QR Scanner</h1>
                <p className="text-blue-100 text-lg">Scan QR codes for attendance and member management</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                {events.length > 0 && (
                  <select
                    value={selectedEventId}
                    onChange={e => {
                      const id = Number(e.target.value);
                      setSelectedEventId(id);
                      const ev = events.find(x => x.id === id);
                      if (ev) setCurrentEvent(ev.name);
                    }}
                    className="bg-white text-blue-700 px-4 py-3 rounded-xl font-medium"
                    title="Selected Event"
                  >
                    {events.map(ev => (<option key={ev.id} value={ev.id}>{ev.name}</option>))}
                  </select>
                )}
                <button
                  onClick={isScanning ? stopScanning : startScanning}
                  disabled={!hasCamera}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                    !hasCamera
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : isScanning
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-white hover:bg-gray-100 text-blue-600'
                  }`}
                >
                  {isScanning ? <StopIcon className="w-5 h-5" /> : <CameraIcon className="w-5 h-5" />}
                  <span>{isScanning ? 'Stop Scanning' : (videoStarting ? 'Starting…' : 'Start Scanning')}</span>
                </button>
                <button
                  onClick={previewActive ? stopCamera : startCameraPreview}
                  disabled={!hasCamera}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                    !hasCamera
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : previewActive
                      ? 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                      : 'bg-white/20 hover:bg-white/30 text-white'
                  }`}
                >
                  {previewActive ? <StopIcon className="w-5 h-5" /> : <CameraIcon className="w-5 h-5" />}
                  <span>{previewActive ? 'Stop Camera' : (videoStarting ? 'Starting…' : 'Start Camera')}</span>
                </button>
                <button
                  onClick={simulateQRScan}
                  className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                >
                  <QrCodeIcon className="w-5 h-5" />
                  <span>Test Scan</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Total Scans</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalScans}</p>
              </div>
              <div className="p-3 bg-blue-600 rounded-lg">
                <QrCodeIcon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Successful</p>
                <p className="text-2xl font-bold text-gray-900">{stats.successfulScans}</p>
              </div>
              <div className="p-3 bg-green-600 rounded-lg">
                <CheckCircleIcon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-600 text-sm font-medium">Failed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.failedScans}</p>
              </div>
              <div className="p-3 bg-red-600 rounded-lg">
                <XCircleIcon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Present Today</p>
                <p className="text-2xl font-bold text-gray-900">{stats.attendanceCount}</p>
              </div>
              <div className="p-3 bg-purple-600 rounded-lg">
                <UserGroupIcon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
          <div className="p-6">
            {/* Tab Navigation */}
            <div className="mb-6">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                  <button
                    onClick={() => setActiveTab('scanner')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'scanner'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <QrCodeIcon className="w-5 h-5" />
                      <span>Scanner</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('results')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'results'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <DocumentTextIcon className="w-5 h-5" />
                      <span>Results ({scanResults.length})</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('attendance')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'attendance'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <UserGroupIcon className="w-5 h-5" />
                      <span>Attendance ({attendanceRecords.length})</span>
                    </div>
                  </button>
                </nav>
              </div>
            </div>

            {/* Content Area */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 min-h-[600px]">
              {/* Scanner Tab */}
              {activeTab === 'scanner' && (
                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Camera View */}
                    <div className="space-y-6">
                      <div className={`bg-gray-900 rounded-2xl overflow-hidden aspect-video relative ${flash==='green' ? 'ring-4 ring-green-400' : flash==='red' ? 'ring-4 ring-red-400' : ''}`}>
                        {previewActive ? (
                          <>
                            <video
                              ref={videoRef}
                              className="w-full h-full object-cover"
                              autoPlay
                              playsInline
                              muted
                            />
                            <canvas
                              ref={canvasRef}
                              className="absolute top-0 left-0 w-full h-full"
                              style={{ display: 'none' }}
                            />
                            {/* Scanner Overlay */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-64 h-64 border-4 border-blue-500 rounded-2xl relative">
                                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-400 rounded-tl-lg"></div>
                                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-400 rounded-tr-lg"></div>
                                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-400 rounded-bl-lg"></div>
                                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-400 rounded-br-lg"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="w-2 h-full bg-blue-500 opacity-50 animate-pulse"></div>
                                </div>
                              </div>
                            </div>
                            {isScanning && scanBusy && (
                              <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center">
                                <div className="bg-white/90 text-gray-800 px-4 py-2 rounded-lg shadow">
                                  Checking in...
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="text-center text-white">
                              <CameraIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                              <p className="text-lg font-medium mb-2">Camera Idle</p>
                              <p className="text-sm opacity-75">Click "Start Camera" to preview, then "Start Scanning" to decode</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Camera Controls */}
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={isScanning ? stopScanning : startScanning}
                          disabled={!hasCamera}
                          className={`flex-1 py-3 px-6 rounded-xl font-medium transition-all duration-200 ${
                            !hasCamera
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              : isScanning
                              ? 'bg-red-600 hover:bg-red-700 text-white'
                              : 'bg-blue-600 hover:bg-blue-700 text-white'
                          }`}
                        >
                          {isScanning ? (
                            <div className="flex items-center justify-center space-x-2">
                              <StopIcon className="w-5 h-5" />
                              <span>Stop Scanning</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center space-x-2">
                              <PlayIcon className="w-5 h-5" />
                              <span>Start Scanning</span>
                            </div>
                          )}
                        </button>
                        <button
                          onClick={previewActive ? stopCamera : startCameraPreview}
                          disabled={!hasCamera}
                          className={`px-6 py-3 ${previewActive ? 'bg-gray-600 hover:bg-gray-700' : 'bg-gray-600 hover:bg-gray-700'} text-white rounded-xl font-medium transition-colors`}
                        >
                          <div className="flex items-center space-x-2">
                            {previewActive ? <StopIcon className="w-5 h-5" /> : <CameraIcon className="w-5 h-5" />}
                            <span>{previewActive ? 'Stop Camera' : 'Start Camera'}</span>
                          </div>
                        </button>
                        <button
                          onClick={simulateQRScan}
                          className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-medium transition-colors"
                        >
                          <div className="flex items-center space-x-2">
                            <PhotoIcon className="w-5 h-5" />
                            <span>Test</span>
                          </div>
                        </button>
                        <button
                          onClick={() => window.location.reload()}
                          className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors"
                        >
                          <ArrowPathIcon className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Error Display */}
                      {cameraError && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                          <div className="flex items-center space-x-2">
                            <XCircleIcon className="w-5 h-5 text-red-600" />
                            <p className="text-red-700 font-medium">Camera Error</p>
                          </div>
                          <p className="text-red-600 text-sm mt-1">{cameraError}</p>
                        </div>
                      )}
                    </div>

                    {/* Scanner Info & Instructions */}
                    <div className="space-y-6">
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="p-2 bg-blue-600 rounded-lg">
                            <InformationCircleIcon className="w-6 h-6 text-white" />
                          </div>
                          <h3 className="text-lg font-semibold text-blue-900">How to Use</h3>
                        </div>
                        <ul className="space-y-2 text-blue-800">
                          <li className="flex items-start space-x-2">
                            <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">1</span>
                            <span>Position the QR code within the scanning area</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">2</span>
                            <span>Ensure good lighting for accurate scanning</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">3</span>
                            <span>Hold steady until the code is recognized</span>
                          </li>
                          <li className="flex items-start space-x-2">
                            <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">4</span>
                            <span>Check the results in the scan results tab</span>
                          </li>
                        </ul>
                      </div>

                      {/* Current Settings */}
                      <div className="bg-gray-50 rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Settings</h3>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Mode</span>
                            <span className="font-medium text-gray-900 capitalize">{scannerMode}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Event</span>
                            {events.length > 0 ? (
                              <select
                                value={selectedEventId}
                                onChange={e => {
                                  const id = Number(e.target.value);
                                  setSelectedEventId(id);
                                  const ev = events.find(x => x.id === id);
                                  if (ev) setCurrentEvent(ev.name);
                                }}
                                className="font-medium text-gray-900 border border-gray-200 rounded-md px-2 py-1 text-sm"
                              >
                                {events.map(ev => (
                                  <option key={ev.id} value={ev.id}>{ev.name}</option>
                                ))}
                              </select>
                            ) : (
                              <span className="font-medium text-gray-900">{currentEvent}</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Camera Status</span>
                            <span className={`font-medium ${hasCamera ? 'text-green-600' : 'text-red-600'}`}>
                              {hasCamera ? 'Available' : 'Not Available'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Scanner Status</span>
                            <span className={`font-medium ${isScanning ? 'text-blue-600' : 'text-gray-600'}`}>
                              {isScanning ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="bg-gray-50 rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                          <button onClick={() => setShowMemberQR(true)} className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 px-4 rounded-lg text-left transition-colors">
                            <div className="flex items-center space-x-3">
                              <PlusIcon className="w-5 h-5 text-gray-400" />
                              <span>Generate Member QR Code</span>
                            </div>
                          </button>
                          <button onClick={() => setShowEventQR(true)} className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 px-4 rounded-lg text-left transition-colors">
                            <div className="flex items-center space-x-3">
                              <QrCodeIcon className="w-5 h-5 text-gray-400" />
                              <span>Generate Event QR Code</span>
                            </div>
                          </button>
                          <button onClick={() => setShowLookup(true)} className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 px-4 rounded-lg text-left transition-colors">
                            <div className="flex items-center space-x-3">
                              <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
                              <span>Manual Lookup / Check-in</span>
                            </div>
                          </button>
                          <button onClick={() => { setVisitorForm({ name: '', email: '', phone: '' }); setShowVisitorForm(true); }} className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 px-4 rounded-lg text-left transition-colors">
                            <div className="flex items-center space-x-3">
                              <UserPlusIcon className="w-5 h-5 text-gray-400" />
                              <span>Register Visitor</span>
                            </div>
                          </button>
                          <button 
                            onClick={() => setActiveTab('attendance')}
                            className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 py-3 px-4 rounded-lg text-left transition-colors"
                          >
                            <div className="flex items-center space-x-3">
                              <EyeIcon className="w-5 h-5 text-gray-400" />
                              <span>View Attendance Records</span>
                            </div>
                          </button>
                          <div className="grid grid-cols-3 gap-2 pt-2">
                            <button onClick={exportCSV} className="text-xs bg-gray-100 hover:bg-gray-200 py-2 rounded-md font-medium">CSV</button>
                            <button onClick={exportExcel} className="text-xs bg-gray-100 hover:bg-gray-200 py-2 rounded-md font-medium">Excel</button>
                            <button onClick={exportPDF} className="text-xs bg-gray-100 hover:bg-gray-200 py-2 rounded-md font-medium">PDF</button>
                          </div>
                          <label className="flex items-center space-x-2 text-xs text-gray-600 pt-1">
                            <input type="checkbox" checked={beepEnabled} onChange={e => setBeepEnabled(e.target.checked)} />
                            <span>Sound / vibration feedback</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Results Tab */}
              {activeTab === 'results' && (
                <div className="p-6">
                  <div className="space-y-6">
                    {/* Search and Filters */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
                        <div className="flex-1">
                          <div className="relative">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="text"
                              placeholder="Search results..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        </div>
                        <div className="flex space-x-2 items-center">
                          <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="">All Types</option>
                            <option value="member">Member</option>
                            <option value="visitor">Visitor</option>
                            <option value="event">Event</option>
                          </select>
                          <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="">All Status</option>
                            <option value="success">Success</option>
                            <option value="pending">Pending</option>
                            <option value="error">Error</option>
                            <option value="warning">Warning</option>
                          </select>
                          <select
                            value={resultsSort}
                            onChange={e => { setResultsSort(e.target.value as any); setResultsPage(1); }}
                            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="newest">Newest</option>
                            <option value="oldest">Oldest</option>
                            <option value="name">Name</option>
                            <option value="type">Type</option>
                            <option value="status">Status</option>
                          </select>
                          <select
                            value={resultsPageSize}
                            onChange={e => { setResultsPageSize(Number(e.target.value)); setResultsPage(1); }}
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                          </select>
                          {selectedScanIds.length > 0 && (
                            <button onClick={bulkDeleteScans} className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium">Delete ({selectedScanIds.length})</button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Results List */}
                    <div className="space-y-4">
                      {filteredResults.length === 0 ? (
                        <div className="text-center py-12">
                          <QrCodeIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No Scan Results</h3>
                          <p className="text-gray-500">Start scanning QR codes to see results here.</p>
                        </div>
                      ) : (
                        paginatedResults.map((result) => (
                          <div key={result.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-3 mb-2">
                                  <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" checked={selectedScanIds.includes(result.id)} onChange={() => toggleScanId(result.id)} />
                                  <div className={`p-2 rounded-lg ${
                                    result.type === 'member' ? 'bg-blue-100' :
                                    result.type === 'visitor' ? 'bg-green-100' :
                                    'bg-purple-100'
                                  }`}>
                                    {result.type === 'member' ? (
                                      <UserIcon className="w-5 h-5 text-blue-600" />
                                    ) : result.type === 'visitor' ? (
                                      <UserPlusIcon className="w-5 h-5 text-green-600" />
                                    ) : (
                                      <CalendarIcon className="w-5 h-5 text-purple-600" />
                                    )}
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-gray-900">{result.data.name || 'Unknown'}</h4>
                                    <p className="text-sm text-gray-500 capitalize">{result.type}</p>
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                  <div>
                                    <span className="text-gray-500">Scanned</span>
                                    <p className="font-medium">{new Date(result.data.timestamp).toLocaleString()}</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-500">Event</span>
                                    <p className="font-medium">{result.data.eventName || 'General'}</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-500">Message</span>
                                    <p className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                                      {result.message.substring(0, 20)}...
                                    </p>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                      result.status === 'success' ? 'bg-green-100 text-green-800' :
                                      result.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                      result.status === 'warning' ? 'bg-orange-100 text-orange-800' :
                                      'bg-red-100 text-red-800'
                                    }`}>
                                      {result.status}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2 ml-4">
                                <button onClick={() => setShowScanDetail(result)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                                  <EyeIcon className="w-5 h-5" />
                                </button>
                                <button onClick={() => handleRemoveScan(result.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                                  <TrashIcon className="w-5 h-5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Pagination */}
                    {filteredResults.length > 0 && (
                      <div className="flex items-center justify-between border-t border-gray-200 pt-6">
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" onChange={e => toggleAllScans(e.target.checked)} checked={paginatedResults.length>0 && paginatedResults.every(r => selectedScanIds.includes(r.id))} />
                          <span>Showing {(resultsPage-1)*resultsPageSize + 1}-{Math.min(resultsPage*resultsPageSize, sortedResults.length)} of {sortedResults.length} filtered ({scanResults.length} total)</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button disabled={resultsPage===1} onClick={()=>setResultsPage(p=>Math.max(1,p-1))} className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50">Prev</button>
                          <span className="text-sm text-gray-600">{resultsPage}/{totalResultsPages}</span>
                          <button disabled={resultsPage===totalResultsPages} onClick={()=>setResultsPage(p=>Math.min(totalResultsPages,p+1))} className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50">Next</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Attendance Tab */}
              {activeTab === 'attendance' && (
                <div className="p-6">
                  <div className="space-y-6">
                    {/* Search and Filters */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
                        <div className="flex-1">
                          <div className="relative">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="text"
                              placeholder="Search attendance records..."
                              value={attendanceFilter}
                              onChange={(e) => setAttendanceFilter(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
                            Export Data
                          </button>
                          <button className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors">
                            Generate Report
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Attendance Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-blue-600 text-sm font-medium">Total Check-ins</p>
                            <p className="text-2xl font-bold text-blue-900">
                              {attendanceRecords.filter(r => r.status === 'checked-in').length}
                            </p>
                          </div>
                          <div className="p-3 bg-blue-600 rounded-lg">
                            <UserGroupIcon className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-green-600 text-sm font-medium">Active Attendees</p>
                            <p className="text-2xl font-bold text-green-900">
                              {attendanceRecords.filter(r => r.status === 'checked-in').length}
                            </p>
                          </div>
                          <div className="p-3 bg-green-600 rounded-lg">
                            <CheckCircleIcon className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-purple-600 text-sm font-medium">Events Today</p>
                            <p className="text-2xl font-bold text-purple-900">3</p>
                          </div>
                          <div className="p-3 bg-purple-600 rounded-lg">
                            <CalendarIcon className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Attendance Records */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900">Recent Attendance</h3>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <ClockIcon className="w-4 h-4" />
                          <span>Last updated: {new Date().toLocaleTimeString()}</span>
                        </div>
                      </div>

                      {attendanceLoading ? (
                        <div className="text-center py-12">
                          <UserGroupIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading attendance...</h3>
                        </div>
                      ) : attendanceError ? (
                        <div className="text-center py-12">
                          <UserGroupIcon className="w-16 h-16 mx-auto text-red-300 mb-4" />
                          <h3 className="text-lg font-medium text-red-700 mb-2">{attendanceError}</h3>
                        </div>
                      ) : filteredAttendance.length === 0 ? (
                        <div className="text-center py-12">
                          <UserGroupIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No Attendance Records</h3>
                          <p className="text-gray-500">Attendance records will appear here as members check in.</p>
                        </div>
                      ) : (
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Member
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Member Number
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Event
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Check-in Time
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {paginatedAttendance.map((record) => (
                                  <tr key={record.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10">
                                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                            <UserIcon className="h-6 w-6 text-blue-600" />
                                          </div>
                                        </div>
                                        <div className="ml-4">
                                          <div className="text-sm font-medium text-gray-900">
                                            {record.memberName}
                                          </div>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {record.memberNumber}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                      {record.event}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {new Date(record.scanTime).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        record.status === 'checked-in' 
                                          ? 'bg-green-100 text-green-800' 
                                          : 'bg-red-100 text-red-800'
                                      }`}>
                                        {record.status === 'checked-in' ? 'Checked In' : 'Checked Out'}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                    {/* Pagination Attendance */}
                    {filteredAttendance.length > 0 && (
                      <div className="flex items-center justify-between border-t border-gray-200 pt-6">
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" onChange={e => toggleAllAttendance(e.target.checked)} checked={paginatedAttendance.length>0 && paginatedAttendance.every(r => selectedAttendanceIds.includes(r.id))} />
                          <span>Showing {(attendancePage-1)*attendancePageSize + 1}-{Math.min(attendancePage*attendancePageSize, sortedAttendance.length)} of {sortedAttendance.length} filtered ({attendanceRecords.length} total)</span>
                          <select value={attendancePageSize} onChange={e => { setAttendancePageSize(Number(e.target.value)); setAttendancePage(1); }} className="ml-2 px-2 py-1 border border-gray-200 rounded text-xs">
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                          </select>
                        </div>
                        <div className="flex items-center space-x-2">
                          {selectedAttendanceIds.length>0 && (
                            <>
                              <button onClick={bulkCheckoutAttendance} className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm">Check-out ({selectedAttendanceIds.length})</button>
                              <button onClick={bulkDeleteAttendance} className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm">Delete</button>
                            </>
                          )}
                          <button disabled={attendancePage===1} onClick={()=>setAttendancePage(p=>Math.max(1,p-1))} className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50">Prev</button>
                          <span className="text-sm text-gray-600">{attendancePage}/{totalAttendancePages}</span>
                          <button disabled={attendancePage===totalAttendancePages} onClick={()=>setAttendancePage(p=>Math.min(totalAttendancePages,p+1))} className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50">Next</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
  </DashboardLayout>
  {/* Toast */}
    {toast.show && (
      <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg shadow-lg text-white ${toast.type==='success' ? 'bg-green-600' : toast.type==='error' ? 'bg-red-600' : 'bg-blue-600'}`}>
        {toast.message}
      </div>
    )}
  {/* Modals */}
    {showMemberQR && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm relative">
          <button onClick={() => setShowMemberQR(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">✕</button>
          <h3 className="text-lg font-semibold mb-4">Member QR Code</h3>
          <div className="bg-white p-4 rounded-lg border inline-block mx-auto">
            <QRCode value={JSON.stringify({ type: 'member', membershipNumber: 'MEM-DEMO', name: 'Demo Member' })} size={192} />
          </div>
          <p className="text-xs text-gray-500 mt-4">Scan to register / check-in this demo member.</p>
        </div>
      </div>
    )}
    {showEventQR && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm relative">
          <button onClick={() => setShowEventQR(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">✕</button>
            <h3 className="text-lg font-semibold mb-4">Event QR Code</h3>
            <div className="bg-white p-4 rounded-lg border inline-block mx-auto">
              <QRCode value={JSON.stringify({ type: 'event', eventName: currentEvent })} size={192} />
            </div>
            <p className="text-xs text-gray-500 mt-4">Attendees can scan to link to this event.</p>
        </div>
      </div>
    )}
    {showScanDetail && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg relative">
          <button onClick={() => setShowScanDetail(null)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">✕</button>
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2"><QrCodeIcon className="w-5 h-5 text-blue-600" /><span>Scan Detail</span></h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Type</p>
              <p className="font-medium capitalize">{showScanDetail?.type}</p>
            </div>
            <div>
              <p className="text-gray-500">Status</p>
              <p className="font-medium">{showScanDetail?.status}</p>
            </div>
            <div>
              <p className="text-gray-500">Name</p>
              <p className="font-medium">{showScanDetail?.data.name || '—'}</p>
            </div>
            <div>
              <p className="text-gray-500">Membership #</p>
              <p className="font-medium">{showScanDetail?.data.membershipNumber || '—'}</p>
            </div>
            <div className="col-span-2">
              <p className="text-gray-500">Raw Message</p>
              <p className="font-mono text-xs bg-gray-100 rounded p-2 break-all">{showScanDetail?.message}</p>
            </div>
            <div>
              <p className="text-gray-500">Timestamp</p>
              <p className="font-medium">{showScanDetail?.data.timestamp ? new Date(showScanDetail.data.timestamp).toLocaleString() : '—'}</p>
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-2">
            <button onClick={() => showScanDetail && handleRemoveScan(showScanDetail.id)} className="px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium">Delete</button>
            <button onClick={() => setShowScanDetail(null)} className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-medium">Close</button>
          </div>
        </div>
      </div>
    )}
    {showVisitorForm && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md relative">
          <button onClick={() => setShowVisitorForm(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">✕</button>
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2"><UserPlusIcon className="w-5 h-5 text-green-600" /><span>Register Visitor</span></h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
              <input value={visitorForm.name} onChange={e => setVisitorForm(v => ({ ...v, name: e.target.value }))} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                <input value={visitorForm.email} onChange={e => setVisitorForm(v => ({ ...v, email: e.target.value }))} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                <input value={visitorForm.phone} onChange={e => setVisitorForm(v => ({ ...v, phone: e.target.value }))} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button onClick={() => setShowVisitorForm(false)} className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-medium">Cancel</button>
              <button onClick={registerVisitor} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">Save & Check-in</button>
            </div>
          </div>
        </div>
      </div>
    )}
    {showLookup && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md relative">
          <button onClick={() => setShowLookup(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600">✕</button>
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2"><MagnifyingGlassIcon className="w-5 h-5 text-indigo-600" /><span>Manual Lookup / Check-in</span></h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Membership Number</label>
              <input value={lookupMembership} onChange={e => setLookupMembership(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Name (optional)</label>
              <input value={lookupName} onChange={e => setLookupName(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button onClick={() => setShowLookup(false)} className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-medium">Cancel</button>
              <button onClick={manualLookupCheckIn} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">Check In</button>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
