export interface PrincipalProfileData {
  userId?: string;
  name: string;
  mobile: string;
  phone?: string;
  designation: string;
  department: string;
  role?: string;
  status?: string;
  avatarUrl?: string;
}

const DEFAULT_PRINCIPAL: PrincipalProfileData = {
  userId: "ADMIN-01",
  name: "ডা. মোস্তাফিজুর রহমান",
  mobile: "01333-365590",
  phone: "01333-365590",
  designation: "অধ্যক্ষ ও প্রধান প্রশাসক",
  department: "মেডিকেল ও ডেন্টাল প্রশাসন",
  role: "মেডিকেল ও ডেন্টাল প্রশাসন",
  status: "ACTIVE",
  avatarUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80"
};

/**
 * Get the current reactive Principal profile stored in localStorage
 */
export function getStoredPrincipalProfile(): PrincipalProfileData {
  if (typeof window === "undefined") return DEFAULT_PRINCIPAL;
  try {
    const raw = localStorage.getItem("bimdt_system_auth_user");
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        userId: parsed.userId || parsed.user_id || DEFAULT_PRINCIPAL.userId,
        name: parsed.name || DEFAULT_PRINCIPAL.name,
        mobile: parsed.mobile || parsed.phone || DEFAULT_PRINCIPAL.mobile,
        phone: parsed.mobile || parsed.phone || DEFAULT_PRINCIPAL.mobile,
        designation: parsed.designation || DEFAULT_PRINCIPAL.designation,
        department: parsed.department || parsed.role || DEFAULT_PRINCIPAL.department,
        role: parsed.role || parsed.designation || DEFAULT_PRINCIPAL.role,
        status: parsed.status || "ACTIVE",
        avatarUrl: parsed.avatarUrl || DEFAULT_PRINCIPAL.avatarUrl
      };
    }
  } catch (err) {
    console.warn("Failed to parse bimdt_system_auth_user:", err);
  }
  return DEFAULT_PRINCIPAL;
}

/**
 * Save updated Principal profile across all persistent ERP keys and broadcast event
 */
export function savePrincipalProfile(data: Partial<PrincipalProfileData>): PrincipalProfileData {
  const current = getStoredPrincipalProfile();
  const updated: PrincipalProfileData = {
    ...current,
    ...data,
    mobile: data.mobile || data.phone || current.mobile,
    phone: data.mobile || data.phone || current.phone,
    role: data.department || data.role || current.role
  };

  if (typeof window !== "undefined") {
    // ১. মূল bimdt_system_auth_user কি
    localStorage.setItem("bimdt_system_auth_user", JSON.stringify({
      userId: updated.userId,
      name: updated.name,
      mobile: updated.mobile,
      designation: updated.designation,
      role: updated.department,
      status: updated.status || "ACTIVE",
      avatarUrl: updated.avatarUrl
    }));

    // ২. লিগ্যাসি bunc_auth_user ও currentUser কি
    localStorage.setItem("bunc_auth_user", JSON.stringify(updated));
    localStorage.setItem("currentUser", JSON.stringify({
      id: updated.userId,
      name: updated.name,
      role: "admin",
      designation: updated.designation,
      department: updated.department,
      phone: updated.mobile,
      avatarUrl: updated.avatarUrl
    }));

    // ৩. গ্লোবাল ইভেন্ট ব্রডকাস্ট যাতে সব কম্পোনেন্ট রি-রেন্ডার হতে পারে
    try {
      window.dispatchEvent(new CustomEvent("bimdt_principal_updated", { detail: updated }));
    } catch {
      // fallback
    }
  }

  return updated;
}
