const startRecordBtn = document.getElementById('start-record-btn');
const responseText = document.getElementById('response-text');
const conversationHistory = document.getElementById('conversation-history');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
    alert("Speech Recognition not supported. Please use Google Chrome.");
} else {

    const recognition = new SpeechRecognition();

    recognition.onstart = function () {
        responseText.innerHTML = "Listening...";
    };

    recognition.onspeechend = function () {
        recognition.stop();
    };

    recognition.onresult = function (event) {
        const userInput = event.results[0][0].transcript;
        responseText.innerHTML = `You: ${userInput}`;

        fetch('/process_voice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ user_input: userInput })
        })
        .then(response => response.json())
        .then(data => {
            const aiResponse = data.response;
            responseText.innerHTML = `AI: ${aiResponse}`;

            updateConversationHistory(data.conversation_history);
            speak(aiResponse);
        })
        .catch(() => {
            responseText.innerHTML = "Error processing request.";
        });
    };

    startRecordBtn.addEventListener('click', () => {
        recognition.start();
    });
}

function updateConversationHistory(history) {
    conversationHistory.innerHTML = "";

    history.forEach(entry => {
        const div = document.createElement('div');
        div.classList.add('history-entry');
        div.innerHTML = `<strong>You:</strong> ${entry.user}<br>
                         <strong>AI:</strong> ${entry.ai}`;
        conversationHistory.appendChild(div);
    });
}

function speak(text) {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    synth.speak(utterance);
}