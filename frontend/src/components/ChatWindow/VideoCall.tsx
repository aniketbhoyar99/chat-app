import { useEffect, useRef, useState } from "react";
import { useSocketContext } from "../../contexts/SocketContext";
import { Video, VideoOff, Phone, PhoneOff } from "lucide-react";
import Modal from "../ui/Modal";
import { useAuth } from "../../hooks/useAuth";
import { useAuthStore } from "../../stores/authStore";
import { callHistoryService } from "../../services/callHistoryService";

interface VideoCallProps {
  receiverId: any;
}

interface IncomingCall {
  from: string;
  offer: RTCSessionDescriptionInit;
  callerName?: string;
}

const rtcConfig: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const VideoCall = ({ receiverId }: VideoCallProps) => {
  const localVideo = useRef<HTMLVideoElement | null>(null);
  const remoteVideo = useRef<HTMLVideoElement | null>(null);

  const { socket }: any = useSocketContext();
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  const [callStarted, setCallStarted] = useState<boolean>(false);
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const isEndingCallRef = useRef<boolean>(false);
  const listenersSetupRef = useRef<boolean>(false);
  
  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const callHistoryIdRef = useRef<string | null>(null);
  const callStartTimeRef = useRef<number>(0);
  
  // Get current user
  const { data: currentUser } = useAuth();
  
  // Get user ID - use authStore as fallback if useAuth data isn't loaded yet
  const { user: authStoreUser } = useAuthStore();
  const currentUserId = currentUser?.user?.id || authStoreUser?.id;

  // Setup Media
  const setupMedia = async (targetUserId?: string) => {
    const stream: MediaStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    if (localVideo.current) {
      localVideo.current.srcObject = stream;
    }

    localStreamRef.current = stream;

    const peer = new RTCPeerConnection(rtcConfig);

    stream.getTracks().forEach((track: MediaStreamTrack) => {
      peer.addTrack(track, stream);
    });

    peer.ontrack = (event: RTCTrackEvent) => {
      if (remoteVideo.current) {
        remoteVideo.current.srcObject = event.streams[0];
      }
    };

    // Use targetUserId if provided, otherwise use receiverId
    const targetId = targetUserId || receiverId;

    peer.onicecandidate = (event: RTCPeerConnectionIceEvent) => {
      if (event.candidate && socket) {
        socket.emit("ice-candidate", {
          to: targetId,
          candidate: event.candidate,
        });
      }
    };

    peerRef.current = peer;
  };

  // Start recording audio
  const startRecording = async () => {
    if (!localStreamRef.current) return;

    try {
      const audioStream = new MediaStream(
        localStreamRef.current.getAudioTracks()
      );
      const mediaRecorder = new MediaRecorder(audioStream, {
        mimeType: "audio/webm;codecs=opus",
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });
        await uploadCallAudio(audioBlob);
        audioChunksRef.current = [];
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      callStartTimeRef.current = Date.now();
    } catch (error) {
      console.error("Error starting recording:", error);
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Upload call audio to backend
  const uploadCallAudio = async (audioBlob: Blob) => {
    if (!callHistoryIdRef.current) return;

    try {
      await callHistoryService.uploadCallAudio(
        callHistoryIdRef.current,
        audioBlob
      );
      console.log("Call audio uploaded and processed successfully");
    } catch (error) {
      console.error("Error uploading audio:", error);
    }
  };

  // Save call history
  const saveCallHistory = async (status: "accepted" | "missed" | "rejected" = "accepted") => {
    if (!currentUserId || !receiverId) {
      console.error("[CALL HISTORY] Missing user or receiverId:", {
        hasUser: !!currentUserId,
        userId: currentUserId,
        receiverId,
        currentUser,
        authStoreUser,
      });
      return;
    }

    try {
      const duration = Math.floor(
        (Date.now() - callStartTimeRef.current) / 1000
      );
      console.log("[CALL HISTORY] Saving call history:", {
        caller: currentUserId,
        receiver: receiverId,
        duration,
        status,
      });
      
      const response = await callHistoryService.saveCallHistory({
        caller: currentUserId,
        receiver: receiverId,
        duration,
        startedAt: new Date(callStartTimeRef.current).toISOString(),
        status,
      });

      console.log("[CALL HISTORY] Call history saved:", response);
      callHistoryIdRef.current = response.callHistoryId;
    } catch (error) {
      console.error("[CALL HISTORY] Error saving call history:", error);
    }
  };

  // Start Call
  const startCall = async () => {
    if (!socket) {
      console.error("[CALL SENDER] Socket not available");
      return;
    }

    try {
      await setupMedia();
      const offer = await peerRef.current!.createOffer();
      await peerRef.current!.setLocalDescription(offer);

      socket.emit("call-user", {
        to: receiverId,
        offer,
      });

      console.log("[CALL SENDER] call-user event emitted successfully");

      setCallStarted(true);
      callStartTimeRef.current = Date.now();
      await saveCallHistory("accepted");
      startRecording();
    } catch (error) {
      console.error("[CALL SENDER] Error in startCall:", error);
      setCallStarted(false);
    }
  };

  // Accept incoming call
  const acceptCall = async () => {
    if (!incomingCall || !socket) return;

    try {
      await setupMedia();

      await peerRef.current!.setRemoteDescription(incomingCall.offer);

      const answer = await peerRef.current!.createAnswer();
      await peerRef.current!.setLocalDescription(answer);

      console.log("Emitting answer-call with:", {
        to: incomingCall.from,
        answerType: answer.type,
      });

      socket.emit("answer-call", {
        to: incomingCall.from,
        answer,
      });

      console.log("answer-call event emitted");
      setCallStarted(true);
      setIncomingCall(null); // Close popup
      
      // Save call history and start recording for accepted call
      if (currentUserId) {
        callStartTimeRef.current = Date.now();
        console.log("[CALL HISTORY] Saving call history for accepted call:", {
          caller: incomingCall.from,
          receiver: currentUserId,
        });
        
        try {
          const response = await callHistoryService.saveCallHistory({
            caller: incomingCall.from,
            receiver: currentUserId,
            duration: 0,
            startedAt: new Date(callStartTimeRef.current).toISOString(),
            status: "accepted",
          });
          console.log("[CALL HISTORY] Call history saved for accepted call:", response);
          callHistoryIdRef.current = response.callHistoryId;
          startRecording();
        } catch (error) {
          console.error("[CALL HISTORY] Error saving call history for accepted call:", error);
        }
      } else {
        console.error("[CALL HISTORY] Cannot save - user data not available:", {
          currentUserId,
          currentUser,
          authStoreUser,
        });
      }
    } catch (error) {
      console.error("Error accepting incoming call:", error);
      setIncomingCall(null);
    }
  };

  // Reject incoming call
  const rejectCall = async () => {
    if (!incomingCall) return;

    console.log("Rejecting call from:", incomingCall.from);

    // Save call history with rejected status
    if (currentUserId) {
      callStartTimeRef.current = Date.now();
      await callHistoryService.saveCallHistory({
        caller: incomingCall.from,
        receiver: currentUserId,
        duration: 0,
        startedAt: new Date().toISOString(),
        status: "rejected",
      });
    }

    if (socket) {
      socket.emit("reject-call", {
        to: incomingCall.from,
      });
    }

    // Clean up any existing media streams and peer connections
    cleanupMedia();

    setIncomingCall(null);
  };

  //  Socket Listeners
  useEffect(() => {
    if (!socket) {
      return;
    }
    // Prevent duplicate listener setup
    if (listenersSetupRef.current) {
      console.log("[CALL] Listeners already setup, skipping...");
      return;
    }

    listenersSetupRef.current = true;

    socket.on(
      "incomming-call",
      async ({
        from,
        offer,
        callerName,
      }: {
        from: string;
        offer: RTCSessionDescriptionInit;
        callerName?: string;
      }) => {
        console.log(
          "[CALL RECEIVER] ========== INCOMING CALL RECEIVED =========="
        );
        console.log("[CALL RECEIVER] From user ID:", from);
        console.log("[CALL RECEIVER] Caller name:", callerName);

        // Show popup instead of auto-accepting
        setIncomingCall({
          from,
          offer,
          callerName: callerName || "Unknown",
        });
      }
    );

    socket.on(
      "call-accepted",
      async ({ answer }: { answer: RTCSessionDescriptionInit }) => {
        console.log("[CALL SENDER] Call accepted received!");
        try {
          await peerRef.current!.setRemoteDescription(answer);
        } catch (error) {
          console.error("Error setting remote description:", error);
        }
      }
    );

    socket.on("call-rejected", () => {
      console.log("[CALL SENDER] Call rejected by receiver");
      endCall(false); // Clean up without emitting
      // Optionally show a toast notification
    });

    socket.on("call-ended", () => {
      console.log("Call ended event received");
      if (!isEndingCallRef.current) {
        endCall(false); // false = don't emit end-call event (already received it)
      }
      setIncomingCall(null); // Close popup if open
    });

    return () => {
      listenersSetupRef.current = false;
      if (socket) {
        socket.off("incomming-call");
        socket.off("call-accepted");
        socket.off("call-rejected");
        socket.off("call-ended");
      }
    };
  }, [socket]);

  //  Screen Share
  const startScreenShare = async () => {
    const screenStream: MediaStream =
      await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });

    const screenTrack = screenStream.getVideoTracks()[0];

    const sender = peerRef.current
      ?.getSenders()
      .find((s) => s.track?.kind === "video");

    sender?.replaceTrack(screenTrack);

    screenTrack.onended = () => {
      const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
      if (cameraTrack) sender?.replaceTrack(cameraTrack);
    };
  };

  const cleanupMedia = () => {
    try {
      // Stop all local media tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          track.stop();
        });
        localStreamRef.current = null;
      }

      // Close peer connection if it exists
      if (peerRef.current) {
        peerRef.current.close();
        peerRef.current = null;
      }

      // Clear video elements
      if (localVideo.current) {
        localVideo.current.srcObject = null;
      }
      if (remoteVideo.current) {
        remoteVideo.current.srcObject = null;
      }
    } catch (error) {
      console.error("Error cleaning up media:", error);
    }
  };

  // End Call
  const endCall = async (emitEvent: boolean = true) => {
    if (isEndingCallRef.current) {
      console.log("Call already ending, skipping...");
      return;
    }

    isEndingCallRef.current = true;

    try {
      // Calculate final duration
      const finalDuration = Math.floor(
        (Date.now() - callStartTimeRef.current) / 1000
      );

      // Update call history with final duration and status
      if (callHistoryIdRef.current) {
        try {
          await callHistoryService.updateCallHistory(
            callHistoryIdRef.current,
            finalDuration,
            "ended"
          );
          console.log("[CALL HISTORY] Call history updated with duration:", finalDuration);
        } catch (error) {
          console.error("[CALL HISTORY] Error updating call history:", error);
        }
      }

      // Stop recording before cleanup
      stopRecording();
      
      cleanupMedia();
      setCallStarted(false);
      setIncomingCall(null); // Close popup if open

      if (emitEvent && socket) {
        console.log("Emitting end-call event");
        socket.emit("end-call", { to: receiverId });
      }
    } catch (error) {
      console.error("Error ending call:", error);
    } finally {
      // Reset after a short delay to allow cleanup
      setTimeout(() => {
        isEndingCallRef.current = false;
        callHistoryIdRef.current = null;
      }, 1000);
    }
  };

  return (
    <div>
      {/* Incoming Call Popup */}
      <Modal
        isOpen={!!incomingCall}
        onClose={rejectCall}
        title="Incoming Call"
        size="sm"
        footer={
          <div className="flex gap-4 justify-center">
            <button
              onClick={rejectCall}
              className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition cursor-pointer"
            >
              <PhoneOff className="size-5" />
              Reject
            </button>
            <button
              onClick={acceptCall}
              className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition cursor-pointer"
            >
              <Phone className="size-5" />
              Accept
            </button>
          </div>
        }
      >
        <div className="text-center py-4">
          <div className="mb-4">
            <div className="w-20 h-20 bg-sky-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <Phone className="size-10 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800">
              {incomingCall?.callerName || "Unknown Caller"}
            </h3>
            <p className="text-gray-500 mt-1">is calling you...</p>
          </div>
        </div>
      </Modal>

      {callStarted && <div style={{ display: "flex", gap: 10 }}>
        <video ref={localVideo} autoPlay muted width={300} />
        <video ref={remoteVideo} autoPlay width={300} />
      </div>}

      <div style={{ marginTop: 10 }}>
        {!callStarted && (
          <button
            onClick={startCall}
            className="text-gray-500 hover:text-gray-700 cursor-pointer"
          >
            <Video className="size-[20px]" />
          </button>
        )}
        {callStarted && (
          <div className="flex align-middle text-center justify-center gap-4">
            <button onClick={startScreenShare}>🖥 Share Screen</button>
            <button
              onClick={() => endCall(true)}
              className="flex align-bottom justify-center gap-1 mt-1"
            >
              <VideoOff className="size-[20px] mt-0.5" />
              <p>End Call</p>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoCall;
