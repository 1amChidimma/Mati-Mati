import { useState, useRef } from "react";
import { processSpeech } from "../services/speechService";

function SpeechRecorder() {

    // Indicates whether recording is currently active
    const [isRecording, setIsRecording] = useState(false);

    // Store backend response
    const [result, setResult] = useState(null);

    // MediaRecorder instance
    const mediaRecorderRef = useRef(null);

    // Store audio chunks
    const audioChunksRef = useRef([]);

    // Start recording from microphone
    const startRecording = async () => {
        try {
            // Request microphone access
            const stream =
                await navigator.mediaDevices.getUserMedia({
                    audio: true,
                });

            // Create MediaRecorder
            const mediaRecorder =
                new MediaRecorder(stream);

            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            // Save chunks while recording
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            // Start recording
            mediaRecorder.start();
            setIsRecording(true);

        } catch (error) {

            console.error(
                "Microphone access denied:",
                error
            );
        }
    };

    // Stop recording
    const stopRecording = async () => {

        const mediaRecorder = mediaRecorderRef.current;
        mediaRecorder.stop();

        mediaRecorder.onstop = async () => {
            // Combine chunks into one audio file
            const audioBlob = new Blob(
                audioChunksRef.current,
                {
                    type: "audio/webm",
                }
            );

            try {
                // Send audio to backend
                const response = await processSpeech(audioBlob);
                console.log(response);
                setResult(response);

            } catch (error) {
                console.error(
                    "Speech processing failed:",
                    error
                );
            }
        };
        setIsRecording(false);
    };

    return (
        <div>
            <h2>Speech Recognition Test</h2>
            {!isRecording ? (
                <button onClick={startRecording}>
                    Start Recording
                </button>
            ) : (
                <button onClick={stopRecording}>
                    Stop Recording
                </button>
            )}

            {result && (
                <div>
                    <h3>Transcript</h3>
                    <p> {result.transcript} </p>
                    <h3>Response</h3>
                    <pre>
                        {JSON.stringify(
                            result,
                            null,
                            2
                        )}
                    </pre>
                </div>
            )}
        </div>
    );
}

export default SpeechRecorder;