"use client"
import { useEffect, useRef, useState, useCallback } from "react";

export const useConfidenceAnalyzer = (isRecording, webcamRef) => {
    const [scores, setScores] = useState({
        eyeContact: 0,
        speakingPace: 0,
        pauseFrequency: 0,
        facialConfidence: 0,
        confidenceScore: 0,
    });

    const faceMeshRef = useRef(null);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const animFrameRef = useRef(null);
    const wordCountRef = useRef(0);
    const pauseCountRef = useRef(0);
    const recordingStartRef = useRef(null);
    const isSpeakingRef = useRef(false);
    const eyeContactFramesRef = useRef({ good: 0, total: 0 });
    const facialScoresRef = useRef([]);
    const silenceTimerRef = useRef(null);

    // Load MediaPipe
    useEffect(() => {
        const loadMediaPipe = async () => {
            try {
                const { FaceMesh } = await import("@mediapipe/face_mesh");
                const { Camera } = await import("@mediapipe/camera_utils");

                const faceMesh = new FaceMesh({
                    locateFile: (file) =>
                        `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
                });

                faceMesh.setOptions({
                    maxNumFaces: 1,
                    refineLandmarks: true,
                    minDetectionConfidence: 0.5,
                    minTrackingConfidence: 0.5,
                });

                faceMesh.onResults(onFaceResults);
                faceMeshRef.current = faceMesh;
            } catch (err) {
                console.error("MediaPipe load error:", err);
            }
        };
        loadMediaPipe();
    }, []);

    // Analyze face landmarks
    const onFaceResults = useCallback((results) => {
        if (!results.multiFaceLandmarks?.length) return;

        const landmarks = results.multiFaceLandmarks[0];

        // Eye contact: check if nose tip is roughly centered (landmark 1)
        const noseTip = landmarks[1];
        const isLookingAtCamera =
            noseTip.x > 0.35 && noseTip.x < 0.65 &&
            noseTip.y > 0.3 && noseTip.y < 0.7;

        eyeContactFramesRef.current.total += 1;
        if (isLookingAtCamera) eyeContactFramesRef.current.good += 1;

        // Facial confidence: mouth openness + eyebrow raise
        const upperLip = landmarks[13];
        const lowerLip = landmarks[14];
        const mouthOpen = Math.abs(upperLip.y - lowerLip.y);

        const leftBrow = landmarks[70];
        const leftEye = landmarks[159];
        const browRaise = Math.abs(leftBrow.y - leftEye.y);

        // Score 0-10: relaxed brow + slight mouth movement = confident
        const faceScore = Math.min(10,
            (browRaise > 0.02 ? 3 : 0) +
            (mouthOpen > 0.01 && mouthOpen < 0.08 ? 4 : 2) +
            (isLookingAtCamera ? 3 : 0)
        );
        facialScoresRef.current.push(faceScore);
    }, []);

    // Audio analysis
    const startAudioAnalysis = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioContextRef.current = new AudioContext();
            const source = audioContextRef.current.createMediaStreamSource(stream);
            analyserRef.current = audioContextRef.current.createAnalyser();
            analyserRef.current.fftSize = 512;
            source.connect(analyserRef.current);

            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
            let lastWordTime = Date.now();

            const analyze = () => {
                if (!isRecording) return;
                analyserRef.current.getByteFrequencyData(dataArray);
                const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

                // Detect speech vs silence
                if (avg > 20) {
                    if (!isSpeakingRef.current) {
                        isSpeakingRef.current = true;
                        wordCountRef.current += 1;
                        clearTimeout(silenceTimerRef.current);
                    }
                } else {
                    if (isSpeakingRef.current) {
                        isSpeakingRef.current = false;
                        silenceTimerRef.current = setTimeout(() => {
                            pauseCountRef.current += 1;
                        }, 2000); // pause = 2000ms silence
                    }
                }
                animFrameRef.current = requestAnimationFrame(analyze);
            };
            analyze();
        } catch (err) {
            console.error("Audio analysis error:", err);
        }
    }, [isRecording]);

    // Start/stop based on recording state
    useEffect(() => {
        if (isRecording) {
            recordingStartRef.current = Date.now();
            wordCountRef.current = 0;
            pauseCountRef.current = 0;
            eyeContactFramesRef.current = { good: 0, total: 0 };
            facialScoresRef.current = [];
            startAudioAnalysis();

            // Run face mesh on webcam frames
            const runFaceMesh = async () => {
                if (webcamRef?.current?.video && faceMeshRef.current) {
                    await faceMeshRef.current.send({
                        image: webcamRef.current.video,
                    });
                }
                animFrameRef.current = requestAnimationFrame(runFaceMesh);
            };
            runFaceMesh();
        } else {
            // Stop and compute final scores
            cancelAnimationFrame(animFrameRef.current);
            audioContextRef.current?.close();
            computeFinalScores();
        }
    }, [isRecording]);

    const computeFinalScores = () => {
        const durationMin = (Date.now() - (recordingStartRef.current || Date.now())) / 60000;

        const eyeContactPct = eyeContactFramesRef.current.total > 0
            ? Math.round((eyeContactFramesRef.current.good / eyeContactFramesRef.current.total) * 100)
            : 0;

        const wpm = durationMin > 0 ? Math.round(wordCountRef.current / durationMin) : 0;
        const paceScore = wpm === 0 ? 0 : wpm < 80 ? 4 : wpm < 120 ? 7 : wpm <= 160 ? 10 : 6;

        const pauseScore = pauseCountRef.current <= 2 ? 10
            : pauseCountRef.current <= 5 ? 7
            : pauseCountRef.current <= 10 ? 4 : 2;

        const avgFacial = facialScoresRef.current.length > 0
            ? Math.round(facialScoresRef.current.reduce((a, b) => a + b, 0) / facialScoresRef.current.length)
            : 0;

        const overall = Math.round(
            (eyeContactPct / 10) * 0.3 +
            paceScore * 0.3 +
            pauseScore * 0.2 +
            avgFacial * 0.2
        );

        setScores({
            eyeContact: eyeContactPct,
            speakingPace: wpm,
            pauseFrequency: pauseCountRef.current,
            facialConfidence: avgFacial,
            confidenceScore: Math.min(10, overall),
        });
    };

    return scores;
};