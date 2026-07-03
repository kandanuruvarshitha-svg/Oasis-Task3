document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements - App Inputs & Actions
    const tempInput = document.getElementById('temp-input');
    const tempInputWrapper = document.getElementById('temp-input-wrapper');
    const validationErrorMsg = document.getElementById('validation-error-msg');
    const segmentBtns = document.querySelectorAll('.segment-btn');
    const btnConvert = document.getElementById('btn-convert-action');
    const btnClearHistory = document.getElementById('btn-clear-history');
    
    // DOM Elements - App Outputs
    const resultCard = document.getElementById('result-card-display');
    const primaryResultVal = document.getElementById('primary-result-val');
    const primaryResultLbl = document.getElementById('primary-result-lbl');
    const secondaryResultsList = document.getElementById('secondary-results-list');
    const resultDynamicIcon = document.getElementById('result-dynamic-icon');
    const historyItemsContainer = document.getElementById('history-items-container');
    const historyEmpty = document.getElementById('history-empty');

    // App State
    let currentSourceUnit = 'C'; // Default to Celsius
    let conversionHistory = [];

    /* ----------------------------------
       1. UNIT SELECTOR ACTION
    ------------------------------------- */
    segmentBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            segmentBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-checked', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-checked', 'true');
            currentSourceUnit = btn.getAttribute('data-unit');
            
            // Re-validate in case user wants to convert a previously typed number in a new unit
            validateInput(tempInput.value);
        });
    });

    /* ----------------------------------
       2. INPUT VALIDATION
    ------------------------------------- */
    function validateInput(value) {
        const trimmed = value.trim();
        
        if (trimmed === '') {
            clearValidationError();
            return false;
        }

        const numericVal = Number(trimmed);
        if (isNaN(numericVal)) {
            showValidationError('Please enter a valid number');
            return false;
        }

        // Absolute zero limit checks
        if (currentSourceUnit === 'C' && numericVal < -273.15) {
            showValidationError('Below absolute zero (-273.15°C)');
            return false;
        } else if (currentSourceUnit === 'F' && numericVal < -459.67) {
            showValidationError('Below absolute zero (-459.67°F)');
            return false;
        } else if (currentSourceUnit === 'K' && numericVal < 0) {
            showValidationError('Kelvin cannot be negative (< 0 K)');
            return false;
        }

        clearValidationError();
        return true;
    }

    function showValidationError(message) {
        tempInput.setAttribute('aria-invalid', 'true');
        validationErrorMsg.innerHTML = `
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span>${message}</span>
        `;
        validationErrorMsg.classList.add('visible');
    }

    function clearValidationError() {
        tempInput.setAttribute('aria-invalid', 'false');
        validationErrorMsg.classList.remove('visible');
    }

    // Real-time input validation on keystrokes
    tempInput.addEventListener('input', (e) => {
        validateInput(e.target.value);
    });

    /* ----------------------------------
       3. TEMPERATURE CONVERSION LOGIC
    ------------------------------------- */
    function convertTemperature(value, sourceUnit) {
        const val = parseFloat(value);
        let celsius, fahrenheit, kelvin;

        if (sourceUnit === 'C') {
            celsius = val;
            fahrenheit = (val * 9/5) + 32;
            kelvin = val + 273.15;
        } else if (sourceUnit === 'F') {
            celsius = (val - 32) * 5/9;
            fahrenheit = val;
            kelvin = (val - 32) * 5/9 + 273.15;
        } else if (sourceUnit === 'K') {
            celsius = val - 273.15;
            fahrenheit = (val - 273.15) * 9/5 + 32;
            kelvin = val;
        }

        return {
            C: { val: parseFloat(celsius.toFixed(2)), name: 'Celsius', sym: '°C' },
            F: { val: parseFloat(fahrenheit.toFixed(2)), name: 'Fahrenheit', sym: '°F' },
            K: { val: parseFloat(kelvin.toFixed(2)), name: 'Kelvin', sym: 'K' }
        };
    }

    function getResultIconHTML(celsiusValue) {
        // Cold style
        if (celsiusValue <= 10) {
            return {
                theme: 'cold',
                svg: `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="12" y1="2" x2="12" y2="22"/>
                    <line x1="12" y1="12" x2="4" y2="4"/>
                    <line x1="12" y1="12" x2="20" y2="4"/>
                    <line x1="12" y1="12" x2="4" y2="20"/>
                    <line x1="12" y1="12" x2="20" y2="20"/>
                    <line x1="12" y1="12" x2="2" y2="12"/>
                    <line x1="12" y1="12" x2="22" y2="12"/>
                </svg>`
            };
        } 
        // Hot style
        else if (celsiusValue >= 32) {
            return {
                theme: 'hot',
                svg: `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
                </svg>`
            };
        } 
        // Warm style
        else {
            return {
                theme: 'warm',
                svg: `
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="4"/>
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
                </svg>`
            };
        }
    }

    /* ----------------------------------
       4. PERFORM CONVERSION & UPDATE UI
    ------------------------------------- */
    function performConversion() {
        const inputVal = tempInput.value;
        
        if (inputVal.trim() === '') {
            showValidationError('Please enter a temperature');
            return;
        }

        if (!validateInput(inputVal)) {
            return;
        }

        const numericVal = parseFloat(inputVal.trim());
        const results = convertTemperature(numericVal, currentSourceUnit);
        
        // Primary target defaults (F for source C, C for source F or K)
        let primaryUnitKey = 'F';
        if (currentSourceUnit === 'F') primaryUnitKey = 'C';
        if (currentSourceUnit === 'K') primaryUnitKey = 'C';

        const primaryResult = results[primaryUnitKey];
        
        // Primary result details
        primaryResultVal.textContent = `${primaryResult.val}${primaryResult.sym}`;
        primaryResultLbl.textContent = primaryResult.name;

        // Render secondary conversions
        secondaryResultsList.innerHTML = '';
        Object.keys(results).forEach(key => {
            if (key !== primaryUnitKey) {
                const res = results[key];
                const card = document.createElement('div');
                card.className = 'secondary-item';
                card.innerHTML = `
                    <span class="secondary-val">${res.val}${res.sym}</span>
                    <span class="secondary-lbl">${res.name}</span>
                `;
                secondaryResultsList.appendChild(card);
            }
        });

        // Set weather status icon
        const cVal = results['C'].val;
        const iconData = getResultIconHTML(cVal);
        resultDynamicIcon.className = `result-icon-wrapper ${iconData.theme}`;
        resultDynamicIcon.innerHTML = iconData.svg;

        // Show completed output card
        resultCard.classList.remove('hidden');

        // Add history log entry
        addHistoryItem(numericVal, currentSourceUnit, primaryResult.val, primaryUnitKey);
    }

    // Convert Click Event
    btnConvert.addEventListener('click', performConversion);

    // Convert Enter Key Event
    tempInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            performConversion();
        }
    });

    /* ----------------------------------
       5. CONVERSION HISTORY LOGIC
    ------------------------------------- */
    function addHistoryItem(sourceVal, sourceUnit, destVal, destUnit) {
        const item = {
            id: Date.now(),
            sourceText: `${sourceVal}°${sourceUnit === 'K' ? '' : '°'}${sourceUnit}`,
            destText: `${destVal}°${destUnit === 'K' ? '' : '°'}${destUnit}`,
            rawValue: sourceVal,
            rawUnit: sourceUnit,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        if (sourceUnit === 'K') item.sourceText = `${sourceVal}K`;
        if (destUnit === 'K') item.destText = `${destVal}K`;

        conversionHistory.unshift(item);
        
        if (conversionHistory.length > 5) {
            conversionHistory.pop();
        }

        renderHistory();
    }

    function renderHistory() {
        if (conversionHistory.length === 0) {
            historyEmpty.style.display = 'flex';
            const items = historyItemsContainer.querySelectorAll('.history-item');
            items.forEach(el => el.remove());
            return;
        }

        historyEmpty.style.display = 'none';
        
        const oldItems = historyItemsContainer.querySelectorAll('.history-item');
        oldItems.forEach(el => el.remove());

        conversionHistory.forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.setAttribute('role', 'button');
            div.setAttribute('tabindex', '0');
            div.setAttribute('aria-label', `Recall conversion: ${item.sourceText} to ${item.destText}`);
            div.innerHTML = `
                <span class="history-conv">
                    <span>${item.sourceText}</span>
                    <span class="history-arrow">→</span>
                    <span>${item.destText}</span>
                </span>
                <span class="history-timestamp">${item.timestamp}</span>
            `;

            // Click / Enter / Space listener to restore parameters
            div.addEventListener('click', () => {
                recallHistory(item);
            });

            div.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    recallHistory(item);
                }
            });

            historyItemsContainer.appendChild(div);
        });
    }

    function recallHistory(item) {
        tempInput.value = item.rawValue;
        currentSourceUnit = item.rawUnit;
        
        segmentBtns.forEach(btn => {
            const unit = btn.getAttribute('data-unit');
            if (unit === currentSourceUnit) {
                btn.classList.add('active');
                btn.setAttribute('aria-checked', 'true');
            } else {
                btn.classList.remove('active');
                btn.setAttribute('aria-checked', 'false');
            }
        });

        clearValidationError();
        performConversion();
    }

    // Clear History Event
    btnClearHistory.addEventListener('click', () => {
        conversionHistory = [];
        renderHistory();
    });

    /* ----------------------------------
       6. FOCUS ACTIONS
    ------------------------------------- */
    tempInput.addEventListener('focus', () => {
        tempInputWrapper.classList.add('focused');
    });
    
    tempInput.addEventListener('blur', () => {
        tempInputWrapper.classList.remove('focused');
    });
});
