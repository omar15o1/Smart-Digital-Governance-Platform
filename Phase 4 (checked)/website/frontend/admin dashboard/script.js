/**
 * ============================================
 * إدارة عرض/إخفاء تفاصيل المستخدم
 * ============================================
 */

const detailsWrapper = document.getElementById('detailsSection');
const manageBtn = document.getElementById('manage-user');
const exitBtn = document.getElementById('exit-user');

if (detailsWrapper) {
    detailsWrapper.style.display = 'none';
}

if (manageBtn) {
    manageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (detailsWrapper) {
            detailsWrapper.style.display = 'flex';
        }
    });
}

if (exitBtn) {
    exitBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (detailsWrapper) {
            detailsWrapper.style.display = 'none';
        }
    });
}


/**
 * ============================================
 * عداد الأحرف لحقل التوصيات
 * ============================================
 */

const textarea = document.getElementById('myTextarea');
const counterSpan = document.getElementById('charCounter');
const maxChars = 100;

function updateCharCounter() {
    if (textarea && counterSpan) {
        let currentLength = textarea.value.length;
        
        if (currentLength > maxChars) {
            textarea.value = textarea.value.substring(0, maxChars);
            currentLength = maxChars;
        }
        
        const remaining = maxChars - currentLength;
        counterSpan.textContent = `${remaining}/${maxChars}`;
        counterSpan.style.color = remaining < 0 ? "#dc3545" : "#2c3e66";
    }
}

if (textarea && counterSpan) {
    updateCharCounter();
    textarea.addEventListener('input', () => {
        if (textarea.value.length > maxChars) {
            textarea.value = textarea.value.substring(0, maxChars);
        }
        updateCharCounter();
    });
}


/**
 * ============================================
 * إنشاء وحذف وإدارة التوصيات
 * ============================================
 */

const recommendationList = document.getElementById('recommendationList');
const sendBtn = document.getElementById('send-recommendation');

let nextRecId = 2;

function createRecommendationElement(recText, recId) {
    const recDiv = document.createElement('div');
    recDiv.className = 'recommendation-item';
    recDiv.setAttribute('data-rec-id', recId);

    const textPara = document.createElement('p');
    textPara.textContent = recText;

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'delete-rec-btn';
    deleteBtn.setAttribute('data-delete-id', recId);

    deleteBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        deleteRecommendationItem(recDiv);
    });

    recDiv.appendChild(textPara);
    recDiv.appendChild(deleteBtn);
    return recDiv;
}

function deleteRecommendationItem(recElement) {
    if (recElement && recElement.parentNode === recommendationList) {
        recElement.remove();
        updateEmptyStateMessage();
    }
}

function updateEmptyStateMessage() {
    if (!recommendationList) return;

    const existingItems = recommendationList.querySelectorAll('.recommendation-item');
    let emptyMsg = recommendationList.querySelector('.empty-rec-message');

    if (existingItems.length === 0) {
        if (!emptyMsg) {
            emptyMsg = document.createElement('div');
            emptyMsg.className = 'empty-rec-message';
            emptyMsg.textContent = '📭 No recommendations yet. Add one above!';
            recommendationList.appendChild(emptyMsg);
        }
    } else {
        if (emptyMsg) {
            emptyMsg.remove();
        }
    }
}

function attachDeleteEventsToExisting() {
    const allDeleteBtns = document.querySelectorAll('.delete-rec-btn');
    allDeleteBtns.forEach(btn => {
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        const recItem = newBtn.closest('.recommendation-item');
        
        if (recItem) {
            newBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteRecommendationItem(recItem);
            });
        }
    });
}

function recommendationCount() {
    if (!recommendationList) return 0;
    return recommendationList.querySelectorAll('.recommendation-item').length;
}

function refreshAllDeleteHandlers() {
    const allItems = document.querySelectorAll('.recommendation-item');
    allItems.forEach(item => {
        const delBtn = item.querySelector('.delete-rec-btn');
        if (delBtn) {
            const newBtn = delBtn.cloneNode(true);
            delBtn.parentNode.replaceChild(newBtn, delBtn);
            
            newBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const parentItem = newBtn.closest('.recommendation-item');
                if (parentItem && parentItem.parentNode === recommendationList) {
                    parentItem.remove();
                    updateEmptyStateMessage();
                }
            });
        }
    });
}

// تهيئة التوصيات الموجودة
attachDeleteEventsToExisting();
updateEmptyStateMessage();

// معالج إرسال التوصيات الجديدة
if (sendBtn && textarea && recommendationList) {
    sendBtn.addEventListener('click', () => {
        const recText = textarea.value.trim();
        
        if (recText === '') {
            alert('Please enter a recommendation before sending!');
            return;
        }

        const currentItems = recommendationList.querySelectorAll('.recommendation-item').length;
        if (currentItems >= 4) {
            alert('Maximum 4 recommendations allowed. Please delete some before adding new ones.');
            return;
        }

        // إضافة توصية جديدة
        const newId = `rec_${Date.now()}_${nextRecId++}`;
        const newRecElement = createRecommendationElement(recText, newId);
        recommendationList.appendChild(newRecElement);

        // تنظيف الحقل
        textarea.value = '';
        updateCharCounter();
        updateEmptyStateMessage();
        
        newRecElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
}

// إعادة تحميل معالجات الحذف
refreshAllDeleteHandlers();
updateEmptyStateMessage();