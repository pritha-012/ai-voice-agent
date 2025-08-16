🎙️ Conversational Voice Agent
This project is a full-stack, voice-enabled conversational AI assistant. It allows users to interact with an AI model using their voice, receive a transcribed text response, and hear the AI's answer spoken back to them. The application is built with a FastAPI backend and a JavaScript frontend, demonstrating a complete, end-to-end voice-to-AI pipeline.

✨ Key Features
🎤 Voice Input: Record and send audio directly from the browser using a simple push-to-talk interface.

📝 Speech-to-Text Transcription: A backend service processes the audio and accurately transcribes it into text.

🤖 AI Integration: The transcribed text is sent to the Gemini API to generate an intelligent and conversational response.

🗣️ Text-to-Speech Output: The AI's text response is converted back into an audio file, which is played back to the user.

💬 Real-Time Chat Log: The conversation is displayed in a dynamic chat log, providing a visual record of the interaction.

⚙️ Technologies Used
Backend:

Python: The core programming language.

FastAPI: A modern, high-performance web framework for building the backend API.

python-dotenv: For managing API keys and other sensitive configurations securely via a .env file.

Google Generative AI (genai): To interface with the Gemini Pro LLM for generating responses.

Uvicorn: An ASGI server to run the FastAPI application.

Frontend:

HTML & JavaScript: The core building blocks for the user interface and frontend logic.

Howler.js: A robust JavaScript audio library for handling sound playback.

Tailwind CSS: A utility-first CSS framework for creating a modern, responsive design.

🏗️ Architecture
The application follows a client-server architecture:

The Frontend (index.html & script.js) handles user interactions. When the user holds and releases the microphone button, it records audio and sends the file to the backend via a POST request.

The Backend (app.py), built with FastAPI, receives the audio file.

The backend then orchestrates a series of API calls:

It sends the audio data to a Speech-to-Text service (currently a placeholder, but designed for services like AssemblyAI).

It sends the transcribed text to the Gemini API to get a response.

It sends the Gemini response to a Text-to-Speech service (currently a placeholder) to generate an audio file.

The backend returns a JSON response containing the transcribed text, the AI's response text, and the URL of the synthesized audio file.

The Frontend receives this JSON data, updates the chat log, and plays the audio file for the user.
