document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const recordForm = document.getElementById('record-form');
  const recordDateInput = document.getElementById('record-date');
  const recordWeightInput = document.getElementById('record-weight');
  const mealBreakfastInput = document.getElementById('meal-breakfast');
  const mealLunchInput = document.getElementById('meal-lunch');
  const mealDinnerInput = document.getElementById('meal-dinner');
  
  const btnToday = document.getElementById('btn-today');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  
  const historyList = document.getElementById('history-list');
  const historyCount = document.getElementById('history-count');
  const historyEmpty = document.getElementById('history-empty');
  
  const weightChart = document.getElementById('weight-chart');
  const chartPlaceholder = document.getElementById('chart-placeholder');

  // Application State
  let dietData = {};

  // Initialize App
  init();

  function init() {
    loadData();
    setupEventListeners();
    setToday();
    updateUI();
  }

  // Load data from localStorage
  function loadData() {
    try {
      const saved = localStorage.getItem('diet_nutri_data');
      dietData = saved ? JSON.parse(saved) : {};
    } catch (e) {
      console.error('로컬스토리지 데이터를 불러오는 중 오류가 발생했습니다:', e);
      dietData = {};
    }
  }

  // Save data to localStorage
  function saveData() {
    try {
      localStorage.setItem('diet_nutri_data', JSON.stringify(dietData));
    } catch (e) {
      console.error('로컬스토리지에 데이터를 저장하는 중 오류가 발생했습니다:', e);
      showToast('저장 공간이 부족하거나 보안 설정으로 인해 저장할 수 없습니다.', 'error');
    }
  }

  // Event Listeners setup
  function setupEventListeners() {
    // Date Change Event
    recordDateInput.addEventListener('change', (e) => {
      loadRecordForDate(e.target.value);
    });

    // Form Submit Event
    recordForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveRecord();
    });

    // Today Button Click
    btnToday.addEventListener('click', () => {
      setToday();
      // Add dynamic bounce effect to the button
      btnToday.classList.add('active');
      setTimeout(() => btnToday.classList.remove('active'), 200);
    });
  }

  // Helper: Get local date string YYYY-MM-DD
  function getLocalDateString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Set selected date to Today
  function setToday() {
    const todayStr = getLocalDateString();
    recordDateInput.value = todayStr;
    loadRecordForDate(todayStr);
  }

  // Load record of a specific date to form inputs
  function loadRecordForDate(dateStr) {
    if (dietData[dateStr]) {
      const record = dietData[dateStr];
      recordWeightInput.value = record.weight || '';
      mealBreakfastInput.value = record.breakfast || '';
      mealLunchInput.value = record.lunch || '';
      mealDinnerInput.value = record.dinner || '';
    } else {
      // Clear form inputs but keep the date
      recordWeightInput.value = '';
      mealBreakfastInput.value = '';
      mealLunchInput.value = '';
      mealDinnerInput.value = '';
    }
  }

  // Save current form inputs to state and local storage
  function saveRecord() {
    const date = recordDateInput.value;
    const weight = parseFloat(recordWeightInput.value);
    const breakfast = mealBreakfastInput.value.trim();
    const lunch = mealLunchInput.value.trim();
    const dinner = mealDinnerInput.value.trim();

    if (!date) {
      showToast('날짜를 선택해 주세요.');
      return;
    }
    
    if (isNaN(weight) || weight <= 0) {
      showToast('올바른 몸무게를 입력해 주세요.');
      return;
    }

    // Update state
    dietData[date] = {
      weight: weight,
      breakfast: breakfast,
      lunch: lunch,
      dinner: dinner
    };

    saveData();
    updateUI();
    showToast('기록이 성공적으로 저장되었습니다!');
  }

  // Update both History List and SVG Chart UI
  function updateUI() {
    updateHistoryList();
    renderWeightChart();
  }

  // Toast message helper
  function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    
    // Theme matching toast style
    if (type === 'error') {
      toast.style.background = 'rgba(239, 68, 68, 0.9)';
      toast.style.boxShadow = '0 10px 25px rgba(239, 68, 68, 0.3)';
    } else {
      toast.style.background = 'rgba(16, 185, 129, 0.9)';
      toast.style.boxShadow = '0 10px 25px rgba(16, 185, 129, 0.3)';
    }

    toast.classList.remove('hidden');
    // Force reflow for animation
    void toast.offsetWidth;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.classList.add('hidden');
      }, 400); // matching CSS transition
    }, 2500);
  }

  // Format date to: 2026년 6월 18일 (목)
  function formatKoreanDate(dateStr) {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const date = d.getDate();
    const day = weekdays[d.getDay()];
    
    return `${year}년 ${month}월 ${date}일 (${day})`;
  }

  // Short format for chart: 06.18
  function formatShortDate(dateStr) {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[1]}.${parts[2]}`;
    }
    return dateStr;
  }

  // Populate History list
  function updateHistoryList() {
    // Sort dates descending
    const sortedDates = Object.keys(dietData).sort((a, b) => b.localeCompare(a));
    historyCount.textContent = `${sortedDates.length}건`;

    if (sortedDates.length === 0) {
      historyEmpty.classList.remove('hidden');
      historyList.classList.add('hidden');
      return;
    }

    historyEmpty.classList.add('hidden');
    historyList.classList.remove('hidden');
    historyList.innerHTML = '';

    sortedDates.forEach(dateStr => {
      const record = dietData[dateStr];
      const li = document.createElement('li');
      li.className = 'history-item';
      li.dataset.date = dateStr;

      // Check if meal is logged
      const bMeal = record.breakfast ? record.breakfast : '';
      const lMeal = record.lunch ? record.lunch : '';
      const dMeal = record.dinner ? record.dinner : '';

      li.innerHTML = `
        <div class="history-item-header">
          <div class="item-date">
            <i class="fa-regular fa-calendar-check"></i>
            ${formatKoreanDate(dateStr)}
          </div>
          <div class="item-weight">
            ${record.weight ? `${record.weight.toFixed(1)}<span>kg</span>` : '-'}
          </div>
        </div>
        <div class="item-meals">
          <div class="item-meal-row">
            <span class="meal-label b">아침</span>
            <span class="meal-desc ${!bMeal ? 'empty' : ''}">${bMeal || '기록 없음'}</span>
          </div>
          <div class="item-meal-row">
            <span class="meal-label l">점심</span>
            <span class="meal-desc ${!lMeal ? 'empty' : ''}">${lMeal || '기록 없음'}</span>
          </div>
          <div class="item-meal-row">
            <span class="meal-label d">저녁</span>
            <span class="meal-desc ${!dMeal ? 'empty' : ''}">${dMeal || '기록 없음'}</span>
          </div>
        </div>
      `;

      // Select item on click
      li.addEventListener('click', () => {
        recordDateInput.value = dateStr;
        loadRecordForDate(dateStr);
        // Scroll to form on mobile view
        if (window.innerWidth <= 900) {
          recordForm.scrollIntoView({ behavior: 'smooth' });
        }
        
        // Brief highlight effect on selected record form
        const formCard = document.querySelector('.form-section .glass-card');
        formCard.style.borderColor = 'rgba(99, 102, 241, 0.8)';
        formCard.style.boxShadow = '0 0 20px rgba(99, 102, 241, 0.4)';
        setTimeout(() => {
          formCard.style.borderColor = '';
          formCard.style.boxShadow = '';
        }, 1000);
      });

      historyList.appendChild(li);
    });
  }

  // Draw SVG Weight Chart for the last 7 entries
  function renderWeightChart() {
    // Find all entries with weight, sorted ascending by date
    const weightEntries = Object.keys(dietData)
      .filter(date => dietData[date] && typeof dietData[date].weight === 'number' && !isNaN(dietData[date].weight))
      .sort((a, b) => a.localeCompare(b))
      .map(date => ({
        date: date,
        weight: dietData[date].weight
      }));

    // Take the last 7 entries
    const chartData = weightEntries.slice(-7);

    // Needs at least 2 entries to make a line
    if (chartData.length < 2) {
      weightChart.classList.add('hidden');
      chartPlaceholder.classList.remove('hidden');
      return;
    }

    weightChart.classList.remove('hidden');
    chartPlaceholder.classList.add('hidden');

    // Calculate Y scale bounds
    const weights = chartData.map(d => d.weight);
    const maxWeight = Math.max(...weights);
    const minWeight = Math.min(...weights);
    
    // Add offset for top/bottom margins
    let yMax = maxWeight + 1.0;
    let yMin = Math.max(0, minWeight - 1.0);
    
    if (yMax === yMin) {
      yMax += 2.0;
      yMin = Math.max(0, yMin - 2.0);
    }

    const chartWidth = 500;
    const chartHeight = 220;
    const paddingLeft = 50;
    const paddingRight = 40;
    const paddingTop = 40;
    const paddingBottom = 40;

    const graphWidth = chartWidth - paddingLeft - paddingRight;
    const graphHeight = chartHeight - paddingTop - paddingBottom;

    // SVG rendering
    let svgContent = `
      <!-- Gradients -->
      <defs>
        <linearGradient id="chart-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#818cf8" />
          <stop offset="100%" stop-color="#c084fc" />
        </linearGradient>
        <linearGradient id="area-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#818cf8" stop-opacity="0.35" />
          <stop offset="100%" stop-color="#818cf8" stop-opacity="0.0" />
        </linearGradient>
      </defs>
    `;

    // Draw Grid Lines (horizontal)
    const gridCount = 3;
    for (let i = 0; i < gridCount; i++) {
      const val = yMax - ((yMax - yMin) / (gridCount - 1)) * i;
      const y = paddingTop + (graphHeight / (gridCount - 1)) * i;
      
      svgContent += `
        <line x1="${paddingLeft}" y1="${y}" x2="${chartWidth - paddingRight}" y2="${y}" class="chart-grid-line" />
        <text x="${paddingLeft - 10}" y="${y + 4}" class="chart-axis-text" text-anchor="end">${val.toFixed(1)} kg</text>
      `;
    }

    // Calculate points coordinates
    const points = chartData.map((d, index) => {
      const x = paddingLeft + (graphWidth / (chartData.length - 1)) * index;
      const y = paddingTop + graphHeight - ((d.weight - yMin) / (yMax - yMin)) * graphHeight;
      return { x, y, weight: d.weight, date: d.date };
    });

    // Draw Area under the line
    let areaPath = `M ${points[0].x} ${chartHeight - paddingBottom}`;
    points.forEach(p => {
      areaPath += ` L ${p.x} ${p.y}`;
    });
    areaPath += ` L ${points[points.length - 1].x} ${chartHeight - paddingBottom} Z`;
    
    svgContent += `<path d="${areaPath}" class="chart-area" />`;

    // Draw Line path
    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      // Linear connecting line
      linePath += ` L ${points[i].x} ${points[i].y}`;
    }
    svgContent += `<path d="${linePath}" class="chart-line" />`;

    // Draw Points & Labels
    points.forEach(p => {
      svgContent += `
        <g class="chart-point-group" onclick="document.getElementById('record-date').value='${p.date}'; document.getElementById('record-date').dispatchEvent(new Event('change'));">
          <circle cx="${p.x}" cy="${p.y}" r="7" class="chart-point-outer" />
          <circle cx="${p.x}" cy="${p.y}" r="4.5" class="chart-point-inner" />
          <text x="${p.x}" y="${p.y - 12}" class="chart-value-text">${p.weight.toFixed(1)}</text>
          <text x="${p.x}" y="${chartHeight - paddingBottom + 18}" class="chart-date-text">${formatShortDate(p.date)}</text>
        </g>
      `;
    });

    weightChart.innerHTML = svgContent;
  }
});
