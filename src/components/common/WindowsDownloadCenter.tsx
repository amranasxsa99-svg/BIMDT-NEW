import React, { useState, useEffect, useCallback } from 'react';
import {
  Download,
  Monitor,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  HardDrive,
  Usb,
  Cpu,
  Clock,
  FileWarning,
  Info,
  Terminal,
} from 'lucide-react';

interface ReleaseArtifact {
  id: string;
  arch: 'x64' | 'ia32';
  archLabel: string;
  edition: 'installer' | 'portable';
  title: string;
  fileName: string;
  downloadUrl: string | null;
  sizeBytes: number | null;
  sha256: string | null;
  version: string;
  releaseDate: string | null;
  verifiedArch: string | null;
  status?: 'success' | 'pending' | 'failed';
  reason?: string | null;
  available: boolean;
}

interface ReleaseManifest {
  version: string;
  releaseDate: string | null;
  generatedAt: string | null;
  hostingBaseUrl: string;
  buildStatus?: 'completed' | 'partial' | 'pending';
  verifiedCount?: number;
  totalCount?: number;
  note?: string;
  artifacts: ReleaseArtifact[];
}

interface ArtifactState {
  verified: boolean;
  checking: boolean;
  downloading: boolean;
  progress: number;
  completed: boolean;
  error: string | null;
  reason: string | null;
}

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return 'অপ্রাপ্য';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

async function detectWindowsArch(): Promise<'x64' | 'ia32' | 'other'> {
  if (typeof navigator === 'undefined') return 'other';
  const ua = (navigator.userAgent || '').toLowerCase();
  const platform = (navigator.platform || '').toLowerCase();
  const isWindows = ua.includes('windows') || platform.includes('win');
  if (!isWindows) return 'other';

  const uaData = (navigator as any).userAgentData;
  if (uaData?.getHighEntropyValues) {
    try {
      const info = await uaData.getHighEntropyValues(['architecture', 'bitness']);
      if (info?.bitness === '64' || info?.architecture === 'x86_64') return 'x64';
      if (info?.bitness === '32') return 'ia32';
    } catch {
      // Fallback to UA string
    }
  }

  if (ua.includes('win64') || ua.includes('wow64') || ua.includes('x64') || ua.includes('amd64')) {
    return 'x64';
  }
  return 'ia32';
}

export const WindowsDownloadCenter: React.FC = () => {
  const [detectedArch, setDetectedArch] = useState<'x64' | 'ia32' | 'other'>('other');
  const [manifest, setManifest] = useState<ReleaseManifest | null>(null);
  const [manifestError, setManifestError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [artifactStates, setArtifactStates] = useState<Record<string, ArtifactState>>({});

  const verifyManifest = useCallback(async () => {
    setIsChecking(true);
    setManifestError(null);

    try {
      const res = await fetch('./downloads/release-manifest.json', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('রিলিজ ম্যানিফেস্ট ফাইল পাওয়া যায়নি।');
      }
      const data: ReleaseManifest = await res.json();
      setManifest(data);

      const nextStates: Record<string, ArtifactState> = {};
      await Promise.all(
        (data.artifacts || []).map(async (art) => {
          let verified = false;
          let reason: string | null = art.reason || null;

          if (art.available && art.downloadUrl && art.sizeBytes && art.sizeBytes > 0 && art.sha256) {
            try {
              const head = await fetch(art.downloadUrl, { method: 'HEAD', cache: 'no-store' });
              const contentType = (head.headers.get('content-type') || '').toLowerCase();
              const contentLengthHeader = head.headers.get('content-length');
              const contentLength = contentLengthHeader ? Number(contentLengthHeader) : art.sizeBytes;
              if (head.ok && !contentType.includes('text/html') && contentLength > 0) {
                verified = true;
                reason = null;
              } else {
                reason = 'ফাইলটি সার্ভারে পাওয়া যায়নি অথবা খালি (0-byte)।';
              }
            } catch {
              reason = 'ফাইল যাচাইয়ের সময় সংযোগ ত্রুটি হয়েছে।';
            }
          } else if (!reason) {
            reason = 'উইন্ডোজ পিসিতে Build_BIMDT_EXE.bat চালিয়ে ফাইলটি এখনো তৈরি করা হয়নি।';
          }

          nextStates[art.id] = {
            verified,
            checking: false,
            downloading: false,
            progress: 0,
            completed: false,
            error: null,
            reason,
          };
        })
      );
      setArtifactStates(nextStates);
    } catch (err: any) {
      setManifestError(err?.message || 'ডাউনলোড তালিকা যাচাই করা যায়নি।');
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    void detectWindowsArch().then(setDetectedArch);
    void verifyManifest();
  }, [verifyManifest]);

  const handleCopyHash = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOneClickDownload = async (artifact: ReleaseArtifact) => {
    if (!artifact.downloadUrl || !artifactStates[artifact.id]?.verified) return;

    setArtifactStates((prev) => ({
      ...prev,
      [artifact.id]: {
        ...prev[artifact.id],
        downloading: true,
        progress: 0,
        completed: false,
        error: null,
      },
    }));

    try {
      const response = await fetch(artifact.downloadUrl);
      if (!response.ok) {
        throw new Error(`সার্ভার ত্রুটি (${response.status})`);
      }

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) {
        throw new Error('প্রকৃত EXE ফাইলের পরিবর্তে HTML পাওয়া গেছে।');
      }

      const totalHeader = Number(response.headers.get('content-length') || 0) || artifact.sizeBytes || 0;
      const reader = response.body?.getReader();
      let blob: Blob;

      if (reader) {
        const chunks: Uint8Array[] = [];
        let received = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            received += value.length;
            if (totalHeader > 0) {
              const pct = Math.min(99, Math.round((received / totalHeader) * 100));
              setArtifactStates((prev) => ({
                ...prev,
                [artifact.id]: { ...prev[artifact.id], progress: pct },
              }));
            }
          }
        }
        blob = new Blob(chunks as BlobPart[], { type: 'application/octet-stream' });
      } else {
        blob = await response.blob();
      }

      if (!blob || blob.size === 0) {
        throw new Error('ডাউনলোডকৃত ফাইলটি খালি (0-byte)।');
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = artifact.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);

      setArtifactStates((prev) => ({
        ...prev,
        [artifact.id]: {
          ...prev[artifact.id],
          downloading: false,
          progress: 100,
          completed: true,
          error: null,
        },
      }));
    } catch (err: any) {
      setArtifactStates((prev) => ({
        ...prev,
        [artifact.id]: {
          ...prev[artifact.id],
          downloading: false,
          progress: 0,
          completed: false,
          error: err?.message || 'ডাউনলোড ব্যর্থ হয়েছে। পুনরায় চেষ্টা করুন।',
        },
      }));
    }
  };

  const artifacts = manifest?.artifacts || [];
  const x64Artifacts = artifacts.filter((a) => a.arch === 'x64');
  const x86Artifacts = artifacts.filter((a) => a.arch === 'ia32');
  const verifiedCount = (Object.values(artifactStates) as ArtifactState[]).filter((s) => s.verified).length;
  const totalCount = artifacts.length || 4;
  const overallStatus =
    verifiedCount === totalCount && totalCount > 0
      ? 'COMPLETED'
      : verifiedCount > 0
      ? 'PARTIAL'
      : 'PENDING';

  const statusLabelFor = (id: string): { label: string; ok: boolean } => {
    const st = artifactStates[id];
    if (st?.verified) return { label: 'SUCCESS', ok: true };
    return { label: 'PENDING', ok: false };
  };

  const renderArtifactCard = (artifact: ReleaseArtifact, isRecommended: boolean) => {
    const state = artifactStates[artifact.id];
    const isVerified = Boolean(state?.verified && artifact.downloadUrl);
    const isInstaller = artifact.edition === 'installer';

    return (
      <div
        key={artifact.id}
        className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition ${
          isRecommended
            ? 'bg-emerald-950/10 dark:bg-emerald-950/30 border-emerald-500/50 shadow-sm'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-xl border ${
                  isInstaller
                    ? 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400'
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
                }`}
              >
                {isInstaller ? <HardDrive className="w-5 h-5" /> : <Usb className="w-5 h-5" />}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {artifact.title}
                </h4>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  {artifact.fileName}
                </p>
              </div>
            </div>
            {isRecommended && (
              <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                Recommended
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div>
              <span className="text-slate-400 block">আর্কিটেকচার</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {artifact.archLabel}
                {artifact.verifiedArch ? ` (${artifact.verifiedArch})` : ''}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">ভার্সন</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">v{artifact.version}</span>
            </div>
            <div>
              <span className="text-slate-400 block">ফাইল সাইজ</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {formatBytes(artifact.sizeBytes)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">রিলিজ তারিখ</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {artifact.releaseDate || 'অপেক্ষমাণ'}
              </span>
            </div>
          </div>

          {artifact.sha256 && isVerified && (
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-slate-500 uppercase">SHA-256 Hash</div>
                <div className="text-[10px] font-mono text-slate-700 dark:text-slate-300 truncate">
                  {artifact.sha256}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopyHash(artifact.id, artifact.sha256!)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-white dark:hover:bg-slate-800 transition shrink-0 cursor-pointer"
                title="SHA-256 কপি করুন"
              >
                {copiedId === artifact.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}

          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            {isInstaller
              ? 'ডাউনলোড করে ডাবল-ক্লিক করুন, উইজার্ড থেকে ফোল্ডার বেছে ইনস্টল করুন এবং ডেস্কটপ শর্টকাট থেকে ইন্টারনেট ছাড়াই ব্যবহার করুন।'
              : 'ইনস্টল ছাড়াই যেকোনো ফোল্ডার বা USB পেনড্রাইভ থেকে ডাবল-ক্লিক করে সরাসরি চালান। ডাটাবেজ পাশে BIMDT_Data ফোল্ডারে স্বয়ংক্রিয়ভাবে তৈরি হবে।'}
          </p>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          {isVerified ? (
            <>
              <button
                type="button"
                disabled={state?.downloading}
                onClick={() => void handleOneClickDownload(artifact)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition cursor-pointer"
              >
                {state?.downloading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>ডাউনলোড হচ্ছে... {state.progress}%</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{artifact.title}</span>
                  </>
                )}
              </button>

              {state?.downloading && (
                <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-200"
                    style={{ width: `${state.progress}%` }}
                  />
                </div>
              )}

              {state?.completed && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>ডাউনলোড সম্পন্ন হয়েছে! এখন ফাইলটি ডাবল-ক্লিক করে চালান।</span>
                </div>
              )}

              {state?.error && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{state.error}</span>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                disabled
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold cursor-not-allowed"
              >
                <FileWarning className="w-4 h-4" />
                <span>ডাউনলোড অনুপলব্ধ (বিল্ড যাচাই বাকি)</span>
              </button>
              <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed">
                {state?.reason || 'ফাইলটি এখনো তৈরি বা যাচাই করা হয়নি।'}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>১০০% অফলাইন • SQLite লোকাল ডাটাবেজ • v{manifest?.version || '1.0.0'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              BIMDT ERP – Download Windows Software
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Download, Install and Use Your BIMDT ERP Software Completely Offline.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void verifyManifest()}
            disabled={isChecking}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
            <span>ফাইল পুনরায় যাচাই করুন</span>
          </button>
        </div>

        {/* Architecture Detection Banner */}
        <div className="mt-5 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <Cpu className="w-4 h-4 text-emerald-400 shrink-0" />
            {detectedArch === 'x64' && (
              <span className="font-bold text-emerald-300">
                Your recommended version: Windows 64-bit
              </span>
            )}
            {detectedArch === 'ia32' && (
              <span className="font-bold text-emerald-300">
                Your recommended version: Windows 32-bit
              </span>
            )}
            {detectedArch === 'other' && (
              <span className="text-slate-300 font-medium">
                আপনার উইন্ডোজ পিসির আর্কিটেকচার (64-bit অথবা 32-bit) অনুযায়ী নিচ থেকে সঠিক সংস্করণ নির্বাচন করুন।
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>যাচাইকৃত ফাইল: {verifiedCount} / {totalCount}</span>
          </div>
        </div>
      </div>

      {/* Build Status Section */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Build Status ও ফাইল যাচাইকরণ বিবরণী
            </h3>
          </div>
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded border ${
              overallStatus === 'COMPLETED'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                : overallStatus === 'PARTIAL'
                ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
            }`}
          >
            {overallStatus}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            { id: 'win-x64-installer', label: 'x64 Installer' },
            { id: 'win-x64-portable', label: 'x64 Portable' },
            { id: 'win-x86-installer', label: 'x86 Installer' },
            { id: 'win-x86-portable', label: 'x86 Portable' },
          ].map((row) => {
            const st = statusLabelFor(row.id);
            return (
              <div
                key={row.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-300">{row.label}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                    st.ok
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {st.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
          <span>
            ভার্সন: <strong className="font-mono text-slate-800 dark:text-slate-200">v{manifest?.version || '1.0.0'}</strong>
          </span>
          <span>
            বিল্ড তারিখ: <strong className="text-slate-800 dark:text-slate-200">{manifest?.releaseDate || 'Pending'}</strong>
          </span>
          <span>
            ফাইল যাচাই: <strong className="text-slate-800 dark:text-slate-200">{verifiedCount > 0 ? 'SHA-256 & PE Verified' : 'Awaiting Windows Build'}</strong>
          </span>
        </div>

        {overallStatus === 'PENDING' && (
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
            উইন্ডোজ ১০/১১ পিসিতে প্রজেক্ট এক্সট্র্যাক্ট করে <code className="font-mono font-semibold">Build_BIMDT_EXE.bat</code> ডাবল-ক্লিক করলে আসল EXE ফাইলগুলো <code className="font-mono font-semibold">public/downloads/</code>-এ তৈরি, যাচাই (PE Header + SHA-256) এবং ম্যানিফেস্টে আপডেট হবে—তারপর এখানে সংশ্লিষ্ট ডাউনলোড বাটনগুলো স্বয়ংক্রিয়ভাবে সক্রিয় হবে।
          </div>
        )}
      </div>

      {manifestError && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{manifestError}</span>
        </div>
      )}

      {/* Windows 64-bit Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Windows 64-bit (x64)
          </h3>
          {detectedArch === 'x64' && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              আপনার পিসির জন্য উপযুক্ত
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {x64Artifacts.map((art) => renderArtifactCard(art, detectedArch === 'x64'))}
        </div>
      </div>

      {/* Windows 32-bit Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Windows 32-bit (x86 / IA32)
          </h3>
          {detectedArch === 'ia32' && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              আপনার পিসির জন্য উপযুক্ত
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {x86Artifacts.map((art) => renderArtifactCard(art, detectedArch === 'ia32'))}
        </div>
      </div>

      {/* Bengali Quick Instructions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <Info className="w-4 h-4 text-blue-500" />
            <span>ইনস্টলার সংস্করণ ব্যবহারের ধাপসমূহ</span>
          </div>
          <ol className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1 list-decimal list-inside leading-relaxed">
            <li>উপর থেকে আপনার পিসি অনুযায়ী যাচাইকৃত Setup EXE ডাউনলোড করুন।</li>
            <li>ফাইলে ডাবল-ক্লিক করে ইনস্টলেশন উইজার্ডে ফোল্ডার নির্বাচন করুন।</li>
            <li>ইনস্টলেশন শেষে ডেস্কটপ বা স্টার্ট মেনু শর্টকাট থেকে সরাসরি চালু করুন।</li>
            <li>এরপর আর কোনো ইন্টারনেট বা ব্রাউজারের প্রয়োজন হবে না।</li>
          </ol>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <Usb className="w-4 h-4 text-amber-500" />
            <span>পোর্টেবল সংস্করণ ব্যবহারের ধাপসমূহ</span>
          </div>
          <ol className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1 list-decimal list-inside leading-relaxed">
            <li>Portable EXE ফাইলটি USB পেনড্রাইভ বা নির্দিষ্ট ফোল্ডারে রাখুন।</li>
            <li>ইনস্টলেশন ছাড়াই সরাসরি ডাবল-ক্লিক করে সফটওয়্যার চালু করুন।</li>
            <li>সফটওয়্যারের পাশেই <code className="font-mono">BIMDT_Data\</code> ফোল্ডারে SQLite ডাটাবেজ স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে।</li>
            <li>USB খোলার আগে সফটওয়্যারটি অবশ্যই সঠিকভাবে বন্ধ করুন।</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default WindowsDownloadCenter;
