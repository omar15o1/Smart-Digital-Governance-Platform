/**
 * ============================================
 * متغيرات الإعدادات العامة والثوابت
 * ============================================
 */

const API_BASE = "http://127.0.0.1:8001";
const STORAGE_TOKEN = "smartGovernanceToken";
const STORAGE_ROLE = "smartGovernanceRole";
const STORAGE_NAME = "smartGovernanceName";


/**
 * ============================================
 * دوال إدارة جلسة المستخدم (Authentication)
 * ============================================
 */

function getAuthToken() {
    return localStorage.getItem(STORAGE_TOKEN);
}

function saveAuthSession(token, user = {}) {
    localStorage.setItem(STORAGE_TOKEN, token);
    localStorage.setItem(STORAGE_ROLE, user.role || "");
    localStorage.setItem(STORAGE_NAME, user.name || "");
}

function clearAuthSession() {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_ROLE);
    localStorage.removeItem(STORAGE_NAME);
}


/**
 * ============================================
 * دوال التنقل بين الصفحات (Navigation URLs)
 * ============================================
 */

function loginPageUrl() {
    const path = window.location.pathname;
    if (path.includes("/admin dashboard/") || path.includes("/dashboard/") || path.includes("/settings/") || path.includes("/login/") || path.includes("/sign/")) {
        return "../login/index.html";
    }
    return "login/index.html";
}

function settingsPageUrl() {
    const path = window.location.pathname;
    if (path.includes("/admin dashboard/") || path.includes("/dashboard/") || path.includes("/settings/") || path.includes("/login/") || path.includes("/sign/")) {
        return "../settings/index.html";
    }
    return "settings/index.html";
}

function homePageUrl() {
    const path = window.location.pathname;
    if (path.includes("/admin dashboard/") || path.includes("/dashboard/") || path.includes("/settings/") || path.includes("/login/") || path.includes("/sign/")) {
        return "../index.html";
    }
    return "index.html";
}


/**
 * ============================================
 * طلبات API المركزية (API Requests)
 * ============================================
 */

async function apiFetch(path, options = {}) {
    const headers = options.headers || {};
    const token = getAuthToken();
    
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    
    if (options.body && typeof options.body !== "string") {
        headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(options.body);
    }

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        clearAuthSession();
        window.location.href = loginPageUrl();
        throw new Error("Unauthorized");
    }

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || response.statusText);
    }

    if (response.status === 204) {
        return null;
    }
    
    return response.json();
}


/**
 * ============================================
 * دوال بيانات المستخدم وإدارة الواجهة
 * ============================================
 */

async function getCurrentUser() {
    return apiFetch("/me");
}

function setHeaderAccountName() {
    const link = document.querySelector("header a");
    if (!link) return;
    
    const name = localStorage.getItem(STORAGE_NAME);
    if (name) {
        link.textContent = name;
        link.href = settingsPageUrl();
    } else {
        link.textContent = "Account";
        link.href = loginPageUrl();
    }
}

function requireLogin() {
    if (!getAuthToken()) {
        window.location.href = loginPageUrl();
        return false;
    }
    return true;
}