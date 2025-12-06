import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface HandTrackerProps {
  onHandDistanceChange: (factor: number) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onHandDistanceChange }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastVideoTimeRef = useRef(-1);
  const requestRef = useRef<number>(0);
  const handsRef = useRef<HandLandmarker | null>(null);

  useEffect(() => {
    const initHands = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        const hands = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 2
        });
        
        handsRef.current = hands;
        startWebcam();
      } catch (err) {
        console.error("Error initializing MediaPipe:", err);
        setError("Failed to load hand tracking model.");
        setLoading(false);
      }
    };

    initHands();

    return () => {
      if (handsRef.current) {
        handsRef.current.close();
      }
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);

  const startWebcam = async () => {
    if (!videoRef.current) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480,
          facingMode: "user"
        }
      });
      videoRef.current.srcObject = stream;
      videoRef.current.addEventListener('loadeddata', predictWebcam);
      setLoading(false);
    } catch (err) {
      console.error("Webcam error:", err);
      setError("Camera permission denied or not available.");
      setLoading(false);
    }
  };

  const predictWebcam = async () => {
    if (!handsRef.current || !videoRef.current) return;

    const video = videoRef.current;
    
    // Check if video is playing
    if (video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime;
      
      const startTimeMs = performance.now();
      const results = await handsRef.current.detectForVideo(video, startTimeMs);

      if (results.landmarks && results.landmarks.length === 2) {
        // Calculate distance between the two hands (using wrist or index finger)
        // Landmarks[0] is first hand, Landmarks[1] is second hand
        // Index 0 is Wrist, Index 8 is Index Finger Tip
        
        const hand1 = results.landmarks[0][9]; // Middle finger MCP (central enough)
        const hand2 = results.landmarks[1][9];
        
        // Calculate Euclidean distance (normalized 0-1 coords from MediaPipe)
        const dx = hand1.x - hand2.x;
        const dy = hand1.y - hand2.y;
        // dz is less reliable in monocular video without depth sensor logic, sticking to X/Y
        
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Normalize: typically hands apart is ~0.6-0.8, together is ~0.1
        // Map 0.1->0.7 to 0->1
        const minD = 0.1;
        const maxD = 0.7;
        let factor = (distance - minD) / (maxD - minD);
        factor = Math.max(0, Math.min(1, factor)); // Clamp 0-1
        
        onHandDistanceChange(factor);
      } else if (results.landmarks && results.landmarks.length === 1) {
          // If only one hand, maybe default to 0.5 or keep previous?
          // Let's drift to 0 (neutral/closed)
          onHandDistanceChange(0);
      } else {
        onHandDistanceChange(0);
      }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className="absolute bottom-4 left-4 z-50">
      <div className={`relative overflow-hidden rounded-lg border-2 ${error ? 'border-red-500' : 'border-slate-700'} bg-black/50 shadow-lg transition-all duration-300 w-32 h-24 sm:w-48 sm:h-36`}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-white/70">
            Loading AI...
          </div>
        )}
        {error && (
           <div className="absolute inset-0 flex items-center justify-center text-xs text-red-400 p-2 text-center">
            {error}
           </div>
        )}
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover transform -scale-x-100 ${loading ? 'opacity-0' : 'opacity-80'}`}
        />
        <div className="absolute bottom-1 left-0 right-0 text-[10px] text-center text-white/60 bg-black/40 py-1">
          {error ? 'Camera Error' : 'Show two hands'}
        </div>
      </div>
    </div>
  );
};

export default HandTracker;