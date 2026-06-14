/**
 * ============================================
 * تهيئة لوحة التحكم عند تحميل الصفحة
 * ============================================
 */

document.addEventListener('DOMContentLoaded', async () => {
    if (!requireLogin()) return;

    try {
        const currentUser = await getCurrentUser();
        setHeaderAccountName();

        // تحميل التوصيات
        const recommendationsList = document.getElementById('recommendations-list');
        if (recommendationsList) {
            const recommendations = await apiFetch('/recommendations/');
            recommendationsList.innerHTML = recommendations.map(rec => `<li>${rec.content}</li>`).join('') || '<li>No recommendations available.</li>';
        }
    } catch (error) {
        console.error('Dashboard load error:', error);
    }

    // تهيئة جميع المكونات
    initPdfDownloadButtons();
    initDeviceAdd();
    initGoalSet();
    initConsumptionInput();
});


/**
 * ============================================
 * تعيين أهداف استهلاك الكهرباء
 * ============================================
 */

function initGoalSet() {
    const setGoalBtn = document.getElementById('set-goal-btn');
    const saveGoalInput = document.getElementById('save-goal');
    const goalOutput = document.getElementById('goal-output');

    if (!setGoalBtn || !saveGoalInput || !goalOutput) return;

    setGoalBtn.addEventListener('click', (event) => {
        event.preventDefault();
        const value = saveGoalInput.value.trim();

        if (!value || isNaN(value) || Number(value) <= 0) {
            alert('Please enter a valid goal amount.');
            saveGoalInput.focus();
            return;
        }

        goalOutput.innerHTML = `<p>Current Goal: ${Number(value)} kWh</p>`;
    });
}


/**
 * ============================================
 * معالجة قراءات استهلاك الكهرباء
 * ============================================
 */

function initConsumptionInput() {
    const analyzeBtn = document.getElementById('analyze-btn');
    const counterReading = document.getElementById('counter-reading');
    const readingDate = document.getElementById('reading-date');

    if (!analyzeBtn || !counterReading || !readingDate) return;

    resetDailyConsumptionValues();

    analyzeBtn.addEventListener('click', (event) => {
        event.preventDefault();

        const readingValue = counterReading.value.trim();
        if (!readingValue || isNaN(readingValue) || Number(readingValue) <= 0) {
            alert('Please enter a valid consumption reading.');
            counterReading.focus();
            return;
        }

        const consumptionText = `${Number(readingValue).toLocaleString()} kWh`;
        const selectedDate = readingDate.value ? new Date(readingDate.value) : new Date();
        const targetDay = getDailyRowKey(selectedDate);
        const targetMonth = getMonthlyRowKey(selectedDate);
        const targetYear = getYearlyRowKey(selectedDate);

        // تحديث الرسوم البيانية
        if (targetDay) {
            const dailyRow = document.querySelector(`.daily .chart [data-day="${targetDay}"] .consumption-value`);
            if (dailyRow) dailyRow.textContent = consumptionText;
        }

        if (targetMonth) {
            const monthRow = document.querySelector(`.monthly .chart [data-month="${targetMonth}"] .consumption-value`);
            if (monthRow) monthRow.textContent = consumptionText;
        }

        if (targetYear) {
            const yearRow = document.querySelector(`.yearly .chart [data-year="${targetYear}"] .consumption-value`);
            if (yearRow) yearRow.textContent = consumptionText;
        }

        if (!targetDay && !targetMonth && !targetYear) {
            alert('Please select a date that matches one of the available daily, monthly, or yearly categories.');
        }

        // عرض ملخص التاريخ
        if (readingDate.value) {
            const formattedDate = new Date(readingDate.value).toLocaleDateString();
            const existingDate = document.getElementById('reading-summary');
            if (existingDate) {
                existingDate.textContent = `Reading date: ${formattedDate}`;
            } else {
                const summary = document.createElement('p');
                summary.id = 'reading-summary';
                summary.textContent = `Reading date: ${formattedDate}`;
                counterReading.parentElement.appendChild(summary);
            }
        }
    });
}

function resetDailyConsumptionValues() {
    document.querySelectorAll('.daily .consumption-value').forEach((valueSpan) => {
        valueSpan.textContent = '0 kWh';
    });
}

function getDailyRowKey(date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(date);
    target.setHours(0, 0, 0, 0);

    const diffDays = Math.round((today - target) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'yesterday';
    if (diffDays === 7) return 'last-week';
    if (diffDays === 14) return 'two-weeks-ago';
    if (diffDays === 30) return 'last-month';
    if (diffDays === 60) return 'two-months-ago';
    return null;
}

function getMonthlyRowKey(date) {
    const months = [
        'january', 'february', 'march', 'april', 'may', 'june',
        'july', 'august', 'september', 'october', 'november', 'december'
    ];
    return months[new Date(date).getMonth()];
}

function getYearlyRowKey(date) {
    return new Date(date).getFullYear().toString();
}


/**
 * ============================================
 * إدارة الأجهزة الكهربائية
 * ============================================
 */

function initDeviceAdd() {
    const addButton = document.getElementById('add-device-btn');
    const deviceNameInput = document.getElementById('device-name');
    const deviceHoursInput = document.getElementById('device-hours');
    const deviceOutput = document.getElementById('device-output');

    if (!addButton || !deviceNameInput || !deviceHoursInput || !deviceOutput) return;

    addButton.addEventListener('click', (event) => {
        event.preventDefault();
        const name = deviceNameInput.value.trim();
        const hours = deviceHoursInput.value.trim();

        if (!name) {
            alert('Please enter a device name.');
            deviceNameInput.focus();
            return;
        }

        if (!hours || isNaN(hours) || Number(hours) <= 0) {
            alert('Please enter a valid number of hours.');
            deviceHoursInput.focus();
            return;
        }

        // إضافة جهاز جديد
        const newEntry = document.createElement('p');
        newEntry.textContent = `${name}: ${hours} h`;
        deviceOutput.appendChild(newEntry);
        deviceOutput.scrollTop = deviceOutput.scrollHeight;

        // تنظيف الحقول
        deviceNameInput.value = '';
        deviceHoursInput.value = '1';
        deviceNameInput.focus();
    });
}


/**
 * ============================================
 * تحميل وتصدير التقارير (PDF)
 * ============================================
 */

function initPdfDownloadButtons() {
    const downloadButtons = document.querySelectorAll('.download-btn');
    downloadButtons.forEach(button => {
        button.addEventListener('click', () => {
            const section = button.closest('.yearly, .monthly, .daily');
            if (!section) return;
            const title = section.querySelector('h2')?.textContent?.trim() || 'report';
            downloadSectionAsPdf(section, `${title.replace(/\s+/g, '_')}.pdf`);
        });
    });
}

function downloadSectionAsPdf(section, filename) {
    if (!window.jspdf?.jsPDF) {
        alert('PDF download is not available because the required library is missing.');
        return;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'pt', 'a4');
    const margin = 40;
    const lineHeight = 20;
    let y = margin;

    // إضافة العنوان
    const title = section.querySelector('h2')?.textContent?.trim();
    pdf.setFontSize(18);
    if (title) {
        pdf.text(title, margin, y);
        y += 28;
    }

    // إضافة محتوى الجداول
    const chartRows = section.querySelectorAll('.chart .chart-row');
    if (chartRows.length) {
        pdf.setFontSize(12);
        chartRows.forEach((row, index) => {
            const cells = Array.from(row.querySelectorAll('span')).map(span => span.textContent.trim());
            const line = cells.join('  -  ');
            if (y > pdf.internal.pageSize.getHeight() - margin) {
                pdf.addPage();
                y = margin;
            }
            pdf.text(line, margin, y);
            y += lineHeight;
        });
        pdf.save(filename);
        return;
    }

    // إضافة النصوص الأخرى
    const visibleText = Array.from(section.querySelectorAll('h2, p, li, span, output')).map(el => el.textContent.trim()).filter(Boolean);
    pdf.setFontSize(12);
    visibleText.forEach(text => {
        if (y > pdf.internal.pageSize.getHeight() - margin) {
            pdf.addPage();
            y = margin;
        }
        pdf.text(text, margin, y, { maxWidth: pdf.internal.pageSize.getWidth() - margin * 2 });
        y += lineHeight;
    });

    pdf.save(filename);
}
