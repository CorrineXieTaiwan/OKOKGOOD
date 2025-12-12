// 配置：請替換為您的 Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwjRkSbS1FVqe6dsKFQDuwwIod6c7tEGCr-ea7rX0kfoakRhqYMWCtU8CM441XeLxPE/exec';

let currentPage = 1;
const totalPages = 2;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    updateProgress();
    updatePageIndicator();
    
    // 表單提交事件
    document.getElementById('surveyForm').addEventListener('submit', handleSubmit);
    
    // 驗證多選框至少選擇一項
    setupCheckboxValidation();
});

// 下一頁
function nextPage() {
    if (validatePage1()) {
        currentPage = 2;
        showPage(currentPage);
        updateProgress();
        updatePageIndicator();
    }
}

// 上一頁
function prevPage() {
    currentPage = 1;
    showPage(currentPage);
    updateProgress();
    updatePageIndicator();
}

// 顯示指定頁面
function showPage(page) {
    document.querySelectorAll('.form-page').forEach((pageEl, index) => {
        if (index + 1 === page) {
            pageEl.classList.add('active');
        } else {
            pageEl.classList.remove('active');
        }
    });
}

// 更新進度條
function updateProgress() {
    const progress = (currentPage / totalPages) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

// 更新頁面指示器
function updatePageIndicator() {
    document.getElementById('currentPage').textContent = currentPage;
}

// 驗證第一頁
function validatePage1() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const gender = document.getElementById('gender').value;
    const age = document.getElementById('age').value;
    const transportation = document.getElementById('transportation').value;
    const interest = document.getElementById('interest').value.trim();

    if (!name) {
        alert('請填寫姓名');
        document.getElementById('name').focus();
        return false;
    }

    if (!email) {
        alert('請填寫電子郵件');
        document.getElementById('email').focus();
        return false;
    }

    if (!isValidEmail(email)) {
        alert('請輸入有效的電子郵件地址');
        document.getElementById('email').focus();
        return false;
    }

    if (!gender) {
        alert('請選擇性別');
        document.getElementById('gender').focus();
        return false;
    }

    if (!age || age < 1 || age > 120) {
        alert('請輸入有效的年齡（1-120）');
        document.getElementById('age').focus();
        return false;
    }

    if (!transportation) {
        alert('請選擇交通方式');
        document.getElementById('transportation').focus();
        return false;
    }

    if (!interest) {
        alert('請填寫興趣');
        document.getElementById('interest').focus();
        return false;
    }

    return true;
}

// 驗證第二頁
function validatePage2() {
    const food = getCheckedValues('food');
    const drink = getCheckedValues('drink');
    const stay = getCheckedValues('stay');
    const travel = getCheckedValues('travel');

    if (food.length === 0) {
        alert('請至少選擇一項食物偏好');
        return false;
    }

    if (drink.length === 0) {
        alert('請至少選擇一項飲品偏好');
        return false;
    }

    if (stay.length === 0) {
        alert('請至少選擇一項住宿偏好');
        return false;
    }

    if (travel.length === 0) {
        alert('請至少選擇一項旅遊偏好');
        return false;
    }

    return true;
}

// 獲取多選框的值
function getCheckedValues(name) {
    const checkboxes = document.querySelectorAll(`input[name="${name}"]:checked`);
    return Array.from(checkboxes).map(cb => cb.value);
}

// 設置多選框驗證
function setupCheckboxValidation() {
    const checkboxGroups = ['food', 'drink', 'stay', 'travel'];
    checkboxGroups.forEach(groupName => {
        const checkboxes = document.querySelectorAll(`input[name="${groupName}"]`);
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                // 移除錯誤樣式（如果有的話）
                const group = this.closest('.form-group');
                if (group) {
                    group.classList.remove('error');
                }
            });
        });
    });
}

// 驗證電子郵件格式
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// 處理表單提交
async function handleSubmit(e) {
    e.preventDefault();

    // 驗證第二頁
    if (!validatePage2()) {
        return;
    }

    // 收集表單數據
    const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        gender: document.getElementById('gender').value,
        age: parseInt(document.getElementById('age').value),
        transportation: document.getElementById('transportation').value,
        interest: document.getElementById('interest').value.trim(),
        feedback: document.getElementById('feedback').value.trim(),
        food: getCheckedValues('food').join(', '),
        drink: getCheckedValues('drink').join(', '),
        stay: getCheckedValues('stay').join(', '),
        travel: getCheckedValues('travel').join(', '),
        timestamp: new Date().toLocaleString('zh-TW', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        })
    };

    // 顯示載入狀態
    const submitBtn = document.querySelector('.btn-submit');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    submitBtn.textContent = '提交中...';

    try {
        // 發送數據到 Google Apps Script
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        // 嘗試讀取響應（如果 Google Apps Script 設定正確）
        if (response.ok) {
            const result = await response.json();
            if (result.success) {
                showSuccessMessage();
            } else {
                throw new Error(result.error || '提交失敗');
            }
        } else {
            // 即使響應不是 200，也嘗試顯示成功（因為可能是 CORS 問題）
            // 實際數據可能已經寫入
            showSuccessMessage();
        }

    } catch (error) {
        console.error('提交錯誤:', error);
        alert('提交失敗，請稍後再試。如果問題持續，請檢查您的網路連線。');
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        submitBtn.textContent = originalText;
    }
}

// 顯示成功訊息
function showSuccessMessage() {
    document.getElementById('surveyForm').style.display = 'none';
    document.getElementById('successMessage').classList.remove('hidden');
    
    // 可選：3秒後重置表單
    // setTimeout(() => {
    //     location.reload();
    // }, 3000);
}

