/**
 * ============================================
 * معالج نموذج تسجيل الدخول
 * ============================================
 */

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    setHeaderAccountName();

    if (!form) return;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        try {
            // إرسال بيانات تسجيل الدخول إلى الخادم
            const tokenResponse = await apiFetch('/login', {
                method: 'POST',
                body: {
                    email,
                    password,
                },
            });

            // حفظ التوكن والبيانات
            localStorage.setItem('smartGovernanceToken', tokenResponse.access_token);
            const currentUser = await getCurrentUser();
            saveAuthSession(tokenResponse.access_token, currentUser);

            // إعادة التوجيه حسب نوع الحساب
            if (currentUser.role === 'admin') {
                window.location.href = '../admin dashboard/index.html';
            } else {
                window.location.href = '../dashboard/index.html';
            }
        } catch (error) {
            alert('Login failed: ' + error.message);
        }
    });
});
