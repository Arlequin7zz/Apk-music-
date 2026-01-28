import { useRef, useState } from "react";
import "./App.css";

export default function App() {
  const API_URL = "http://localhost:3000/recognize";

  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  async function start() {
    setResult(null);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream);

    mediaRecorderRef.current = mr;
    chunksRef.current = [];

    mr.ondataavailable = (e) => chunksRef.current.push(e.data);

    mr.onstop = async () => {
      stream.g
