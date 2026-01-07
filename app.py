from flask import Flask, request, render_template, jsonify
from utils import get_gemini_response, input_pdf_text
import os

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze():
    if 'resume' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['resume']
    job_description = request.form.get('job_description')
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    if file and job_description:
        try:
            pdf_content = input_pdf_text(file)
            
            input_prompt = """
            Act as a skilled or very experienced ATS (Application Tracking System) with a deep understanding of tech field, software engineering, data science, data analyst
            and big data engineer. Your task is to evaluate the resume based on the given job description.
            You must consider the job market is very competitive and you should provide best assistance for improving the resumes. 
            Assign the percentage Matching based on Jd and
            the missing keywords with high accuracy
            resume: {pdf_content}
            description: {job_description}

            I want the response in one single string having the structure
            {{"JD Match": "%", "MissingKeywords": [], "Profile Summary": ""}}
            """
            
            response = get_gemini_response(input_prompt, pdf_content, job_description)
            
            # Basic cleanup if the model returns markdown code blocks
            clean_response = response.replace("```json", "").replace("```", "")
            
            return jsonify({'response': clean_response})
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500

    return jsonify({'error': 'Something went wrong'}), 500

if __name__ == '__main__':
    app.run(debug=True)
