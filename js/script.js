// متغيرات التطبيق
const students = [];
let currentElement = null;
let isDragging = false;
let dragOffsetX, dragOffsetY;

// العناصر الأساسية للشهادة
const certificateElements = [
    { id: 'student-name-element', text: 'اسم الطالب', top: '40%', left: '50%', transform: 'translate(-50%, -50%)' },
    { id: 'student-part-element', text: 'الجزء المحفوظ', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
    { id: 'day-element', text: 'يوم الأحد', top: '70%', left: '30%' },
    { id: 'hijri-date-element', text: '1 محرم 1445', top: '75%', left: '30%' },
    { id: 'gregorian-date-element', text: '1 يناير 2023', top: '80%', left: '30%' }
];

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    initTabs();
    initStudentsSection();
    initDatesSection();
    initDesignSection();
    initExportSection();
    loadSettings();
});

// تهيئة نظام التبويب
function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // إزالة النشاط من جميع التبويبات
            tabs.forEach(t => t.classList.remove('active'));
            // إضافة النشاط للتبويب الحالي
            this.classList.add('active');
            
            // إخفاء جميع محتويات التبويبات
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            // إظهار محتوى التبويب الحالي
            const tabId = this.getAttribute('data-tab');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
}

// تهيئة قسم الطلاب
function initStudentsSection() {
    const addBtn = document.getElementById('add-student');
    const removeBtn = document.getElementById('remove-student');
    
    addBtn.addEventListener('click', addStudent);
    removeBtn.addEventListener('click', removeLastStudent);
}

// إضافة طالب جديد
function addStudent() {
    const nameInput = document.getElementById('student-name');
    const partInput = document.getElementById('student-part');
    
    const name = nameInput.value.trim();
    const part = partInput.value.trim();
    
    if (!name || !part) {
        alert('يرجى إدخال اسم الطالب والجزء المحفوظ');
        return;
    }
    
    students.push({ name, part });
    updateStudentsList();
    
    // تحديث قائمة التصدير
    updateExportList();
    
    // مسح الحقول
    nameInput.value = '';
    partInput.value = '';
    nameInput.focus();
}

// حذف آخر طالب
function removeLastStudent() {
    if (students.length === 0) {
        alert('لا يوجد طلاب لحذفهم');
        return;
    }
    
    students.pop();
    updateStudentsList();
    updateExportList();
}

// تحديث قائمة الطلاب
function updateStudentsList() {
    const tbody = document.getElementById('students-list');
    tbody.innerHTML = '';
    
    students.forEach((student, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.part}</td>
        `;
        tbody.appendChild(row);
    });
}

// تهيئة قسم التواريخ
function initDatesSection() {
    const generateBtn = document.getElementById('generate-dates');
    const saveBtn = document.getElementById('save-dates');
    
    generateBtn.addEventListener('click', generateDates);
    saveBtn.addEventListener('click', saveDates);
}

// توليد التواريخ تلقائياً
function generateDates() {
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const today = new Date();
    
    // توليد يوم الأسبوع
    const dayIndex = today.getDay();
    document.getElementById('day').value = days[dayIndex];
    
    // توليد التاريخ الميلادي (تنسيق مبسط)
    const gregorianDate = today.toLocaleDateString('ar-EG');
    document.getElementById('gregorian-date').value = gregorianDate;
    
    // توليد التاريخ الهجري (تنسيق مبسط)
    // في تطبيق حقيقي سيتم استخدام مكتبة للتحويل
    const hijriDate = '1 محرم 1445'; // قيمة افتراضية
    document.getElementById('hijri-date').value = hijriDate;
}

// حفظ التواريخ
function saveDates() {
    const day = document.getElementById('day').value;
    const hijriDate = document.getElementById('hijri-date').value;
    const gregorianDate = document.getElementById('gregorian-date').value;
    
    if (!day || !hijriDate || !gregorianDate) {
        alert('يرجى إدخال جميع التواريخ');
        return;
    }
    
    // تحديث عناصر المعاينة
    document.getElementById('day-element').textContent = day;
    document.getElementById('hijri-date-element').textContent = hijriDate;
    document.getElementById('gregorian-date-element').textContent = gregorianDate;
    
    alert('تم حفظ التواريخ بنجاح');
}

// تهيئة قسم تصميم الشهادة
function initDesignSection() {
    // إنشاء العناصر في الشهادة
    createCertificateElements();
    
    // جعل العناصر قابلة للسحب
    initDraggableElements();
    
    // إعادة المواضع الافتراضية
    document.getElementById('reset-positions').addEventListener('click', resetElementPositions);
    
    // تطبيق التصميم
    document.getElementById('apply-styles').addEventListener('click', applyStyles);
    
    // حفظ الإعدادات والمواضع
    document.getElementById('save-design').addEventListener('click', saveDesignSettings);
    
    // تحديث قيمة حجم الخط عند تغيير السلايدر
    const fontSizeSlider = document.getElementById('font-size');
    const fontSizeValue = document.getElementById('font-size-value');
    
    fontSizeSlider.addEventListener('input', function() {
        fontSizeValue.textContent = `${this.value}px`;
    });
}

// إنشاء عناصر الشهادة
function createCertificateElements() {
    const certificate = document.getElementById('certificate');
    certificate.innerHTML = '';
    
    certificateElements.forEach(element => {
        const el = document.createElement('div');
        el.id = element.id;
        el.className = 'draggable-element';
        el.textContent = element.text;
        el.style.top = element.top;
        el.style.left = element.left;
        if (element.transform) {
            el.style.transform = element.transform;
        }
        certificate.appendChild(el);
    });
}

// تهيئة عناصر قابلة للسحب
function initDraggableElements() {
    const draggables = document.querySelectorAll('.draggable-element');
    
    draggables.forEach(element => {
        // أحداث الفأرة
        element.addEventListener('mousedown', startDrag);
        element.addEventListener('touchstart', startDragTouch);
        
        // تحديد العنصر عند النقر عليه
        element.addEventListener('click', function() {
            draggables.forEach(el => el.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // إيقاف السحب عند تحرير الفأرة
    document.addEventListener('mouseup', stopDrag);
    document.addEventListener('touchend', stopDrag);
}

// بدء السحب (ماوس)
function startDrag(e) {
    isDragging = true;
    currentElement = this;
    currentElement.classList.add('active');
    
    const rect = currentElement.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    
    e.preventDefault();
}

// بدء السحب (لمس)
function startDragTouch(e) {
    isDragging = true;
    currentElement = this;
    currentElement.classList.add('active');
    
    const touch = e.touches[0];
    const rect = currentElement.getBoundingClientRect();
    dragOffsetX = touch.clientX - rect.left;
    dragOffsetY = touch.clientY - rect.top;
    
    e.preventDefault();
}

// تحريك العنصر
document.addEventListener('mousemove', function(e) {
    if (!isDragging || !currentElement) return;
    
    const container = document.getElementById('certificate');
    const containerRect = container.getBoundingClientRect();
    
    let x = e.clientX - containerRect.left - dragOffsetX;
    let y = e.clientY - containerRect.top - dragOffsetY;
    
    // التأكد من بقاء العنصر داخل الشهادة
    x = Math.max(0, Math.min(containerRect.width - currentElement.offsetWidth, x));
    y = Math.max(0, Math.min(containerRect.height - currentElement.offsetHeight, y));
    
    currentElement.style.left = x + 'px';
    currentElement.style.top = y + 'px';
    currentElement.style.transform = 'none';
});

// تحريك العنصر (لمس)
document.addEventListener('touchmove', function(e) {
    if (!isDragging || !currentElement) return;
    
    const touch = e.touches[0];
    const container = document.getElementById('certificate');
    const containerRect = container.getBoundingClientRect();
    
    let x = touch.clientX - containerRect.left - dragOffsetX;
    let y = touch.clientY - containerRect.top - dragOffsetY;
    
    // التأكد من بقاء العنصر داخل الشهادة
    x = Math.max(0, Math.min(containerRect.width - currentElement.offsetWidth, x));
    y = Math.max(0, Math.min(containerRect.height - currentElement.offsetHeight, y));
    
    currentElement.style.left = x + 'px';
    currentElement.style.top = y + 'px';
    currentElement.style.transform = 'none';
    
    e.preventDefault();
});

// إيقاف السحب
function stopDrag() {
    isDragging = false;
    currentElement = null;
}

// إعادة العناصر للمواضع الافتراضية
function resetElementPositions() {
    certificateElements.forEach(element => {
        const el = document.getElementById(element.id);
        if (el) {
            el.style.top = element.top;
            el.style.left = element.left;
            if (element.transform) {
                el.style.transform = element.transform;
            } else {
                el.style.transform = 'none';
            }
        }
    });
    
    alert('تم إعادة العناصر إلى مواضعها الافتراضية');
}

// تطبيق أنماط التصميم على العناصر
function applyStyles() {
    const fontFamily = document.getElementById('font-family').value;
    const fontColor = document.getElementById('font-color').value;
    const fontSize = document.getElementById('font-size').value + 'px';
    const fontWeight = document.getElementById('font-weight').value;
    const fontStyle = document.getElementById('font-style').value;
    const textAlign = document.getElementById('text-align').value;
    
    const elements = document.querySelectorAll('.draggable-element');
    elements.forEach(element => {
        element.style.fontFamily = fontFamily;
        element.style.color = fontColor;
        element.style.fontSize = fontSize;
        element.style.fontWeight = fontWeight;
        element.style.fontStyle = fontStyle;
        element.style.textAlign = textAlign;
    });
}

// حفظ إعدادات التصميم والمواضع
function saveDesignSettings() {
    const styles = {
        fontFamily: document.getElementById('font-family').value,
        fontColor: document.getElementById('font-color').value,
        fontSize: document.getElementById('font-size').value,
        fontWeight: document.getElementById('font-weight').value,
        fontStyle: document.getElementById('font-style').value,
        textAlign: document.getElementById('text-align').value
    };
    
    const positions = {};
    const elements = document.querySelectorAll('.draggable-element');
    elements.forEach(element => {
        positions[element.id] = {
            top: element.style.top,
            left: element.style.left,
            transform: element.style.transform
        };
    });
    
    // حفظ في localStorage
    localStorage.setItem('certificateStyles', JSON.stringify(styles));
    localStorage.setItem('elementPositions', JSON.stringify(positions));
    
    alert('تم حفظ جميع الإعدادات والمواضع بنجاح');
}

// تهيئة قسم التصدير
function initExportSection() {
    document.getElementById('export-single').addEventListener('click', exportSingleCertificate);
    document.getElementById('export-all').addEventListener('click', exportAllCertificates);
}

// تحديث قائمة التصدير
function updateExportList() {
    const select = document.getElementById('export-select');
    
    // مسح الخيارات الحالية (باستثناء خيار "جميع الطلاب")
    while (select.options.length > 1) {
        select.remove(1);
    }
    
    // إضافة الطلاب الجدد
    students.forEach((student, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = student.name;
        select.appendChild(option);
    });
}

// تصدير شهادة واحدة
function exportSingleCertificate() {
    const select = document.getElementById('export-select');
    const selectedIndex = select.value;
    
    if (selectedIndex === 'all') {
        alert('يرجى اختيار طالب معين للتصدير');
        return;
    }
    
    const index = parseInt(selectedIndex);
    if (isNaN(index) || index < 0 || index >= students.length) {
        alert('الطالب المحدد غير صالح');
        return;
    }
    
    const student = students[index];
    updatePreviewWithStudent(student);
    
    // إظهار رسالة التحميل
    showLoading(true);
    
    // تأخير عملية التصدير لضمان تحديث الواجهة
    setTimeout(() => {
        generatePDF(student.name);
        showLoading(false);
    }, 1000);
}

// تصدير جميع الشهادات
function exportAllCertificates() {
    if (students.length === 0) {
        alert('لا يوجد طلاب لتصدير شهاداتهم');
        return;
    }
    
    // إظهار رسالة التحميل
    showLoading(true);
    
    // تصدير كل شهادة على حدة
    let counter = 0;
    const exportNext = () => {
        if (counter < students.length) {
            const student = students[counter];
            updatePreviewWithStudent(student);
            
            setTimeout(() => {
                generatePDF(student.name, () => {
                    counter++;
                    exportNext();
                });
            }, 1000);
        } else {
            showLoading(false);
        }
    };
    
    exportNext();
}

// تحديث المعاينة ببيانات الطالب
function updatePreviewWithStudent(student) {
    document.getElementById('student-name-element').textContent = student.name;
    document.getElementById('student-part-element').textContent = student.part;
}

// توليد ملف PDF مع دالة رد استدعاء عند الانتهاء
function generatePDF(filename, callback) {
    const certificate = document.getElementById('certificate');
    
    // استخدام html2canvas لالتقاط الشهادة
    html2canvas(certificate, {
        scale: 2, // زيادة الدقة
        useCORS: true, // للسماح بتحميل الصور من مصادر خارجية
        logging: false // تعطيل التسجيل
    }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jspdf.jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4'
        });
        
        const imgWidth = 297; // A4 width in mm
        const imgHeight = 210; // A4 height in mm
        
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        pdf.save(`شهادة_${filename}.pdf`);
        
        if (callback) callback();
    }).catch(error => {
        console.error('حدث خطأ أثناء إنشاء PDF:', error);
        showLoading(false);
        alert('حدث خطأ أثناء إنشاء PDF. الرجاء المحاولة مرة أخرى.');
    });
}

// عرض/إخفاء رسالة التحميل
function showLoading(show) {
    const loading = document.getElementById('loading');
    loading.style.display = show ? 'flex' : 'none';
}

// تحميل الإعدادات المحفوظة
function loadSettings() {
    // تحميل إعدادات التصميم
    const savedStyles = localStorage.getItem('certificateStyles');
    if (savedStyles) {
        const styles = JSON.parse(savedStyles);
        
        document.getElementById('font-family').value = styles.fontFamily;
        document.getElementById('font-color').value = styles.fontColor;
        document.getElementById('font-size').value = styles.fontSize;
        document.getElementById('font-size-value').textContent = `${styles.fontSize}px`;
        document.getElementById('font-weight').value = styles.fontWeight;
        document.getElementById('font-style').value = styles.fontStyle;
        document.getElementById('text-align').value = styles.textAlign;
        
        // تطبيق التصميم
        applyStyles();
    }
    
    // تحميل مواضع العناصر
    const savedPositions = localStorage.getItem('elementPositions');
    if (savedPositions) {
        const positions = JSON.parse(savedPositions);
        
        Object.keys(positions).forEach(elementId => {
            const element = document.getElementById(elementId);
            if (element) {
                element.style.top = positions[elementId].top;
                element.style.left = positions[elementId].left;
                element.style.transform = positions[elementId].transform;
            }
        });
    }
    
    // توليد التواريخ تلقائياً عند التحميل
    generateDates();
}