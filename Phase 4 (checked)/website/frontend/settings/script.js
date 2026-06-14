/**
 * ============================================
 * تحميل وحفظ إعدادات المستخدم
 * ============================================
 */

document.addEventListener('DOMContentLoaded', async () => {
    if (!requireLogin()) return;

    setHeaderAccountName();
    
    const usernameField = document.getElementById('username');
    const emailField = document.getElementById('email');
    const passwordField = document.getElementById('password');

    // تحميل بيانات المستخدم الحالية
    try {
        const currentUser = await getCurrentUser();
        usernameField.value = currentUser.name || '';
        emailField.value = currentUser.email || '';
    } catch (error) {
        alert('Could not load user information.');
    }

    // معالج حفظ التعديلات
    const saveButton = document.querySelector('.save-btn');
    saveButton.addEventListener('click', async () => {
        const updatedData = {
            name: usernameField.value.trim(),
            email: emailField.value.trim(),
        };
        
        if (passwordField.value.trim()) {
            updatedData.password = passwordField.value;
        }

        try {
            // إرسال البيانات المحدثة إلى الخادم
            const updatedUser = await apiFetch('/users/me', {
                method: 'PUT',
                body: updatedData,
            });
            
            // تحديث الجلسة والواجهة
            saveAuthSession(getAuthToken(), updatedUser);
            setHeaderAccountName();
            alert('Settings updated successfully.');
        } catch (error) {
            alert('Update failed: ' + error.message);
        }
    });
});
