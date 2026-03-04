from flask import Flask, render_template, request, jsonify
import google.generativeai as genai
import os 
from dotenv import load_dotenv

app = Flask(__name__)
load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    raise ValueError("GOOGLE_API_KEY not found")

genai.configure(api_key=api_key)

model = genai.GenerativeModel(model_name="gemini-2.5-flash")
# model = genai.GenerativeModel("models/gemini-2.5-flash")

conversation_history = []

def voice_assistance(user_input):
    global conversation_history
                                    
    prompt = f"""
    You are a helpful AI assistant.
    User asked: {user_input}
    Provide a clear and concise answer.
    """
    try:
        response = model.generate_content(prompt)
        ai_text = response.text
    except Exception:
        ai_text = "Sorry, something went wrong."

    conversation_history.append({
        "user": user_input,
        "ai": ai_text
    })

    return ai_text
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/process_voice', methods=['POST'])
def process_voice():
    user_input = request.json.get("user_input")
    response = voice_assistance(user_input)
    return jsonify({
        "response": response,
        "conversation_history": conversation_history
    })

if __name__ == '__main__':
    app.run(debug=True)
