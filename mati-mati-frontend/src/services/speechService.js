// Base URL of our FastAPI backend
const API_URL = "http://127.0.0.1:8000";

// Send audio file to backend
export const processSpeech = async (audioBlob) => {

    // Create form data because backend expects UploadFile
    const formData = new FormData();

    // Append audio file
    formData.append(
        "audio",
        audioBlob,
        "recording.wav"
    );

    // Send request
    const response = await fetch(
        `${API_URL}/speech-process`,
        {
            method: "POST",
            body: formData,
        }
    );

    // Convert response to JSON
    return await response.json();
};