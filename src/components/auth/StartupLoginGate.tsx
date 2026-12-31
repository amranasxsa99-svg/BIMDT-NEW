import React, { useState, useEffect } from "react";
import { ShieldCheck, User, Lock, Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";
import {
  getAdminUsername,
  getAdminPassword,
  ADMIN_SESSION_KEY,
} from "../../utils/adminCredentials";
import { getDynamicInstituteSettings } from "../../utils/instituteSettings";

export const APP_SESSION_UNLOCKED_KEY = "bimdt_app_session_unlocked";
export const APP_LOCK_EVENT = "bimdt_app_lock";

interface StartupLoginGateProps {
  children: React.ReactNode;
}

const DEFAULT_INSTITUTE_NAME_BN = "ভৈরব ইনস্টিটিউট অব মেডিকেল এন্ড ডেন্টাল টেকনোলজি";
const DEFAULT_INSTITUTE_NAME_EN = "BHAIRAB INSTITUTE OF MEDICAL & DENTAL TECHNOLOGY";

function readSessionUnlocked(): boolean {
  try {
    return typeof window !== "undefined" &&
      window.sessionStorage.getItem(APP_SESSION_UNLOCKED_KEY) === "true";
  } catch {
    return false;
  }
}

export const StartupLoginGate: React.FC<StartupLoginGateProps> = ({ children }) => {
  const [isAppUnlocked, setIsAppUnlocked] = useState<boolean>(() => readSessionUnlocked());
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showUser, setShowUser] = useState<boolean>(false);
  const [showPass, setShowPass] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [instituteInfo, setInstituteInfo] = useState(() => {
    try {
      const settings = getDynamicInstituteSettings();
      return {
        nameBn: settings.instituteNameBn || DEFAULT_INSTITUTE_NAME_BN,
        nameEn: settings.instituteNameEn || DEFAULT_INSTITUTE_NAME_EN,
        logoUrl: settings.logoUrl || "",
      };
    } catch {
      return {
        nameBn: DEFAULT_INSTITUTE_NAME_BN,
        nameEn: DEFAULT_INSTITUTE_NAME_EN,
        logoUrl: "",
      };
    }
  });

  useEffect(() => {
    const syncInstituteInfo = () => {
      try {
        const settings = getDynamicInstituteSettings();
        setInstituteInfo({
          nameBn: settings.instituteNameBn || DEFAULT_INSTITUTE_NAME_BN,
          nameEn: settings.instituteNameEn || DEFAULT_INSTITUTE_NAME_EN,
          logoUrl: settings.logoUrl || "",
        });
      } catch {
        // Keep safe defaults
      }
    };

    const handleAppLock = () => {
      try {
        window.sessionStorage.removeItem(APP_SESSION_UNLOCKED_KEY);
        window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      } catch {
        // Ignore storage errors
      }
      setIsAppUnlocked(false);
      setUsername("");
      setPassword("");
      setShowUser(false);
      setShowPass(false);
      setErrorMessage("");
      syncInstituteInfo();
    };

    window.addEventListener(APP_LOCK_EVENT, handleAppLock);
    window.addEventListener("storage", syncInstituteInfo);
    return () => {
      window.removeEventListener(APP_LOCK_EVENT, handleAppLock);
      window.removeEventListener("storage", syncInstituteInfo);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const enteredUsername = username.trim();
    const enteredPassword = password.trim();

    if (!enteredUsername || !enteredPassword) {
      setErrorMessage("অনুগ্রহ করে ইউজারনেম এবং পাসওয়ার্ড উভয়ই প্রদান করুন।");
      return;
    }

    setIsSubmitting(true);

    const expectedUsername = getAdminUsername();
    const expectedPassword = getAdminPassword();

    const isUsernameValid =
      enteredUsername.toLowerCase() === expectedUsername.toLowerCase();
    const isPasswordValid = enteredPassword === expectedPassword;

    if (!isUsernameValid || !isPasswordValid) {
      setIsSubmitting(false);
      setErrorMessage(
        "ভুল ইউজারনেম অথবা পাসওয়ার্ড! সঠিক ইউজারনেম ও পাসওয়ার্ড দিয়ে পুনরায় চেষ্টা করুন।"
      );
      return;
    }

    try {
      window.sessionStorage.setItem(APP_SESSION_UNLOCKED_KEY, "true");
    } catch {
      // Ignore storage errors and still unlock current runtime
    }

    setUsername("");
    setPassword("");
    setShowUser(false);
    setShowPass(false);
    setErrorMessage("");
    setIsSubmitting(false);
    setIsAppUnlocked(true);
  };

  if (isAppUnlocked) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen w-full bg-slate-950 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Subtle architectural background grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[640px] h-[320px] rounded-full bg-emerald-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 w-[480px] h-[280px] rounded-full bg-sky-600/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-7 space-y-3">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-slate-900 border border-emerald-500/30 shadow-xl shadow-emerald-950/40 overflow-hidden mx-auto">
            {instituteInfo.logoUrl ? (
              <img
                src={instituteInfo.logoUrl}
                alt="BIMDT Logo"
                className="w-full h-full object-contain p-1.5 bg-white"
              />
            ) : (
              <ShieldCheck className="w-10 h-10 text-emerald-400" strokeWidth={1.75} />
            )}
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug tracking-tight">
              {instituteInfo.nameBn}
            </h1>
            <p className="text-[11px] sm:text-xs font-medium text-emerald-400/90 uppercase tracking-[0.14em]">
              {instituteInfo.nameEn}
            </p>
            <div className="pt-1 flex items-center justify-center gap-2 text-xs text-slate-400">
              <span className="h-px w-8 bg-slate-800" />
              <span className="font-semibold text-slate-300 tracking-wide">
                BIMDT ERP
              </span>
              <span className="h-px w-8 bg-slate-800" />
            </div>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl shadow-black/50 p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3 pb-4 border-b border-slate-800/80">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">
                সিকিউরিটি লগইন
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                সফটওয়্যারে প্রবেশ করতে আপনার ইউজারনেম ও পাসওয়ার্ড দিন
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Username Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="bimdt-startup-username"
                className="block text-xs font-semibold text-slate-300"
              >
                ইউজারনেম (Username)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="bimdt-startup-username"
                  type={showUser ? "text" : "password"}
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  placeholder="আপনার ইউজারনেম লিখুন"
                  autoComplete="username"
                  autoFocus
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowUser((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-emerald-400 transition cursor-pointer rounded-md"
                  aria-label={showUser ? "ইউজারনেম লুকান" : "ইউজারনেম দেখুন"}
                  title={showUser ? "ইউজারনেম লুকান" : "ইউজারনেম দেখুন"}
                >
                  {showUser ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="bimdt-startup-password"
                className="block text-xs font-semibold text-slate-300"
              >
                পাসওয়ার্ড (Password)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="bimdt-startup-password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  placeholder="আপনার পাসওয়ার্ড লিখুন"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-emerald-400 transition cursor-pointer rounded-md"
                  aria-label={showPass ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  title={showPass ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Inline Error Message */}
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-emerald-950/60 transition cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>লগইন করুন</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-2.5 text-center">
            <div className="px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] font-medium text-slate-300 tracking-wide">
              ডিফল্ট ইউজারনেম: ***** | ডিফল্ট পাসওয়ার্ড: ********
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              শুধুমাত্র অনুমোদিত প্রশাসকের জন্য সংরক্ষিত। অ্যাডমিন কনসোল থেকে ইউজারনেম ও পাসওয়ার্ড পরিবর্তন করলে তা এখানে স্বয়ংক্রিয়ভাবে কার্যকর হবে।
            </p>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-500 mt-5">
          © {new Date().getFullYear()} {instituteInfo.nameBn} — BIMDT ERP
        </p>
      </div>
    </div>
  );
};

export default StartupLoginGate;
