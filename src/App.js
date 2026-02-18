import React, { useState, useEffect, useRef } from "react";

const WIDTH = 200;
const HEIGHT = 200;
const CELL_SIZE = 3;

function App() {
  const [wasmModule, setWasmModule] = useState(null);
  const canvasRef = useRef(null);
  const requestRef = useRef();

  useEffect(() => {
    const loadWasm = async () => {
      try {
        if (window.createModule) {
          const module = await window.createModule();
          setWasmModule(module);
          module._initGame();
          console.log("Módulo C++ carregado com sucesso!");
        } else {
          const script = document.createElement("script");
          script.src = "/module.js";
          script.onload = async () => {
            const module = await window.createModule();
            setWasmModule(module);
            module._initGame();
            console.log("Módulo C++ carregado via script tag!");
          };
          document.body.appendChild(script);
        }
      } catch (err) {
        console.error("Erro ao carregar Wasm:", err);
      }
    };
    loadWasm();
  }, []);

  const animate = () => {
    if (!wasmModule || !canvasRef.current) return;
    wasmModule._step();
    draw();
    requestRef.current = requestAnimationFrame(animate);
  };

  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const boardPtr = wasmModule._getBoard();

    const boardArray = new Int32Array(
      wasmModule.HEAP32.buffer,
      boardPtr,
      WIDTH * HEIGHT,
    );

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#00FF00";
    for (let i = 0; i < WIDTH * HEIGHT; i++) {
      if (boardArray[i] === 1) {
        const x = (i % WIDTH) * CELL_SIZE;
        const y = Math.floor(i / WIDTH) * CELL_SIZE;
        ctx.fillRect(x, y, CELL_SIZE - 1, CELL_SIZE - 1);
      }
    }
  };

  useEffect(() => {
    if (wasmModule) {
      requestRef.current = requestAnimationFrame(animate);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [wasmModule]);

  return (
    <div
      style={{
        textAlign: "center",
        backgroundColor: "#222",
        color: "white",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <h1>Jogo da Vida (Conway)</h1>
      {!wasmModule && <p>Carregando...</p>}
      <canvas
        ref={canvasRef}
        width={WIDTH * CELL_SIZE}
        height={HEIGHT * CELL_SIZE}
        style={{ border: "2px solid #555" }}
      />
    </div>
  );
}

export default App;
