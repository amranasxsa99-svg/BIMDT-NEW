import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

/**
 * Inspects a Windows PE (.exe) binary header to verify its real CPU architecture.
 * Returns 'x64' (0x8664), 'ia32' (0x014c), or null if invalid.
 */
function detectPeArchitecture(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const mzHeader = Buffer.alloc(64);
    fs.readSync(fd, mzHeader, 0, 64, 0);
    if (mzHeader.toString('ascii', 0, 2) !== 'MZ') return null;

    const peOffset = mzHeader.readUInt32LE(0x3c);
    const peHeader = Buffer.alloc(6);
    fs.readSync(fd, peHeader, 0, 6, peOffset);
    if (peHeader.toString('ascii', 0, 4) !== 'PE\0\0') return null;

    const machine = peHeader.readUInt16LE(4);
    if (machine === 0x8664) return 'x64';
    if (machine === 0x014c) return 'ia32';
    return `unknown(0x${machine.toString(16)})`;
  } finally {
    fs.closeSync(fd);
  }
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const version = pkg.version || '1.0.0';
const releaseDate = new Date().toISOString().slice(0, 10);
const hostingBaseUrl = (process.env.BIMDT_DOWNLOAD_BASE_URL || './downloads/').replace(/\/?$/, '/');
const outDir = path.join('public', 'downloads');
fs.mkdirSync(outDir, { recursive: true });

const targets = [
  {
    id: 'win-x64-installer',
    arch: 'x64',
    archLabel: 'Windows 64-bit',
    edition: 'installer',
    title: 'Download Windows 64-bit Installer (.exe)',
    fileName: 'BIMDT_ERP_Setup_x64.exe',
    candidates: [
      path.join('installer', 'BIMDT_ERP_Setup_x64.exe'),
      path.join(outDir, 'BIMDT_ERP_Setup_x64.exe'),
    ],
  },
  {
    id: 'win-x64-portable',
    arch: 'x64',
    archLabel: 'Windows 64-bit',
    edition: 'portable',
    title: 'Download Windows 64-bit Portable (.exe)',
    fileName: 'BIMDT_ERP_Portable_x64.exe',
    candidates: [
      path.join('portable', 'BIMDT_ERP_Portable_x64.exe'),
      path.join(outDir, 'BIMDT_ERP_Portable_x64.exe'),
    ],
  },
  {
    id: 'win-x86-installer',
    arch: 'ia32',
    archLabel: 'Windows 32-bit',
    edition: 'installer',
    title: 'Download Windows 32-bit Installer (.exe)',
    fileName: 'BIMDT_ERP_Setup_x86.exe',
    candidates: [
      path.join('installer', 'BIMDT_ERP_Setup_x86.exe'),
      path.join(outDir, 'BIMDT_ERP_Setup_x86.exe'),
    ],
  },
  {
    id: 'win-x86-portable',
    arch: 'ia32',
    archLabel: 'Windows 32-bit',
    edition: 'portable',
    title: 'Download Windows 32-bit Portable (.exe)',
    fileName: 'BIMDT_ERP_Portable_x86.exe',
    candidates: [
      path.join('portable', 'BIMDT_ERP_Portable_x86.exe'),
      path.join(outDir, 'BIMDT_ERP_Portable_x86.exe'),
    ],
  },
];

const shaLines = [];

const artifacts = targets.map((t) => {
  const sourcePath = t.candidates.find((p) => fs.existsSync(p));
  if (!sourcePath) {
    console.log(`[PENDING] Not built yet: ${t.fileName}`);
    return {
      id: t.id,
      arch: t.arch,
      archLabel: t.archLabel,
      edition: t.edition,
      title: t.title,
      fileName: t.fileName,
      downloadUrl: null,
      sizeBytes: null,
      sha256: null,
      version,
      releaseDate: null,
      verifiedArch: null,
      status: 'pending',
      reason: 'ফাইলটি এখনো বিল্ড বা আপলোড করা হয়নি।',
      available: false,
    };
  }

  const stat = fs.statSync(sourcePath);
  const peArch = detectPeArchitecture(sourcePath);
  // NSIS outer installer stub itself is always an ia32 PE; portable & unpacked match target arch.
  const isNsisStub = t.edition === 'installer' && peArch === 'ia32';
  const archOk = peArch === t.arch || isNsisStub;

  if (!stat.size || !peArch || !archOk) {
    console.error(`[FAIL] Invalid binary or architecture mismatch for ${t.fileName}: detected=${peArch}, expected=${t.arch}, size=${stat.size}`);
    return {
      id: t.id,
      arch: t.arch,
      archLabel: t.archLabel,
      edition: t.edition,
      title: t.title,
      fileName: t.fileName,
      downloadUrl: null,
      sizeBytes: stat.size || null,
      sha256: null,
      version,
      releaseDate: null,
      verifiedArch: peArch,
      status: 'failed',
      reason: `ফাইলটি অবৈধ বা আর্কিটেকচার মিলছে না (পাওয়া গেছে: ${peArch || 'অজানা'})।`,
      available: false,
    };
  }

  const destPath = path.join(outDir, t.fileName);
  if (path.resolve(sourcePath) !== path.resolve(destPath)) {
    fs.copyFileSync(sourcePath, destPath);
  }
  const hash = sha256File(destPath);
  shaLines.push(`${hash}  ${t.fileName}`);
  console.log(`[OK] Verified ${t.fileName} (${Math.round(stat.size / 1024)} KB, PE=${peArch}, SHA256=${hash.slice(0, 12)}...)`);

  return {
    id: t.id,
    arch: t.arch,
    archLabel: t.archLabel,
    edition: t.edition,
    title: t.title,
    fileName: t.fileName,
    downloadUrl: `${hostingBaseUrl}${t.fileName}`,
    sizeBytes: stat.size,
    sha256: hash,
    version,
    releaseDate,
    verifiedArch: peArch,
    status: 'success',
    reason: null,
    available: true,
  };
});

const verifiedCount = artifacts.filter((a) => a.available).length;
const buildStatus =
  verifiedCount === artifacts.length
    ? 'completed'
    : verifiedCount > 0
    ? 'partial'
    : 'pending';

const manifest = {
  version,
  releaseDate: verifiedCount > 0 ? releaseDate : null,
  generatedAt: new Date().toISOString(),
  hostingBaseUrl,
  buildStatus,
  verifiedCount,
  totalCount: artifacts.length,
  artifacts,
};

const manifestPath = path.join(outDir, 'release-manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

const shaPath = path.join(outDir, 'SHA256SUMS.txt');
if (shaLines.length > 0) {
  fs.writeFileSync(shaPath, shaLines.join('\n') + '\n', 'utf8');
  console.log(`Updated ${shaPath}`);
} else if (fs.existsSync(shaPath)) {
  fs.unlinkSync(shaPath);
}

// Mirror manifest & checksums into dist/downloads if dist/ exists (without bundling EXEs recursively)
const distDownloadsDir = path.join('dist', 'downloads');
if (fs.existsSync('dist')) {
  fs.mkdirSync(distDownloadsDir, { recursive: true });
  fs.copyFileSync(manifestPath, path.join(distDownloadsDir, 'release-manifest.json'));
  if (shaLines.length > 0 && fs.existsSync(shaPath)) {
    fs.copyFileSync(shaPath, path.join(distDownloadsDir, 'SHA256SUMS.txt'));
  }
}

console.log(`Updated ${manifestPath} (buildStatus=${buildStatus}, verified=${verifiedCount}/${artifacts.length})`);
