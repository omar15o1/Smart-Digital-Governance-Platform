/**
 * ============================================
 * متغيرات واختيارات نوع الحساب
 * ============================================
 */

let selectedRole = 'individual';

function updateAccountTypeButtons() {
    document.querySelectorAll('.account-type').forEach(button => {
        button.classList.toggle('selected', button.dataset.role === selectedRole);
    });
}


/**
 * ============================================
 * معالج نموذج التسجيل والتحقق من البيانات
 * ============================================
 */

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('register-form');
    setHeaderAccountName();

    // معالج اختيار نوع الحساب
    document.querySelectorAll('.account-type').forEach(button => {
        button.addEventListener('click', () => {
            selectedRole = button.dataset.role;
            updateAccountTypeButtons();
        });
    });

    updateAccountTypeButtons();

    if (!form) return;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const name = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm_password').value;

        // التحقق من تطابق كلمات المرور
        if (password !== confirmPassword) {
            alert('Passwords must match.');
            return;
        }

        try {
            // إرسال بيانات التسجيل إلى الخادم
            const registerResponse = await apiFetch('/register', {
                method: 'POST',
                body: {
                    name,
                    email,
                    password,
                    role: selectedRole,
                },
            });

            // حفظ التوكن والبيانات
            localStorage.setItem('smartGovernanceToken', registerResponse.access_token);
            const currentUser = await getCurrentUser();
            saveAuthSession(registerResponse.access_token, currentUser);

            // إعادة التوجيه حسب نوع الحساب
            if (currentUser.role === 'admin') {
                window.location.href = '../admin dashboard/index.html';
            } else {
                window.location.href = '../dashboard/index.html';
            }
        } catch (error) {
            alert('Registration failed: ' + error.message);
        }
    });
});
