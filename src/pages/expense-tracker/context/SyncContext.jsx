import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useExpenses } from "./ExpenseContext";

const ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];

function waitIceComplete(pc) {
  if (pc.iceGatheringState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    function check() {
      if (pc.iceGatheringState === "complete") {
        pc.removeEventListener("icegatheringstatechange", check);
        resolve();
      }
    }
    pc.addEventListener("icegatheringstatechange", check);
  });
}

const SyncContext = createContext(null);

// Holds the WebRTC peer connection for device-to-device sync. Lives above the
// router's routes (see ExpenseTrackerApp) so the pairing/connection survives
// navigating around the app — only Sync.jsx's own UI state is route-local.
export function SyncProvider({ children }) {
  // Broadcasts the raw (tombstoned) arrays, not the filtered `expenses`/
  // `categories`, so a deletion — which is just a record with `deleted: true`
  // and a fresh `updatedAt` — propagates to the peer like any other edit.
  const { expensesRaw, categoriesRaw, localVersion, mergeRemote } = useExpenses();

  const [mode, setMode] = useState("choice"); // choice | offering | answering | connected
  const [offerCode, setOfferCode] = useState("");
  const [answerCode, setAnswerCode] = useState("");
  const [error, setError] = useState("");
  const [receivedAt, setReceivedAt] = useState(null);

  const pcRef = useRef(null);
  const channelRef = useRef(null);
  const dataRef = useRef({ expenses: expensesRaw, categories: categoriesRaw });

  useEffect(() => {
    dataRef.current = { expenses: expensesRaw, categories: categoriesRaw };
  }, [expensesRaw, categoriesRaw]);

  const broadcast = useCallback(() => {
    const ch = channelRef.current;
    if (ch && ch.readyState === "open") {
      ch.send(JSON.stringify({ type: "sync", expenses: dataRef.current.expenses, categories: dataRef.current.categories }));
    }
  }, []);

  // Re-send whenever a local (user-made) change happens while connected. Merges
  // received from the peer never bump localVersion, so this can't echo-loop.
  const firstConnectVersion = useRef(null);
  useEffect(() => {
    if (mode !== "connected") {
      firstConnectVersion.current = null;
      return;
    }
    if (firstConnectVersion.current === null) {
      firstConnectVersion.current = localVersion;
      return;
    }
    broadcast();
  }, [localVersion, mode, broadcast]);

  const setupChannel = useCallback((ch) => {
    channelRef.current = ch;
    ch.onopen = () => {
      setMode("connected");
      broadcast();
    };
    ch.onclose = () => {
      setMode("choice");
      setOfferCode("");
      setAnswerCode("");
      setError("Connection closed.");
    };
    ch.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type === "sync") {
        mergeRemote({ expenses: msg.expenses, categories: msg.categories });
        setReceivedAt(Date.now());
      }
    };
  }, [broadcast, mergeRemote]);

  const startOffer = useCallback(async () => {
    setError("");
    setOfferCode("");
    setAnswerCode("");
    setMode("offering");
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;
    setupChannel(pc.createDataChannel("sync"));

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await waitIceComplete(pc);

    setOfferCode(JSON.stringify(pc.localDescription));
  }, [setupChannel]);

  const beginAnswering = useCallback(() => {
    setError("");
    setAnswerCode("");
    setMode("answering");
  }, []);

  const generateAnswer = useCallback(async (text) => {
    try {
      setError("");
      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      pcRef.current = pc;
      pc.ondatachannel = (e) => setupChannel(e.channel);

      const offer = JSON.parse(text.trim());
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await waitIceComplete(pc);

      setAnswerCode(JSON.stringify(pc.localDescription));
    } catch {
      setError("That code didn't look right. Double-check and try again.");
    }
  }, [setupChannel]);

  const connectWithAnswer = useCallback(async (text) => {
    try {
      setError("");
      const answer = JSON.parse(text.trim());
      await pcRef.current.setRemoteDescription(new RTCSessionDescription(answer));
    } catch {
      setError("That code didn't look right. Double-check and try again.");
    }
  }, []);

  const reset = useCallback(() => {
    pcRef.current?.close();
    pcRef.current = null;
    channelRef.current = null;
    setMode("choice");
    setOfferCode("");
    setAnswerCode("");
    setError("");
  }, []);

  useEffect(() => () => pcRef.current?.close(), []);

  const value = {
    mode,
    offerCode,
    answerCode,
    error,
    receivedAt,
    startOffer,
    beginAnswering,
    generateAnswer,
    connectWithAnswer,
    reset,
  };

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export function useSync() {
  const ctx = useContext(SyncContext);
  if (!ctx) throw new Error("useSync must be used within SyncProvider");
  return ctx;
}
