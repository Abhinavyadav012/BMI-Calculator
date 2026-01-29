document.addEventListener('DOMContentLoaded', () => {
    // ---- State ----
    let currentUnit = 'metric'; // 'metric' or 'imperial'

    // ---- Elements ----
    const btnMetric = document.getElementById('btn-metric');
    const btnImperial = document.getElementById('btn-imperial');
    const metricInputs = document.getElementById('metric-inputs');
    const imperialInputs = document.getElementById('imperial-inputs');
    const form = document.getElementById('bmi-form');

    // Result Elements
    const resultPanel = document.getElementById('result-panel');
    const statusBadge = document.getElementById('status-badge');
    const bmiScoreObj = document.getElementById('bmi-score');
    const meterIndicator = document.getElementById('meter-indicator');
    const valRange = document.getElementById('val-range');
    const valUnit = document.getElementById('val-unit');

    // ---- Event Listeners ----

    // Toggle Unit: Metric
    btnMetric.addEventListener('click', () => {
        setUnit('metric');
    });

    // Toggle Unit: Imperial
    btnImperial.addEventListener('click', () => {
        setUnit('imperial');
    });

    // Handle Calculation
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        calculateBMI();
    });

    // ---- Functions ----

    function setUnit(unit) {
        currentUnit = unit;
        
        if (unit === 'metric') {
            btnMetric.classList.add('active');
            btnImperial.classList.remove('active');
            metricInputs.classList.remove('hidden');
            imperialInputs.classList.add('hidden');
            
            // Toggle Required Attributes for Validation
            setRequired(metricInputs, true);
            setRequired(imperialInputs, false);
        } else {
            btnImperial.classList.add('active');
            btnMetric.classList.remove('active');
            imperialInputs.classList.remove('hidden');
            metricInputs.classList.add('hidden');
            
             // Toggle Required Attributes for Validation
             setRequired(metricInputs, false);
             setRequired(imperialInputs, true);
        }

        // Hide result when switching to avoid confusion
        resultPanel.classList.remove('show');
    }

    function setRequired(container, isRequired) {
        const inputs = container.querySelectorAll('input');
        inputs.forEach(input => {
            if (isRequired) input.setAttribute('required', '');
            else input.removeAttribute('required');
        });
    }

    function calculateBMI() {
        let bmi = 0;
        let heightM = 0;

        if (currentUnit === 'metric') {
            // Get inputs
            const h = parseFloat(document.getElementById('in-height-cm').value);
            const w = parseFloat(document.getElementById('in-weight-kg').value);

            if (isNaN(h) || isNaN(w) || h <= 0 || w <= 0) return;

            heightM = h / 100;
            bmi = w / (heightM * heightM);

        } else {
            // Get inputs
            const ft = parseFloat(document.getElementById('in-height-ft').value);
            const inc = parseFloat(document.getElementById('in-height-in').value) || 0;
            const lbs = parseFloat(document.getElementById('in-weight-lbs').value);

            if (isNaN(ft) || isNaN(lbs) || ft <= 0 || lbs <= 0) return;

            const totalInches = (ft * 12) + inc;
            heightM = totalInches * 0.0254; // convert inches to meters
            const weightKg = lbs * 0.453592; // convert lbs to kg

            bmi = weightKg / (heightM * heightM);
        }

        displayResults(bmi, heightM);
    }

    function displayResults(bmi, heightM) {
        // Round BMI
        const finalBMI = parseFloat(bmi.toFixed(1));

        // 1. Update Score
        bmiScoreObj.textContent = finalBMI;

        // 2. Determine Category
        const category = getCategory(finalBMI);
        
        // Update Badge Text and Color
        statusBadge.textContent = category.text;
        statusBadge.className = 'bmi-status'; // reset
        statusBadge.classList.add(category.class);

        // Update Score Color
        bmiScoreObj.style.color = category.color;

        // 3. Update Meter
        const pos = getIndicatorPos(finalBMI);
        meterIndicator.style.left = `${pos}%`;

        // 4. Update Ideal Weight Info
        valRange.textContent = getIdealWeightRange(heightM);
        valUnit.textContent = currentUnit.charAt(0).toUpperCase() + currentUnit.slice(1);

        // 5. Update Diet Suggestions
        const dietSection = document.getElementById('diet-suggestions');
        dietSection.innerHTML = getDietSuggestion(category.text, category.color);
        dietSection.style.display = 'block';

        // Show Panel
        resultPanel.classList.add('show');
    }

    function getCategory(bmi) {
        if (bmi < 18.5) return { text: 'Underweight', class: 'badge-warning', color: 'var(--warning)' };
        if (bmi < 25) return { text: 'Normal Weight', class: 'badge-normal', color: 'var(--success)' };
        if (bmi < 30) return { text: 'Overweight', class: 'badge-warning', color: 'var(--warning)' };
        return { text: 'Obese', class: 'badge-danger', color: 'var(--danger)' };
    }

    function getIndicatorPos(bmi) {
        // Map BMI 15 -> 40 to 0% -> 100%
        const min = 15;
        const max = 40;
        let percentage = ((bmi - min) / (max - min)) * 100;
        
        // Clamp between 0 and 100
        return Math.min(Math.max(percentage, 0), 100);
    }

    function getIdealWeightRange(heightM) {
        const minKg = 18.5 * (heightM * heightM);
        const maxKg = 24.9 * (heightM * heightM);

        if (currentUnit === 'metric') {
            return `${minKg.toFixed(1)} - ${maxKg.toFixed(1)} kg`;
        } else {
            const minLbs = minKg * 2.20462;
            const maxLbs = maxKg * 2.20462;
            return `${minLbs.toFixed(0)} - ${maxLbs.toFixed(0)} lbs`;
        }
    }

    function getDietSuggestion(categoryText, color) {
        let title = '';
        let text = '';

        switch(categoryText) {
            case 'Underweight':
                title = 'Nutrition Tips for Gaining Weight';
                text = 'Your BMI indicates you are underweight. To reach a healthy weight, focus on nutrient-rich foods rather than empty calories. Include healthy fats (avocados, nuts, olive oil), lean proteins, and complex carbohydrates (whole grains) in your diet. Try eating frequent, smaller meals and adding protein smoothies.';
                break;
            case 'Normal Weight':
                title = 'Maintenance Tips';
                text = 'Excellent! Your weight is in the healthy range. To maintain this, keep following a balanced diet rich in fruits, vegetables, whole grains, and lean proteins. Consistency is key—stay active and hydrated to keep your body functioning optimally.';
                break;
            case 'Overweight':
                title = 'Healthy Habits for Weight Management';
                text = 'Your BMI is slightly above the ideal range. Small changes can make a big difference. Try slightly reducing portion sizes and limiting sugary snacks and refined carbs. Increase your intake of fiber-rich vegetables and aim for 30 minutes of moderate activity daily.';
                break;
            case 'Obese':
                title = 'Guidelines for Healthy Weight Loss';
                text = 'Your BMI indicates obesity, which may increase health risks. Focus on whole, unprocessed foods like vegetables, lean meats, and legumes. Avoid sugary drinks and processed snacks. We strongly recommend consulting a healthcare provider or nutritionist for a personalized plan.';
                break;
        }

        return `
            <div style="border-left: 4px solid ${color}; padding-left: 12px;">
                <div class="diet-title">${title}</div>
                <div class="diet-text">${text}</div>
            </div>
        `;
    }

    // Initialize
    setUnit('metric');
});
