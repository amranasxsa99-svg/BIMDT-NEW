import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  FileCheck,
  Download,
  Printer,
  Search,
  Filter,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EXAM_SCHEDULES, GRADE_ENTRIES } from '../../data/mockData';
import { calculateGPA, getGradeColor } from '../../lib/utils';
import { GradeEntry } from '../../types';
import { ExamAdmitCardModule } from './ExamAdmitCardModule';

export const ExamGradingSystem: React.FC = () => {
  const { students, currentUser, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'hall_tickets' | 'grade_entry' | 'report_cards'>('hall_tickets');
  const [selectedExam, setSelectedExam] = useState(EXAM_SCHEDULES[0]?.id || '');
  const [selectedStudentForReport, setSelectedStudentForReport] = useState(students[0]?.id || '');
  const [selectedStudentForAdmit, setSelectedStudentForAdmit] = useState(students[0]?.id || '');
  const [gradeList, setGradeList] = useState<GradeEntry[]>(GRADE_ENTRIES);

  const handleScoreChange = (
    studentId: string,
    field: 'internalMarks' | 'midTermMarks' | 'finalExamMarks',
    value: number
  ) => {
    setGradeList((prev) =>
      prev.map((g) => {
        if (g.studentId === studentId) {
          const updated = { ...g, [field]: value };
          const total = updated.internalMarks + updated.midTermMarks + updated.finalExamMarks;
          const { grade, gpa } = calculateGPA(total);
          return { ...updated, totalMarks: total, grade: grade as any, gpa };
        }
        return g;
      })
    );
  };

  const handleSaveGrades = () => {
    showToast('নম্বর সংরক্ষিত হয়েছে', 'ফাইনাল টার্মের নম্বর ও ওয়েটেড SGPA সফলভাবে পুনর্গণনা করা হয়েছে।', 'success');
  };

  const currentReportStudent = students.find((s) => s.id === selectedStudentForReport) || students[0];
  const currentReportGrades = gradeList.find((g) => g.studentId === currentReportStudent.id) || gradeList[0];

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0F172A] p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              পরীক্ষা নিয়ন্ত্রক দপ্তর
            </span>
            <span className="text-xs text-slate-400">শিক্ষাবর্ষ ২০২৬-২৭</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            পরীক্ষার সময়সূচী, গ্রেডিং ও ডিজিটাল মার্কশিট
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            বায়োমেট্রিক অ্যাডমিট কার্ড প্রস্তুতকরণ, স্বয়ংক্রিয় SGPA/CGPA গণনা এবং অফিসিয়াল ট্রান্সক্রিপ্ট ব্যবস্থাপনা।
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('hall_tickets')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'hall_tickets'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            প্রবেশপত্র / অ্যাডমিট কার্ড
          </button>
          <button
            onClick={() => setActiveTab('grade_entry')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'grade_entry'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            নম্বর ও জিপিএ এন্ট্রি
          </button>
          <button
            onClick={() => setActiveTab('report_cards')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'report_cards'
                ? 'bg-white dark:bg-[#0F172A] text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            রিপোর্ট কার্ড / ট্রান্সক্রিপ্ট
          </button>
        </div>
      </div>

      {/* Tab 1: Hall Tickets & Exam Schedule */}
      {activeTab === 'hall_tickets' && (
        <div className="space-y-6">
          {/* Schedule List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {EXAM_SCHEDULES.map((exam) => (
              <div
                key={exam.id}
                onClick={() => setSelectedExam(exam.id)}
                className={`p-5 rounded-xl border transition cursor-pointer space-y-3 ${
                  selectedExam === exam.id
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-500 shadow-xs ring-1 ring-emerald-500/30'
                    : 'bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {exam.courseCode}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {exam.durationMinutes} মিনিট
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{exam.courseName}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{exam.date}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span>{exam.hallNo}</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{exam.invigilator}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Full Interactive Exam Admit Card Module with Word & PDF Export & Settings */}
          {(() => {
            const currentAdmitStudent = students.find((s) => s.id === selectedStudentForAdmit || s.enrollmentNo === selectedStudentForAdmit) || students[0];
            return (
              <ExamAdmitCardModule
                selectedStudent={currentAdmitStudent}
                studentList={students}
                onSelectStudent={(id) => setSelectedStudentForAdmit(id)}
              />
            );
          })()}
        </div>
      )}

      {/* Tab 2: Marks Entry & SGPA Matrix */}
      {activeTab === 'grade_entry' && (
        <div className="p-6 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                কোর্স CS-401: ডিস্ট্রিবিউটেড সিস্টেমস — নম্বর প্রদান ম্যাট্রিক্স
              </h3>
              <p className="text-xs text-slate-400">
                মূল্যায়ন বণ্টন: ইনকোর্স (৩০) + মিড-টার্ম (৩০) + ফাইনাল (৪০) = ১০০ নম্বর।
              </p>
            </div>

            <button
              onClick={handleSaveGrades}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-1.5 transition active:scale-95"
            >
              <FileCheck className="w-4 h-4" />
              <span>নম্বর জমা ও লক করুন</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="pb-3">পরীক্ষার্থী</th>
                  <th className="pb-3">ইনকোর্স (সর্বোচ্চ ৩০)</th>
                  <th className="pb-3">মিড-টার্ম (সর্বোচ্চ ৩০)</th>
                  <th className="pb-3">ফাইনাল পরীক্ষা (সর্বোচ্চ ৪০)</th>
                  <th className="pb-3">মোট (১০০)</th>
                  <th className="pb-3">গ্রেড</th>
                  <th className="pb-3 text-right">SGPA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {gradeList.map((entry) => (
                  <tr key={entry.studentId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">{entry.studentName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{entry.enrollmentNo}</div>
                    </td>
                    <td className="py-3.5">
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={entry.internalMarks}
                        onChange={(e) =>
                          handleScoreChange(entry.studentId, 'internalMarks', Number(e.target.value) || 0)
                        }
                        className="w-16 px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono font-bold outline-none focus:border-emerald-500"
                      />
                    </td>
                    <td className="py-3.5">
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={entry.midTermMarks}
                        onChange={(e) =>
                          handleScoreChange(entry.studentId, 'midTermMarks', Number(e.target.value) || 0)
                        }
                        className="w-16 px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono font-bold outline-none focus:border-emerald-500"
                      />
                    </td>
                    <td className="py-3.5">
                      <input
                        type="number"
                        min={0}
                        max={40}
                        value={entry.finalExamMarks}
                        onChange={(e) =>
                          handleScoreChange(entry.studentId, 'finalExamMarks', Number(e.target.value) || 0)
                        }
                        className="w-16 px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono font-bold outline-none focus:border-emerald-500"
                      />
                    </td>
                    <td className="py-3.5 font-mono font-bold text-slate-900 dark:text-white">
                      {entry.totalMarks} / 100
                    </td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${getGradeColor(entry.grade)}`}>
                        {entry.grade}
                      </span>
                    </td>
                    <td className="py-3.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {entry.gpa.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Report Card Generator */}
      {activeTab === 'report_cards' && (
        <div className="space-y-6">
          {/* Student Selector */}
          <div className="flex items-center gap-3 p-4 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">শিক্ষার্থী নির্বাচন করুন:</span>
            <select
              value={selectedStudentForReport}
              onChange={(e) => setSelectedStudentForReport(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName} ({s.enrollmentNo})
                </option>
              ))}
            </select>
          </div>

          {/* Transcript Document */}
          <div className="p-8 bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 max-w-4xl mx-auto">
            <div className="text-center space-y-1 pb-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                এডুস্ফিয়ার ইনস্টিটিউট অব টেকনোলজি
              </h2>
              <p className="text-xs text-slate-500 font-semibold uppercase">
                স্বায়ত্তশাসিত বিশ্ববিদ্যালয় • গ্রেড এ++ স্বীকৃতিপ্রাপ্ত
              </p>
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 pt-1">
                অফিসিয়াল সেমিস্টার গ্রেড রিপোর্ট (একাডেমিক ট্রান্সক্রিপ্ট)
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400">শিক্ষার্থীর নাম: </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {currentReportStudent.firstName} {currentReportStudent.lastName}
                </span>
              </div>
              <div>
                <span className="text-slate-400">এনরোলমেন্ট নং: </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {currentReportStudent.enrollmentNo}
                </span>
              </div>
              <div>
                <span className="text-slate-400">বিভাগ: </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {currentReportStudent.department}
                </span>
              </div>
              <div>
                <span className="text-slate-400">একাডেমিক অবস্থান: </span>
                <span className="font-bold text-emerald-500">চমৎকার ফলাফল (ডিন'স লিস্ট)</span>
              </div>
            </div>

            {/* Courses Matrix */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">কোর্স</th>
                    <th className="p-3">ক্রেডিট</th>
                    <th className="p-3">গ্রেড</th>
                    <th className="p-3 text-right">পয়েন্ট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="p-3 font-semibold">CS-401 Distributed Systems</td>
                    <td className="p-3 font-mono">৪.০</td>
                    <td className="p-3 font-bold text-emerald-500">A+</td>
                    <td className="p-3 text-right font-mono font-bold">১৬.০</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">CS-402 Machine Learning</td>
                    <td className="p-3 font-mono">৪.০</td>
                    <td className="p-3 font-bold text-emerald-500">A+</td>
                    <td className="p-3 text-right font-mono font-bold">১৬.০</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold">CS-403 Compiler Design</td>
                    <td className="p-3 font-mono">৩.০</td>
                    <td className="p-3 font-bold text-emerald-600">A</td>
                    <td className="p-3 text-right font-mono font-bold">১১.১</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SGPA & CGPA Summary */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20">
              <div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">সেমিস্টার জিপিএ (SGPA)</div>
                <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
                  {currentReportStudent.cgpa} / 4.00
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">সর্বমোট জিপিএ (CGPA)</div>
                <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
                  {currentReportStudent.cgpa}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() =>
                  showToast('ট্রান্সক্রিপ্ট প্রস্তুত', 'ডিজিটালভাবে স্বাক্ষরিত অফিসিয়াল ট্রান্সক্রিপ্ট তৈরি হয়েছে।', 'success')
                }
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-sm shadow-emerald-500/20 flex items-center gap-1.5 transition"
              >
                <Download className="w-4 h-4" />
                <span>ডিজিটাল স্বাক্ষরিত ট্রান্সক্রিপ্ট এক্সপোর্ট</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
