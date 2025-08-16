document.addEventListener('DOMContentLoaded', () => {
    console.log("🎯 Voice Agent script loaded");

    const recordButton = document.getElementById('record-btn');
    const statusText = document.getElementById('status-text');
    const messagesDiv = document.getElementById('messages');

    let recorder;
    let audioChunks = [];
    let isRecording = false;
    let isPlaying = false;

    // --- Session ID (unique per chat) ---
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id') || `session-${Math.random().toString(36).substr(2, 9)}`;
    window.history.pushState({}, '', `?session_id=${sessionId}`);

    // --- Chat Message UI ---
    function addMessage(text, isUser = false) {
        const bubble = document.createElement('div');
        bubble.classList.add(isUser ? 'user-message' : 'agent-message');
        bubble.textContent = isUser ? `You: ${text}` : `Agent: ${text}`;
        messagesDiv.appendChild(bubble);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    function setStatus(text, canRecord = true) {
        statusText.textContent = text;
        recordButton.disabled = !canRecord || isPlaying;
    }

    // --- Audio Playback ---
    function playAudio(audioUrl) {
        if (!audioUrl) {
            setStatus("⚠️ No audio received", true);
            return;
        }
        const audio = new Audio(audioUrl);
        isPlaying = true;
        setStatus("🔊 Agent is speaking...");
        
        audio.onended = () => {
            isPlaying = false;
            setStatus("🎤 Hold the mic to speak", true);
            // 🔁 Auto restart recording after agent speaks
            startRecording();
        };
        
        audio.onerror = () => {
            isPlaying = false;
            setStatus("⚠️ Error playing audio", true);
        };

        audio.play();
    }

    // --- Recording Logic ---


function startRecording() {
    if (isRecording || isPlaying) return;

    isRecording = true;
    audioChunks = [];
    setStatus("🎙️ Listening...", false);

    navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
            recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });

            recorder.ondataavailable = e => {
                if (e.data && e.data.size > 0) {
                    audioChunks.push(e.data);
                }
            };

            recorder.onstop = () => {
                console.log("📦 Stopped & processing audio chunks");
                processAudio(new Blob(audioChunks, { type: 'audio/webm' }));

                // ✅ Stop all tracks to free mic
                stream.getTracks().forEach(track => track.stop());
                isRecording = false;
            };

            recorder.start();
            console.log("✅ Recording started");
        })
        .catch(err => {
            console.error("Mic access error:", err);
            setStatus("❌ Mic permission denied", true);
            isRecording = false;
        });
}

function stopRecording() {
    console.log("Attempting to stop recording...");
    if (recorder && recorder.state === 'recording') {
        console.log("🛑 Stopping recording...");
        recorder.stop();
        setStatus("⏳ Processing...", false);
    } else {
        console.warn("⚠️ Tried to stop but recorder not active");
    }
}

    // --- Send Audio to Backend ---
    async function processAudio() {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const formData = new FormData();
        formData.append('file', audioBlob, 'audio.webm');

        try {
            const response = await fetch(`/agent/chat/${sessionId}`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

            const data = await response.json();

            if (data.transcription) addMessage(data.transcription, true);
            if (data.llmResponse) addMessage(data.llmResponse, false);
            if (data.audioFile) playAudio(data.audioFile);

        } catch (err) {
            console.error("Processing error:", err);
            setStatus("❌ Error getting AI response", true);
        }
    }

    // --- Event Listeners ---
// Toggle recording on click
    recordButton.addEventListener("click", () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    });

    recordButton.addEventListener('touchstart', startRecording); // for mobile
    recordButton.addEventListener('touchend', stopRecording);

    // --- Init ---
    setStatus("🎤 Hold the mic to speak", true);
    addMessage("Hello! I'm your AI voice agent. Hold the microphone button to speak.", false);

    // Debug hooks
    window.startRecording = startRecording;
    window.stopRecording = stopRecording;
});
