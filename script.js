// ===== 전역 변수 (데이터 저장소) =====
let currentStep = 1;
let currentMemory = {
    eventName: '',
    dates: [],
    story: '',
    photos: []
};

// ===== 페이지 로드 시 실행 =====
window.addEventListener('load', function() {
    initializeDateGrid();
    loadSavedMemories();
    setupPhotoUploads();
});

// ===== 1단계: 표지에서 책 열기 =====
function openDiary() {
    // 표지를 숨겨요
    document.getElementById('coverPage').classList.add('hidden');
    
    // 일기 페이지를 보여줘요
    document.getElementById('diaryContainer').classList.add('active');
    
    // 데이터 초기화
    resetMemory();
}

// ===== 뒤로가기: 표지로 돌아가기 =====
function closeDiary() {
    if (confirm('작성 중인 내용이 사라져요. 괜찮아요? 😢')) {
        document.getElementById('coverPage').classList.remove('hidden');
        document.getElementById('diaryContainer').classList.remove('active');
        resetMemory();
        currentStep = 1;
        updateStepUI();
    }
}

// ===== 메모리 초기화 =====
function resetMemory() {
    currentMemory = {
        eventName: '',
        dates: [],
        story: '',
        photos: []
    };
    
    // 입력 칸들 비우기
    document.getElementById('eventName').value = '';
    document.getElementById('storyText').value = '';
    
    // 체크박스 해제
    document.querySelectorAll('.date-checkbox').forEach(cb => cb.checked = false);
    
    // 사진 초기화
    for (let i = 1; i <= 3; i++) {
        document.getElementById(`photo${i}`).value = '';
        removePhotoPreview(i);
    }
}

// ===== 날짜 그리드 초기화 (이번 달 30일) =====
function initializeDateGrid() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    
    // 이번 달의 마지막 날짜를 구해요
    const lastDay = new Date(year, month + 1, 0).getDate();
    
    const dateGrid = document.getElementById('dateGrid');
    dateGrid.innerHTML = ''; // 기존 내용 삭제
    
    // 1일부터 말일까지 버튼 만들어요
    for (let day = 1; day <= lastDay; day++) {
        const date = new Date(year, month, day);
        const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD 형식
        const dateLabel = `${month + 1}/${day}`;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'date-checkbox';
        checkbox.id = `date${dateString}`;
        checkbox.value = dateString;
        
        const label = document.createElement('label');
        label.className = 'date-label';
        label.htmlFor = `date${dateString}`;
        label.textContent = dateLabel;
        
        dateGrid.appendChild(checkbox);
        dateGrid.appendChild(label);
    }
}

// ===== 사진 업로드 설정 =====
function setupPhotoUploads() {
    for (let i = 1; i <= 3; i++) {
        const photoInput = document.getElementById(`photo${i}`);
        photoInput.addEventListener('change', function(e) {
            handlePhotoUpload(e, i);
        });
    }
}

// ===== 사진 업로드 처리 =====
function handlePhotoUpload(event, photoNumber) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    // 파일을 읽어서 Base64로 변환해요 (저장할 때 필요)
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        currentMemory.photos[photoNumber - 1] = imageData;
        
        // 미리보기 표시
        showPhotoPreview(photoNumber, imageData);
    };
    reader.readAsDataURL(file);
}

// ===== 사진 미리보기 표시 =====
function showPhotoPreview(photoNumber, imageData) {
    const photoBox = document.querySelectorAll('.photo-box')[photoNumber - 1];
    
    // 기존 미리보기 제거
    removePhotoPreview(photoNumber);
    
    // 새로운 미리보기 이미지 추가
    const img = document.createElement('img');
    img.src = imageData;
    img.className = 'photo-preview';
    img.id = `photoPreview${photoNumber}`;
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'photo-remove-btn';
    removeBtn.textContent = '❌ 제거';
    removeBtn.type = 'button';
    removeBtn.onclick = function(e) {
        e.stopPropagation();
        removePhoto(photoNumber);
    };
    
    photoBox.appendChild(img);
    photoBox.appendChild(removeBtn);
}

// ===== 사진 미리보기 제거 =====
function removePhotoPreview(photoNumber) {
    const photoBox = document.querySelectorAll('.photo-box')[photoNumber - 1];
    const preview = photoBox.querySelector('.photo-preview');
    const removeBtn = photoBox.querySelector('.photo-remove-btn');
    
    if (preview) preview.remove();
    if (removeBtn) removeBtn.remove();
}

// ===== 사진 제거 =====
function removePhoto(photoNumber) {
    document.getElementById(`photo${photoNumber}`).value = '';
    currentMemory.photos[photoNumber - 1] = null;
    removePhotoPreview(photoNumber);
}

// ===== 다음 단계로 가기 =====
function nextStep() {
    // 현재 단계의 데이터 저장하고 검증해요
    if (currentStep === 1) {
        const eventName = document.getElementById('eventName').value.trim();
        if (!eventName) {
            alert('행사 이름을 입력해주세요! 📝');
            return;
        }
        currentMemory.eventName = eventName;
    } else if (currentStep === 2) {
        const selectedDates = Array.from(document.querySelectorAll('.date-checkbox:checked'))
            .map(cb => cb.value);
        if (selectedDates.length === 0) {
            alert('최소 하나의 날짜를 선택해주세요! 📅');
            return;
        }
        currentMemory.dates = selectedDates;
    } else if (currentStep === 3) {
        const story = document.getElementById('storyText').value.trim();
        if (!story) {
            alert('이야기를 입력해주세요! ✍️');
            return;
        }
        currentMemory.story = story;
    } else if (currentStep === 4) {
        // 사진 단계에서는 검증 없어요 (필수 아님)
        // 빈 사진들 제거
        currentMemory.photos = currentMemory.photos.filter(p => p !== null && p !== undefined);
    } else if (currentStep === 5) {
        // 마무리 단계에서는 다음 버튼이 안 보여요
        return;
    }
    
    // 다음 단계로
    if (currentStep < 5) {
        currentStep++;
        updateStepUI();
        
        // 5단계(마무리)에 가면 미리보기 생성
        if (currentStep === 5) {
            showFinishPreview();
        }
    }
}

// ===== 이전 단계로 가기 =====
function prevStep() {
    if (currentStep > 1) {
        currentStep--;
        updateStepUI();
    }
}

// ===== 단계 UI 업데이트 =====
function updateStepUI() {
    // 모든 폼 섹션 숨기기
    document.querySelectorAll('.form-section').forEach((section, index) => {
        section.classList.remove('active');
        if (index + 1 === currentStep) {
            section.classList.add('active');
        }
    });
    
    // 모든 단계 표시기 업데이트
    document.querySelectorAll('.step').forEach((step, index) => {
        step.classList.remove('active');
        if (index + 1 === currentStep) {
            step.classList.add('active');
        }
    });
    
    // 버튼 표시/숨김
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const finishBtn = document.getElementById('finishBtn');
    
    prevBtn.style.display = currentStep > 1 ? 'block' : 'none';
    
    if (currentStep === 5) {
        nextBtn.style.display = 'none';
        finishBtn.style.display = 'block';
    } else {
        nextBtn.style.display = 'block';
        finishBtn.style.display = 'none';
    }
}

// ===== 마무리: 완성된 추억 미리보기 =====
function showFinishPreview() {
    const previewContent = document.getElementById('finishPreviewContent');
    
    // 날짜 포맷팅
    const dateString = currentMemory.dates.length === 1 
        ? currentMemory.dates[0]
        : `${currentMemory.dates[0]} ~ ${currentMemory.dates[currentMemory.dates.length - 1]}`;
    
    // HTML 생성
    let html = `
        <div class="finish-title">🎉 ${currentMemory.eventName}</div>
        <div class="finish-dates">📅 ${dateString}</div>
        <div class="finish-story">${currentMemory.story.replace(/\n/g, '<br>')}</div>
    `;
    
    // 사진이 있으면 추가
    if (currentMemory.photos.length > 0) {
        html += '<div class="finish-photos-section">';
        html += '<div class="finish-photos-title">📸 함께한 순간들</div>';
        html += '<div class="finish-photos">';
        
        currentMemory.photos.forEach((photo, index) => {
            html += `<img src="${photo}" class="finish-photo" onclick="openPhotoModal('${photo}')">`;
        });
        
        html += '</div></div>';
    }
    
    previewContent.innerHTML = html;
}

// ===== 사진 확대 보기 =====
function openPhotoModal(photoSrc) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        cursor: pointer;
    `;
    
    const img = document.createElement('img');
    img.src = photoSrc;
    img.style.cssText = `
        max-width: 90%;
        max-height: 90%;
        border-radius: 10px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
    `;
    
    modal.appendChild(img);
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function() {
        modal.remove();
    });
}

// ===== 추억 저장하기 =====
function finishMemory() {
    // 모든 데이터가 있는지 확인
    if (!currentMemory.eventName || 
        currentMemory.dates.length === 0 || 
        !currentMemory.story) {
        alert('모든 정보를 입력해주세요! 🥺');
        return;
    }
    
    // 고유한 ID 생성 (시간 기반)
    const id = Date.now();
    
    // 메모리 객체 완성
    const memory = {
        id: id,
        eventName: currentMemory.eventName,
        dates: currentMemory.dates,
        story: currentMemory.story,
        photos: currentMemory.photos.filter(p => p !== null && p !== undefined),
        createdAt: new Date().toISOString()
    };
    
    // localStorage에서 기존 메모리들 가져오기
    let memories = JSON.parse(localStorage.getItem('schoolMemories')) || [];
    
    // 새 메모리 추가
    memories.push(memory);
    
    // localStorage에 저장
    localStorage.setItem('schoolMemories', JSON.stringify(memories));
    
    // 성공 메시지
    alert('✨ 멋진 추억이 저장됐어요! 🎉');
    
    // 일기 페이지 닫기
    document.getElementById('coverPage').classList.remove('hidden');
    document.getElementById('diaryContainer').classList.remove('active');
    
    // 저장된 추억 다시 불러오기
    loadSavedMemories();
    
    // 데이터 초기화
    resetMemory();
    currentStep = 1;
    updateStepUI();
}

// ===== 저장된 추억들 불러오기 =====
function loadSavedMemories() {
    const memories = JSON.parse(localStorage.getItem('schoolMemories')) || [];
    const memoryList = document.getElementById('memoryList');
    
    // 최신 순서로 정렬
    memories.reverse();
    
    if (memories.length === 0) {
        memoryList.innerHTML = `
            <div class="empty-message">
                <p>아직 저장된 추억이 없어요 😢</p>
                <p>위의 책을 열어서 첫 번째 추억을 남겨보세요! 📖</p>
            </div>
        `;
        return;
    }
    
    // 각 추억을 카드로 표시
    memoryList.innerHTML = memories.map(memory => {
        const dateString = memory.dates.length === 1 
            ? memory.dates[0]
            : `${memory.dates[0]} ~ ${memory.dates[memory.dates.length - 1]}`;
        
        return `
            <div class="memory-card">
                <div class="memory-
