import React, { useState, useEffect } from 'react';
import {
  Layers,
  Calendar,
  Clock,
  Plus,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Building,
  GraduationCap,
  Users,
  Sparkles,
  ArrowRight,
  Filter,
  Pencil,
  Trash2,
  X,
  FileDown,
  Printer,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEPARTMENTS, COURSES } from '../../data/mockData';
import { TimetableSlot } from '../../types';
import { DigitalQuestionBank } from './DigitalQuestionBank';
import CompleteIHTMedicalERP from './CompleteIHTMedicalERP';
import IHTMedicalAutomation18Module from './IHTMedicalAutomation18Module';
import { SafeErrorBoundary } from '../common/SafeErrorBoundary';
import { ModuleTrashButton } from '../common/ModuleTrashButton';
import { ModuleRecycleBinModal } from '../common/ModuleRecycleBinModal';
import { addToTrash, TrashRecord } from '../../utils/recycleBinStorage';

export const AcademicManagement: React.FC = () => {
  const { timetable, setTimetable, addTimetableSlot, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'timetable' | 'courses' | 'departments' | 'question_bank' | 'iht_automation' | 'iht_erp'>('timetable');
  const [selectedDay, setSelectedDay] = useState<string>('All');

  // ম্যানুয়াল ডিপার্টমেন্ট ইনপুট স্টেট (ক্যাপচার ২৪_২)
  const [selectedDept, setSelectedDept] = useState<string>(() => {
    try {
      return localStorage.getItem('bimdt_routine_dept') || 'কম্পিউটার সায়েন্স (CSE)';
    } catch {
      return 'কম্পিউটার সায়েন্স (CSE)';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('bimdt_routine_dept', selectedDept);
    } catch (e) {
      console.error(e);
    }
  }, [selectedDept]);

  // ডায়নামিক এডিটেবল সময় স্লট স্টেট (ক্যাপচার ২৪_২)
  const DEFAULT_TIME_SLOTS = [
    '09:00 - 10:00',
    '10:15 - 11:15',
    '11:30 - 12:30',
    '01:30 - 02:30',
    '02:45 - 03:45',
  ];

  const [timeSlots, setTimeSlots] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bimdt_routine_timeslots');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_TIME_SLOTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('bimdt_routine_timeslots', JSON.stringify(timeSlots));
    } catch (e) {
      console.error(e);
    }
  }, [timeSlots]);

  // সময় স্লট এডিট/অ্যাড/ডিলিট মডেল স্টেট
  const [editingTimeSlot, setEditingTimeSlot] = useState<{ index: number; value: string } | null>(null);
  const [isAddTimeSlotModalOpen, setIsAddTimeSlotModalOpen] = useState(false);
  const [newTimeSlotInput, setNewTimeSlotInput] = useState('');
  const [timeSlotToDelete, setTimeSlotToDelete] = useState<{ index: number; value: string } | null>(null);

  // Timetable builder modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSlot, setNewSlot] = useState<Partial<TimetableSlot>>({
    day: 'Sat',
    timeSlot: '09:00 - 10:00',
    courseCode: '',
    courseName: '',
    room: '',
    instructor: '',
    department: 'কম্পিউটার সায়েন্স (CSE)',
    section: 'Sec-A',
    color: 'border-emerald-500 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-700',
  });

  // Edit slot modal state
  const [slotToEdit, setSlotToEdit] = useState<TimetableSlot | null>(null);

  // Delete slot confirmation modal state
  const [slotToDelete, setSlotToDelete] = useState<TimetableSlot | null>(null);

  // ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল স্টেট (Capture 27_4)
  const [isTrashOpen, setIsTrashOpen] = useState(false);

  const days: ('Sat' | 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri')[] = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const dayFilters = ['All', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;

  const dayTranslations: Record<string, string> = {
    'Sat': 'শনিবার',
    'Sun': 'রবিবার',
    'Mon': 'সোমবার',
    'Tue': 'মঙ্গলবার',
    'Wed': 'বুধবার',
    'Thu': 'বৃহস্পতিবার',
    'Fri': 'শুক্রবার',
    'All': 'সকল দিন'
  };

  // বিভাগ ম্যাচিং হেল্পার (কাস্টম বা প্রিসেট যেকোনো নামের সাথে ম্যাচ)
  const isDeptMatch = (slotDept: string, currentDept: string) => {
    if (!currentDept || currentDept === 'All') return true;
    const d1 = (slotDept || '').toLowerCase().trim();
    const d2 = (currentDept || '').toLowerCase().trim();
    if (d1 === d2) return true;
    if (d1.includes('cse') && d2.includes('cse')) return true;
    if (d1.includes('ece') && d2.includes('ece')) return true;
    if (d1.includes('mech') && d2.includes('mech')) return true;
    if (d1.includes('mba') && d2.includes('mba')) return true;
    return d1.includes(d2) || d2.includes(d1);
  };

  const handleCreateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlot.courseCode || !newSlot.room || !newSlot.instructor) {
      showToast('তথ্য পূরণ করুন', 'অনুগ্রহ করে সকল ঘর পূরণ করুন।', 'error');
      return;
    }
    const result = addTimetableSlot({
      ...newSlot,
      department: selectedDept || newSlot.department || 'CSE',
      id: `tt-${Date.now()}`,
    } as TimetableSlot);

    if (result.success) {
      setIsAddModalOpen(false);
    }
  };

  const handleUpdateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotToEdit) return;
    if (!slotToEdit.courseCode || !slotToEdit.courseName || !slotToEdit.room || !slotToEdit.instructor) {
      showToast('তথ্য পূরণ করুন', 'অনুগ্রহ করে সকল আবশ্যক ঘর পূরণ করুন।', 'error');
      return;
    }
    setTimetable((prev) => prev.map((s) => (s.id === slotToEdit.id ? slotToEdit : s)));
    showToast('স্লট আপডেট সম্পন্ন', `${slotToEdit.courseCode} (${slotToEdit.courseName}) স্লটের তথ্য সফলভাবে আপডেট হয়েছে।`, 'success');
    setSlotToEdit(null);
  };

  const confirmDeleteSlot = () => {
    if (!slotToDelete) return;
    addToTrash('curriculum', {
      id: slotToDelete.id,
      title: `${slotToDelete.courseCode} - ${slotToDelete.courseName}`,
      subtitle: `${dayTranslations[slotToDelete.day] || slotToDelete.day} (${slotToDelete.timeSlot}) | রুম: ${slotToDelete.room} | শিক্ষক: ${slotToDelete.instructor}`,
      category: 'ক্লাস রুটিন স্লট',
      badge: slotToDelete.department || 'কারিকুলাম',
      originalData: slotToDelete,
    });
    setTimetable((prev) => prev.filter((s) => s.id !== slotToDelete.id));
    showToast('স্লট ট্র্যাশে পাঠানো হয়েছে', 'রুটিন স্লটটি ট্র্যাশ ফোল্ডারে সংরক্ষিত হয়েছে (প্রয়োজনে রিস্টোর করতে পারেন)।', 'info');
    setSlotToDelete(null);
  };

  const handleRestoreCurriculum = (record: TrashRecord) => {
    try {
      const slot = record.originalData as TimetableSlot;
      setTimetable((prev) => [slot, ...prev.filter((s) => s.id !== slot.id)]);
      showToast('রিস্টোর সম্পন্ন', `"${record.title}" স্লটটি রুটিনে সক্রিয় করা হয়েছে।`, 'success');
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // সময় স্লট এডিট হ্যান্ডলার (ক্যাপচার ২৪_২)
  const handleSaveTimeSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTimeSlot) return;
    const trimmed = editingTimeSlot.value.trim();
    if (!trimmed) {
      showToast('তথ্য পূরণ করুন', 'সময় স্লট ফাঁকা রাখা যাবে না।', 'error');
      return;
    }
    const oldSlot = timeSlots[editingTimeSlot.index];
    const updated = [...timeSlots];
    updated[editingTimeSlot.index] = trimmed;
    setTimeSlots(updated);

    // অটো-মাইগ্রেশন: আগের স্লটের ক্লাসগুলো নতুন সময়ে আপডেট
    if (oldSlot !== trimmed) {
      setTimetable((prev) =>
        prev.map((s) => (s.timeSlot === oldSlot ? { ...s, timeSlot: trimmed } : s))
      );
    }
    showToast('সময় স্লট আপডেট', `সময় স্লট সফলভাবে "${trimmed}" এ পরিবর্তিত হয়েছে।`, 'success');
    setEditingTimeSlot(null);
  };

  // নতুন সময় কলাম যোগ হ্যান্ডলার
  const handleAddNewTimeSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTimeSlotInput.trim();
    if (!trimmed) {
      showToast('তথ্য পূরণ করুন', 'অনুগ্রহ করে নতুন সময় স্লট লিখুন।', 'error');
      return;
    }
    if (timeSlots.includes(trimmed)) {
      showToast('স্লট ইতিমধ্যে বিদ্যমান', 'এই সময় স্লটটি তালিকায় ইতিমধ্যে রয়েছে।', 'warning');
      return;
    }
    setTimeSlots([...timeSlots, trimmed]);
    showToast('নতুন কলাম যোগ হয়েছে', `সময় স্লট "${trimmed}" সফলভাবে যোগ করা হয়েছে।`, 'success');
    setNewTimeSlotInput('');
    setIsAddTimeSlotModalOpen(false);
  };

  // সময় কলাম মুছে ফেলা হ্যান্ডলার
  const confirmDeleteTimeSlot = () => {
    if (!timeSlotToDelete) return;
    if (timeSlots.length <= 1) {
      showToast('সতর্কতা', 'কমপক্ষে একটি সময় স্লট কলাম থাকা আবশ্যক।', 'warning');
      setTimeSlotToDelete(null);
      return;
    }
    const updated = timeSlots.filter((_, idx) => idx !== timeSlotToDelete.index);
    setTimeSlots(updated);
    showToast('সময় কলাম অপসারিত', `"${timeSlotToDelete.value}" কলামটি সফলভাবে মুছে ফেলা হয়েছে।`, 'info');
    setTimeSlotToDelete(null);
  };

  // ডেডিকেটেড রুটিন প্রিন্ট ও পিডিএফ জেনারেটর (ক্যাপচার ২৪_২)
  const generateRoutineDocument = (mode: 'pdf' | 'print') => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }

    const titleText = mode === 'pdf'
      ? `BIMDT_Routine_${(selectedDept || 'All').replace(/\s+/g, '_')}_2026-2027`
      : `ক্লাস রুটিন - ${selectedDept || 'সকল বিভাগ'}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${titleText}</title>
        <style>
          @page {
            size: A4 landscape;
            margin: 8mm;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif, 'SolaimanLipi', Arial;
            padding: 12px;
            color: #0f172a;
            background: #ffffff;
            margin: 0;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #065f46;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .inst-name {
            font-size: 21px;
            font-weight: 800;
            color: #065f46;
            margin: 0;
            letter-spacing: -0.2px;
          }
          .inst-sub {
            font-size: 11px;
            color: #475569;
            margin-top: 3px;
          }
          .meta-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 8px;
            font-size: 11px;
            font-weight: 600;
            background: #f0fdf4;
            border: 1px solid #bbf7d0;
            padding: 5px 12px;
            border-radius: 6px;
          }
          .routine-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 11px;
          }
          .routine-table th, .routine-table td {
            border: 1px solid #334155;
            padding: 6px 8px;
            vertical-align: top;
          }
          .routine-table th {
            background-color: #f1f5f9;
            color: #0f172a;
            font-weight: 700;
            text-align: center;
            font-size: 11px;
          }
          .routine-table th.day-col {
            width: 95px;
            background-color: #e2e8f0;
          }
          .day-title {
            font-weight: 800;
            color: #0f172a;
            font-size: 12px;
          }
          .slot-card {
            background: #f8fafc;
            border-left: 3px solid #059669;
            padding: 4px 6px;
            border-radius: 4px;
            margin-bottom: 2px;
          }
          .course-code {
            font-family: monospace;
            font-weight: 800;
            color: #065f46;
            font-size: 11px;
          }
          .course-name {
            font-weight: 700;
            color: #1e293b;
            font-size: 11px;
            line-height: 1.25;
            margin: 2px 0;
          }
          .details {
            font-size: 9.5px;
            color: #475569;
          }
          .empty-slot {
            color: #cbd5e1;
            text-align: center;
            padding: 14px 0;
            font-style: italic;
            font-size: 10px;
          }
          .footer-signatures {
            margin-top: 32px;
            display: flex;
            justify-content: space-between;
            padding: 0 30px;
            font-size: 11px;
          }
          .sig-box {
            text-align: center;
            border-top: 1px dashed #64748b;
            padding-top: 5px;
            width: 170px;
            font-weight: 600;
            color: #334155;
          }
          .print-notice {
            font-size: 10px;
            color: #94a3b8;
            text-align: center;
            margin-top: 10px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="inst-name">ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT)</div>
          <div class="inst-sub">লক্ষ্মীপুর, ভৈরব, কিশোরগঞ্জ • অনুমোদিত কোড: DGME/SMF 2026 • ওয়েবসাইট: bimdt.edu.bd</div>
          <div class="meta-bar">
            <span>বিভাগ: <strong>${selectedDept}</strong></span>
            <span>শিক্ষাবর্ষ: <strong>২০২৬-২০২৭</strong></span>
            <span>অফিশিয়াল সাপ্তাহিক ক্লাস রুটিন</span>
            <span>তারিখ: ${new Date().toLocaleDateString('bn-BD')}</span>
          </div>
        </div>

        <table class="routine-table">
          <thead>
            <tr>
              <th class="day-col">বার / দিন</th>
              ${timeSlots.map((ts) => `<th>${ts}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${days.map((day) => {
              const daySlots = timetable.filter((s) => s.day === day && isDeptMatch(s.department, selectedDept));
              return `
                <tr>
                  <td class="day-title" style="background: #fafafa; text-align: center;">
                    ${dayTranslations[day] || day}
                  </td>
                  ${timeSlots.map((ts) => {
                    const matched = daySlots.find((s) => s.timeSlot === ts);
                    if (matched) {
                      return `
                        <td>
                          <div class="slot-card">
                            <div class="course-code">${matched.courseCode}</div>
                            <div class="course-name">${matched.courseName}</div>
                            <div class="details">রুম: <strong>${matched.room}</strong> | শিক্ষক: <strong>${matched.instructor}</strong></div>
                          </div>
                        </td>
                      `;
                    } else {
                      return `
                        <td>
                          <div class="empty-slot">-- খালি --</div>
                        </td>
                      `;
                    }
                  }).join('')}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div class="footer-signatures">
          <div class="sig-box">
            একাডেমিক ইনচার্জ
          </div>
          <div class="sig-box">
            বিভাগীয় প্রধান
          </div>
          <div class="sig-box">
            অধ্যক্ষ / পরিচালক
          </div>
        </div>

        <div class="print-notice">
          স্বয়ংক্রিয়ভাবে প্রস্তুতকৃত অফিশিয়াল কারিকুলাম ও ডায়নামিক রুটিন কপি • ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি (BIMDT)
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 450);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              একাডেমিক ও কারিকুলাম
            </span>
            <span className="text-xs text-slate-400">শিক্ষাবর্ষ ২০২৬-২০২৭</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            কোর্স ম্যাট্রিক্স ও ডায়নামিক রুটিন নির্মাতা
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            রিয়েল-টাইম কারিকুলাম ব্যবস্থাপনা, সিলেবাস অগ্রগতি এবং স্বয়ংক্রিয় রুটিন সংঘাত সমাধান।
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('timetable')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'timetable'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            ডায়নামিক ক্লাস রুটিন
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'courses'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            কোর্স সিলেবাস
          </button>
          <button
            onClick={() => setActiveTab('departments')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'departments'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            বিভাগসমূহ ({DEPARTMENTS.length})
          </button>
          <button
            onClick={() => setActiveTab('question_bank')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'question_bank'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            ডিজিটাল প্রশ্ন ব্যাংক
          </button>
          <button
            onClick={() => setActiveTab('iht_automation')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'iht_automation' || activeTab === 'iht_erp'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            আইএইচটি ও মেডিকেল অটোমেশন (১৮ কোর্স)
          </button>
        </div>

        {/* Dedicated Folder button: [📁 ট্র্যাশ ফোল্ডার (রিস্টোর বিন)] (Capture 27_4) */}
        <ModuleTrashButton
          moduleKey="curriculum"
          onClick={() => setIsTrashOpen(true)}
        />
      </div>

      {/* View 1: Timetable Builder */}
      {activeTab === 'timetable' && (
        <div className="space-y-4">
          {/* Controls Bar (ক্যাপচার ২৪_২) */}
          <div className="p-4 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-3">
              {/* ১. ম্যানুয়াল ডিপার্টমেন্ট ইনপুট */}
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span className="flex items-center gap-1.5 whitespace-nowrap">
                  <Building size={14} className="text-emerald-500" />
                  <span>বিভাগ:</span>
                </span>
                <div className="relative">
                  <input
                    type="text"
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    list="routine-department-presets"
                    placeholder="বিভাগ নাম লিখুন বা নির্বাচন করুন..."
                    className="w-56 sm:w-64 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                  />
                  <datalist id="routine-department-presets">
                    <option value="কম্পিউটার সায়েন্স (CSE)" />
                    <option value="ডিপ্লোমা ইন ল্যাবরেটরি (DMLT)" />
                    <option value="ডিপ্লোমা ইন ডেন্টাল হাইজিন (DDH)" />
                    <option value="ডিপ্লোমা ইন ফার্মেসী (D.Pharm)" />
                    <option value="মেডিকেল এসিস্ট্যান্ট ট্রেনিং (MATS)" />
                    <option value="ডিপ্লোমা ইন ফিজিওথেরাপি (DPT)" />
                    <option value="ডিপ্লোমা ইন রেডিওলজি ও ইমেজিং (DRT)" />
                    <option value="বি.এস.সি ইন মেডিকেল ল্যাব টেকনোলজি" />
                    <option value="বিজনেস স্কুল (MBA)" />
                    <option value="ইলেকট্রনিক্স (ECE)" />
                    <option value="মেকানিক্যাল (MECH)" />
                  </datalist>
                </div>
              </div>

              {/* দিন ফিল্টার চিপস */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg overflow-x-auto max-w-full">
                {dayFilters.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDay(d)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition whitespace-nowrap cursor-pointer ${
                      selectedDay === d
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {dayTranslations[d] || d}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* ২. নতুন সময় কলাম যোগ করার বাটন */}
              <button
                type="button"
                onClick={() => {
                  setNewTimeSlotInput('');
                  setIsAddTimeSlotModalOpen(true);
                }}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                title="নতুন সময় স্লট কলাম যোগ করুন"
              >
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                <span>+ সময় কলাম</span>
              </button>

              {/* নতুন স্লট বরাদ্দ বাটন */}
              <button
                type="button"
                onClick={() => {
                  setNewSlot({
                    day: selectedDay !== 'All' ? (selectedDay as any) : 'Sat',
                    timeSlot: timeSlots[0] || '09:00 - 10:00',
                    department: selectedDept,
                    courseCode: '',
                    courseName: '',
                    room: '',
                    instructor: '',
                    section: 'Sec-A',
                    color: 'border-emerald-500 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-700',
                  });
                  setIsAddModalOpen(true);
                }}
                className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন স্লট বরাদ্দ করুন</span>
              </button>
            </div>
          </div>

          {/* Timetable Grid (ডায়নামিক কলামসহ) */}
          <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs overflow-x-auto">
            <div className="min-w-[760px] space-y-4">
              {/* হেডার রো: সময় স্লট ক্লিক করে এডিটেবল */}
              <div
                className="grid gap-3 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-400 items-center"
                style={{ gridTemplateColumns: `140px repeat(${timeSlots.length}, minmax(130px, 1fr))` }}
              >
                <div className="pl-2">দিন / সময়</div>
                {timeSlots.map((ts, idx) => (
                  <div
                    key={ts}
                    onClick={() => setEditingTimeSlot({ index: idx, value: ts })}
                    className="group relative p-2 rounded-lg text-center cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-transparent hover:border-emerald-300 dark:hover:border-emerald-700 transition"
                    title="সময় স্লট এডিট করতে ক্লিক করুন"
                  >
                    <div className="flex items-center justify-center gap-1 font-mono font-bold text-slate-800 dark:text-slate-200">
                      <span>{ts}</span>
                      <Pencil size={11} className="opacity-0 group-hover:opacity-100 text-emerald-600 transition" />
                    </div>
                    <div className="text-[9px] font-sans font-normal text-slate-400 group-hover:text-emerald-600 lowercase tracking-normal">
                      ক্লিক করে এডিট
                    </div>
                  </div>
                ))}
              </div>

              {(selectedDay === 'All' ? days : days.filter((d) => d === selectedDay)).map((day) => {
                const daySlots = timetable.filter((s) => s.day === day && isDeptMatch(s.department, selectedDept));
                return (
                  <div
                    key={day}
                    className="grid gap-3 items-center py-2.5 border-b border-slate-50 dark:border-slate-800/60"
                    style={{ gridTemplateColumns: `140px repeat(${timeSlots.length}, minmax(130px, 1fr))` }}
                  >
                    <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 pl-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      <span>{dayTranslations[day] || day}</span>
                    </div>

                    {timeSlots.map((ts) => {
                      const matched = daySlots.find((s) => s.timeSlot === ts);
                      return (
                        <div key={ts} className="min-h-[105px]">
                          {matched ? (
                            <div className={`p-2.5 rounded-lg border h-full flex flex-col justify-between ${matched.color} transition hover:shadow-md group relative`}>
                              <div>
                                <div className="flex items-center justify-between gap-1 mb-1">
                                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10">{matched.courseCode}</span>
                                  <div className="flex items-center gap-1">
                                    {/* এডিট বাটন (Pencil) */}
                                    <button
                                      type="button"
                                      onClick={() => setSlotToEdit({ ...matched })}
                                      className="p-1 rounded bg-white/90 dark:bg-slate-900/90 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/80 transition shadow-xs cursor-pointer"
                                      title="স্লট এডিট করুন"
                                    >
                                      <Pencil size={11} />
                                    </button>
                                    {/* ডিলিট বাটন (Trash) */}
                                    <button
                                      type="button"
                                      onClick={() => setSlotToDelete(matched)}
                                      className="p-1 rounded bg-white/90 dark:bg-slate-900/90 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/80 transition shadow-xs cursor-pointer"
                                      title="স্লট মুছে ফেলুন"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </div>
                                </div>
                                <div className="font-bold text-xs truncate leading-snug text-slate-900 dark:text-white" title={matched.courseName}>
                                  {matched.courseName}
                                </div>
                              </div>
                              <div className="text-[10px] opacity-85 pt-1.5 flex justify-between border-t border-black/5 dark:border-white/10 mt-1">
                                <span className="font-semibold">{matched.room}</span>
                                <span className="truncate max-w-[85px]" title={matched.instructor}>{matched.instructor}</span>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setNewSlot((prev) => ({
                                  ...prev,
                                  day,
                                  timeSlot: ts,
                                  department: selectedDept,
                                  courseCode: '',
                                  courseName: '',
                                  room: '',
                                  instructor: '',
                                  section: 'Sec-A',
                                  color: 'border-emerald-500 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-700',
                                }));
                                setIsAddModalOpen(true);
                              }}
                              className="w-full h-full min-h-[105px] rounded-lg border border-dashed border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/20 flex flex-col items-center justify-center text-slate-400 hover:text-emerald-600 transition group p-2 cursor-pointer"
                            >
                              <Plus className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:scale-110 transition text-emerald-500" />
                              <span className="text-[10px] font-semibold mt-1">+ খালি স্লট</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ৩. ডেডিকেটেড বটম অ্যাকশন বার: [পিডিএফ মোডে সেভ করুন] ও [রুটিন প্রিন্ট করুন] (ক্যাপচার ২৪_২) */}
          <div className="p-4 sm:p-5 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {selectedDept} - সাপ্তাহিক ক্লাস রুটিন
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  ল্যান্ডস্কেপ A4 পেপারে হাই-কনট্রাস্ট প্রিন্ট বা সরকারি ফরম্যাটে পিডিএফ সংরক্ষণের জন্য প্রস্তুত।
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {/* [পিডিএফ মোডে সেভ করুন] */}
              <button
                type="button"
                onClick={() => generateRoutineDocument('pdf')}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
                title="ল্যান্ডস্কেপ A4 মোডে পিডিএফ হিসেবে সেভ করুন"
              >
                <FileDown size={16} />
                <span>পিডিএফ মোডে সেভ করুন</span>
              </button>

              {/* [রুটিন প্রিন্ট করুন] */}
              <button
                type="button"
                onClick={() => generateRoutineDocument('print')}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 active:scale-95 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
                title="হাই-কনট্রাস্ট ল্যান্ডস্কেপ ক্লাস রুটিন প্রিন্ট করুন"
              >
                <Printer size={16} />
                <span>রুটিন প্রিন্ট করুন</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View 2: Courses & Syllabus Tracker */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {COURSES.map((crs) => (
            <div
              key={crs.id}
              className="p-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-500/20">
                  {crs.code}
                </span>
                <span className="text-xs text-slate-400 font-semibold">{crs.credits} ক্রেডিট • সেমিস্টার {crs.semester}</span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{crs.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">শিক্ষক: {crs.instructorName}</p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>সিলেবাস সম্পন্ন</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{crs.syllabusProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${crs.syllabusProgress}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => showToast('পাঠ পরিকল্পনা', `${crs.code}-এর মডিউল ও লেকচার নোট দেখা হচ্ছে।`, 'info')}
                className="w-full py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition flex items-center justify-center gap-1"
              >
                <span>পাঠ পরিকল্পনা ও ম্যাট্রিক্স দেখুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* View 3: Departments */}
      {activeTab === 'departments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {DEPARTMENTS.map((dept) => (
            <div
              key={dept.id}
              className="p-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
            >
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold border border-emerald-500/20">
                {dept.code}
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{dept.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">বিভাগীয় প্রধান: {dept.headOfDepartment}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <div className="font-bold text-sm text-slate-900 dark:text-white">{dept.totalStudents}</div>
                  <div className="text-[10px] text-slate-400">শিক্ষার্থী</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <div className="font-bold text-sm text-slate-900 dark:text-white">{dept.totalFaculty}</div>
                  <div className="text-[10px] text-slate-400">অনুষদ সদস্য</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <div className="font-bold text-sm text-slate-900 dark:text-white">{dept.totalCourses}</div>
                  <div className="text-[10px] text-slate-400">কোর্স</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View 4: Digital Question Bank */}
      {activeTab === 'question_bank' && <DigitalQuestionBank />}

      {/* View 5: IHT Medical Automation (18 Courses) */}
      {(activeTab === 'iht_automation' || activeTab === 'iht_erp' || (activeTab as any) === 'আইএইচটি ও মেডিকেল অটোমেশন') && (
        <SafeErrorBoundary moduleName="আইএইচটি ও মেডিকেল অটোমেশন (১৮ কোর্স)">
          <IHTMedicalAutomation18Module />
        </SafeErrorBoundary>
      )}

      {/* Modal: Dynamic Slot Allocation with Conflict Prevention */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#0F172A] rounded-xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">রুটিন স্লট বরাদ্দ করুন</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSlot} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">দিন</label>
                  <select
                    value={newSlot.day}
                    onChange={(e) => setNewSlot({ ...newSlot, day: e.target.value as any })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  >
                    {days.map((d) => (
                      <option key={d} value={d}>
                        {dayTranslations[d] || d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">সময় স্লট</label>
                  <select
                    value={newSlot.timeSlot}
                    onChange={(e) => setNewSlot({ ...newSlot, timeSlot: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  >
                    {timeSlots.map((ts) => (
                      <option key={ts} value={ts}>
                        {ts}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">কোর্স কোড ও নাম</label>
                <input
                  type="text"
                  required
                  value={newSlot.courseName}
                  onChange={(e) => setNewSlot({ ...newSlot, courseName: e.target.value })}
                  placeholder="উদাঃ CS-401 ডিস্ট্রিবিউটেড সিস্টেমস"
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">নির্ধারিত শিক্ষক</label>
                  <input
                    type="text"
                    required
                    value={newSlot.instructor}
                    onChange={(e) => setNewSlot({ ...newSlot, instructor: e.target.value })}
                    placeholder="উদাঃ প্রফেসর ড. তানভীর আহমেদ"
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">রুম / হল নং</label>
                  <input
                    type="text"
                    required
                    value={newSlot.room}
                    onChange={(e) => setNewSlot({ ...newSlot, room: e.target.value })}
                    placeholder="উদাঃ হল ৩০২"
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 border border-emerald-500/20">
                <Sparkles className="w-4 h-4 flex-shrink-0 text-emerald-500" />
                <span>স্বয়ংক্রিয় দ্বন্দ্ব পরীক্ষক একই সময়ে শিক্ষক বা রুমের ওভারল্যাপিং প্রতিরোধ করে।</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => handleCreateSlot(e as any)}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm shadow-emerald-500/20 cursor-pointer"
                >
                  স্লট নিশ্চিত করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Routine Slot (Capture 24) */}
      {slotToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg text-blue-600 dark:text-blue-400">
                  <Pencil size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">রুটিন স্লট এডিট করুন</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">বিষয় কোড, নাম, রুম ও শিক্ষক আপডেট করুন</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSlotToEdit(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateSlot} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">দিন</label>
                  <select
                    value={slotToEdit.day}
                    onChange={(e) => setSlotToEdit({ ...slotToEdit, day: e.target.value as any })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  >
                    {days.map((d) => (
                      <option key={d} value={d}>
                        {dayTranslations[d] || d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">সময় স্লট</label>
                  <select
                    value={slotToEdit.timeSlot}
                    onChange={(e) => setSlotToEdit({ ...slotToEdit, timeSlot: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  >
                    {timeSlots.map((ts) => (
                      <option key={ts} value={ts}>
                        {ts}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">বিষয় কোড</label>
                  <input
                    type="text"
                    required
                    value={slotToEdit.courseCode}
                    onChange={(e) => setSlotToEdit({ ...slotToEdit, courseCode: e.target.value })}
                    placeholder="উদাঃ CS-401"
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none font-mono"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">বিষয়ের নাম</label>
                  <input
                    type="text"
                    required
                    value={slotToEdit.courseName}
                    onChange={(e) => setSlotToEdit({ ...slotToEdit, courseName: e.target.value })}
                    placeholder="উদাঃ ডিস্ট্রিবিউটেড সিস্টেমস"
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">রুম / ল্যাব নং</label>
                  <input
                    type="text"
                    required
                    value={slotToEdit.room}
                    onChange={(e) => setSlotToEdit({ ...slotToEdit, room: e.target.value })}
                    placeholder="উদাঃ Hall 302"
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">নির্ধারিত শিক্ষক</label>
                  <input
                    type="text"
                    required
                    value={slotToEdit.instructor}
                    onChange={(e) => setSlotToEdit({ ...slotToEdit, instructor: e.target.value })}
                    placeholder="উদাঃ প্রফেসর ড. তানভীর আহমেদ"
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSlotToEdit(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => handleUpdateSlot(e as any)}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm shadow-blue-600/20 cursor-pointer"
                >
                  পরিবর্তন সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Routine Slot Confirmation (Capture 24) */}
      {slotToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 rounded-xl text-rose-600 dark:text-rose-400">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">রুটিন স্লট মুছে ফেলা নিশ্চিত করুন</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">আপনি কি নিশ্চিতভাবে এই রুটিন স্লটটি মুছে ফেলতে চান?</p>
              </div>
            </div>

            {/* স্লট তথ্য কার্ড */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">দিন ও সময়:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {dayTranslations[slotToDelete.day] || slotToDelete.day} ({slotToDelete.timeSlot})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">বিষয়:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {slotToDelete.courseCode} - {slotToDelete.courseName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">রুম ও শিক্ষক:</span>
                <span className="text-slate-700 dark:text-slate-300">
                  {slotToDelete.room} • {slotToDelete.instructor}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2 border border-amber-500/20">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-500" />
              <span>মুছে ফেলা হলে এই সেলটি পুনরায় <strong>"+ খালি স্লট"</strong>-এ রূপান্তরিত হবে।</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSlotToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDeleteSlot}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-sm shadow-rose-600/20 cursor-pointer"
              >
                হ্যাঁ, মুছে ফেলুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Edit Time Slot (Capture 24_2) */}
      {editingTimeSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl text-emerald-600 dark:text-emerald-400">
                  <Clock size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">সময় স্লট সম্পাদনা</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">ঘণ্টা বা সময় পরিবর্তন করুন</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingTimeSlot(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTimeSlot} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  সময় স্লট (Time Slot String)
                </label>
                <input
                  type="text"
                  required
                  value={editingTimeSlot.value}
                  onChange={(e) => setEditingTimeSlot({ ...editingTimeSlot, value: e.target.value })}
                  placeholder="উদাঃ 08:30 - 09:30"
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono font-bold outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  পরিবর্তন করলে এই স্লটের অন্তর্ভুক্ত পূর্বের ক্লাসগুলো স্বয়ংক্রিয়ভাবে নতুন সময়ে স্থানান্তরিত হবে।
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                {timeSlots.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setTimeSlotToDelete(editingTimeSlot);
                      setEditingTimeSlot(null);
                    }}
                    className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg flex items-center gap-1 transition cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>কলাম মুছুন</span>
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTimeSlot(null)}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleSaveTimeSlot(e as any)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm shadow-emerald-600/20 cursor-pointer"
                  >
                    সংরক্ষণ করুন
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add New Time Slot Column (Capture 24_2) */}
      {isAddTimeSlotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl text-emerald-600 dark:text-emerald-400">
                  <PlusCircle size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">নতুন সময় স্লট কলাম</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">রুটিন ম্যাট্রিক্সে নতুন সময় যোগ করুন</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddTimeSlotModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddNewTimeSlot} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  নতুন সময় স্লট
                </label>
                <input
                  type="text"
                  required
                  value={newTimeSlotInput}
                  onChange={(e) => setNewTimeSlotInput(e.target.value)}
                  placeholder="উদাঃ 03:45 - 04:45 বা 04:00 - 05:00"
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono font-bold outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddTimeSlotModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={(e) => handleAddNewTimeSlot(e as any)}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm shadow-emerald-600/20 cursor-pointer"
                >
                  কলাম যোগ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Time Slot Column Confirmation (Capture 24_2) */}
      {timeSlotToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#0F172A] rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 rounded-xl text-rose-600 dark:text-rose-400">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">সময় কলাম অপসারণ নিশ্চিতকরণ</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">আপনি কি নিশ্চিতভাবে এই সময় স্লট কলামটি মুছে ফেলতে চান?</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="text-slate-500 dark:text-slate-400 block">অপসারিত সময় কলাম:</span>
              <strong className="text-sm font-mono text-rose-600 dark:text-rose-400 mt-1 block">
                {timeSlotToDelete.value}
              </strong>
            </div>

            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2 border border-rose-200 dark:border-rose-800/50">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-500" />
              <span>সতর্কতা: এই সময় স্লটের অন্তর্ভুক্ত সকল ক্লাসের শিডিউল স্বয়ংক্রিয়ভাবে বাদ পড়বে।</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setTimeSlotToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                বাতিল করুন
              </button>
              <button
                type="button"
                onClick={confirmDeleteTimeSlot}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-sm shadow-rose-600/20 cursor-pointer"
              >
                হ্যাঁ, কলাম মুছুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ইউনিভার্সাল ট্র্যাশ ফোল্ডার (রিস্টোর বিন) মোডাল (Capture 27_4) */}
      <ModuleRecycleBinModal
        isOpen={isTrashOpen}
        onClose={() => setIsTrashOpen(false)}
        moduleKey="curriculum"
        moduleTitle="কারিকুলাম ও সিলেবাস"
        onRestore={handleRestoreCurriculum}
      />
    </div>
  );
};
