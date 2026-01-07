document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('analyzeForm');
    const resumeInput = document.getElementById('resume');
    const dropZone = document.getElementById('dropZone');
    const fileNameDisplay = document.getElementById('fileName');
    const submitBtn = document.getElementById('submitBtn');
    const loader = document.querySelector('.loader');
    const btnText = document.querySelector('.btn-text');
    const resultsSection = document.getElementById('resultsSection');
    
    // Drag and Drop Logic
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });

    function highlight(e) {
        dropZone.classList.add('dragover');
    }

    function unhighlight(e) {
        dropZone.classList.remove('dragover');
    }

    dropZone.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }

    // Browse click trigger
    dropZone.addEventListener('click', () => {
        resumeInput.click();
    });

    resumeInput.addEventListener('change', function() {
        handleFiles(this.files);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            if (file.type === 'application/pdf') {
                resumeInput.files = files; // Assign dropped files to input
                fileNameDisplay.textContent = `Selected: ${file.name}`;
            } else {
                alert('Please upload a PDF file.');
            }
        }
    }

    // Form Submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Reset UI
        resultsSection.classList.add('hidden');
        submitBtn.disabled = true;
        loader.classList.remove('hidden');
        btnText.textContent = 'Analyzing...';
        
        const formData = new FormData(form);

        try {
            const response = await fetch('/analyze', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                displayResults(data.response);
            } else {
                alert(data.error || 'An error occurred during analysis');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to connect to the server');
        } finally {
            submitBtn.disabled = false;
            loader.classList.add('hidden');
            btnText.textContent = 'Analyze Resume';
        }
    });

    function displayResults(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            
            // Show results section
            resultsSection.classList.remove('hidden');
            
            // Animate Score
            const rawPercentage = data['JD Match'] || '0%';
            const percentage = parseInt(rawPercentage.replace('%', ''));
            const circle = document.getElementById('scoreCircle');
            const circumference = 440; // 2 * pi * 70
            const offset = circumference - (percentage / 100) * circumference;
            
            document.getElementById('matchPercentage').textContent = `${percentage}%`;
            
            // Reset stroke for animation
            circle.style.strokeDashoffset = circumference;
            // Trigger reflow
            void circle.offsetWidth;
            circle.style.strokeDashoffset = offset;
            
            // Color coding based on score
            if (percentage >= 80) circle.style.stroke = '#10b981'; // Green
            else if (percentage >= 50) circle.style.stroke = '#f59e0b'; // Orange
            else circle.style.stroke = '#ef4444'; // Red

            // Missing Keywords
            const keywordsList = document.getElementById('missingKeywordsList');
            keywordsList.innerHTML = '';
            
            const keywords = data['MissingKeywords'] || [];
            if (keywords.length === 0) {
                keywordsList.innerHTML = '<li>None! good job.</li>';
            } else {
                keywords.forEach(keyword => {
                    const li = document.createElement('li');
                    li.textContent = keyword;
                    keywordsList.appendChild(li);
                });
            }

            // Summary
            const summary = document.getElementById('Profile Summary') || data['Profile Summary'] || 'No summary provided.';
            document.getElementById('profileSummary').textContent = summary;
            
            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth' });

        } catch (e) {
            console.error("Parsing error", e);
            alert("Received invalid data format from AI. check console.");
        }
    }
});
