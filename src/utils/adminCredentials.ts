export const ADMIN_USERNAME_KEY_PRIMARY = "BIMDT_ADMIN_USERNAME_V1";
export const ADMIN_PASSWORD_KEY_PRIMARY = "BIMDT_ADMIN_PASSWORD_V1";
export const ADMIN_PASSWORD_KEY_LEGACY = "bimdt_admin_password";
export const ADMIN_PASSWORD_KEY_PLAIN = "adminPassword";
export const ADMIN_CREDENTIALS_KEY = "erp_admin_credentials";
export const ADMIN_SESSION_KEY = "bimdt_admin_logged_in";

export const DEFAULT_ADMIN_USERNAME = "admin";
export const DEFAULT_ADMIN_PASSWORD = "admin123";

export const ADMIN_CREDENTIALS_UPDATED_EVENT = "bimdt_admin_credentials_updated";
export const ADMIN_PASSWORD_UPDATED_EVENT = "bimdt_admin_password_updated";

function isValidStoredValue(val: string | null): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (trimmed.length === 0) return false;
  if (trimmed === "undefined" || trimmed === "null") return false;
  return true;
}

/**
 * কাস্টম পাসওয়ার্ড ইতিমধ্যে সেট করা আছে কি না যাচাই করে।
 */
export function hasCustomAdminPassword(): boolean {
  try {
    return (
      isValidStoredValue(localStorage.getItem(ADMIN_PASSWORD_KEY_PRIMARY)) ||
      isValidStoredValue(localStorage.getItem(ADMIN_PASSWORD_KEY_LEGACY)) ||
      isValidStoredValue(localStorage.getItem(ADMIN_PASSWORD_KEY_PLAIN))
    );
  } catch {
    return false;
  }
}

/**
 * অ্যাডমিন ইউজারনেমের একক উৎস (Single Source of Truth)
 * কাস্টম ইউজারনেম সংরক্ষিত না থাকলে ডিফল্ট "admin" রিটার্ন করে।
 */
export function getAdminUsername(): string {
  try {
    const primary = localStorage.getItem(ADMIN_USERNAME_KEY_PRIMARY);
    if (isValidStoredValue(primary)) {
      return primary.trim();
    }
    const rawCreds = localStorage.getItem(ADMIN_CREDENTIALS_KEY);
    if (rawCreds) {
      const parsed = JSON.parse(rawCreds);
      if (isValidStoredValue(parsed?.username)) {
        return String(parsed.username).trim();
      }
    }
  } catch {
    // localStorage অনুপলব্ধ হলে ডিফল্ট ফলব্যাক
  }
  return DEFAULT_ADMIN_USERNAME;
}

/**
 * অ্যাডমিন পাসওয়ার্ডের একক উৎস (Single Source of Truth)
 * কাস্টম পাসওয়ার্ড সংরক্ষিত না থাকলে বা খালি/ত্রুটিপূর্ণ হলে ডিফল্ট "admin123" রিটার্ন করে।
 */
export function getAdminPassword(): string {
  try {
    const primary = localStorage.getItem(ADMIN_PASSWORD_KEY_PRIMARY);
    if (isValidStoredValue(primary)) {
      return primary.trim();
    }
    const legacy = localStorage.getItem(ADMIN_PASSWORD_KEY_LEGACY);
    if (isValidStoredValue(legacy)) {
      return legacy.trim();
    }
    const plain = localStorage.getItem(ADMIN_PASSWORD_KEY_PLAIN);
    if (isValidStoredValue(plain)) {
      return plain.trim();
    }
  } catch {
    // localStorage অনুপলব্ধ হলে ডিফল্ট ফলব্যাক
  }
  return DEFAULT_ADMIN_PASSWORD;
}

/**
 * নতুন অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড সকল স্টোরেজ কী-তে স্থায়ীভাবে সংরক্ষণ করে এবং গ্লোবাল ইভেন্ট ডেসপ্যাচ করে।
 */
export function saveAdminCredentials(
  newUsername: string,
  newPassword: string
): { username: string; password: string } {
  const cleanUsername = String(newUsername ?? "").trim();
  const cleanPassword = String(newPassword ?? "").trim();

  if (cleanUsername.length < 3) {
    throw new Error("নতুন অ্যাডমিন ইউজারনেম কমপক্ষে ৩ অক্ষরের হতে হবে!");
  }
  if (cleanPassword.length < 4) {
    throw new Error("নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে!");
  }

  try {
    localStorage.setItem(ADMIN_USERNAME_KEY_PRIMARY, cleanUsername);
    localStorage.setItem(ADMIN_PASSWORD_KEY_PRIMARY, cleanPassword);
    localStorage.setItem(ADMIN_PASSWORD_KEY_LEGACY, cleanPassword);
    localStorage.setItem(ADMIN_PASSWORD_KEY_PLAIN, cleanPassword);
    localStorage.setItem(
      ADMIN_CREDENTIALS_KEY,
      JSON.stringify({
        username: cleanUsername,
        password: cleanPassword
      })
    );

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(ADMIN_CREDENTIALS_UPDATED_EVENT));
      window.dispatchEvent(new Event(ADMIN_PASSWORD_UPDATED_EVENT));
    }
  } catch {
    // localStorage এরর হলে নীরব ফলব্যাক
  }

  return { username: cleanUsername, password: cleanPassword };
}

/**
 * শুধুমাত্র পাসওয়ার্ড আপডেটের জন্য ব্যাকওয়ার্ড-কম্প্যাটিবল হেল্পার।
 */
export function setAdminPassword(newPass: string): string {
  return saveAdminCredentials(getAdminUsername(), newPass).password;
}

/**
 * ডিফল্ট ইউজারনেম ও পাসওয়ার্ডে ("admin" / "admin123") রিসেট করে।
 */
export function resetAdminCredentialsToDefault(): { username: string; password: string } {
  return saveAdminCredentials(DEFAULT_ADMIN_USERNAME, DEFAULT_ADMIN_PASSWORD);
}

/**
 * ব্যাকওয়ার্ড-কম্প্যাটিবল অ্যালিয়াস।
 */
export function resetAdminPasswordToDefault(): string {
  return resetAdminCredentialsToDefault().password;
}

/**
 * প্রদত্ত পাসওয়ার্ডটি বর্তমান সংরক্ষিত অ্যাডমিন পাসওয়ার্ডের সাথে মিলে কি না যাচাই করে।
 */
export function verifyAdminPassword(input: string): boolean {
  const entered = String(input ?? "").trim();
  if (!entered) return false;
  return entered === getAdminPassword();
}
