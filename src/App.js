import React, { useState } from "react";
import MenuInicial from "./MenuInicial";
import PantallaEditor from "./PantallaEditor";
import PantallaDibujar from "./PantallaDibujar";
import PantallaBFS from "./PantallaBFS";
import "./App.css";

function App() {
  const [modo, setModo] = useState(null); // manual | dibujar | bfs
  const [grafo, setGrafo] = useState(null);
  const [nodos, setNodos] = useState(null);

  // ============================================================
  // FUNCIÓN PARA ENVIAR GRAFO → BFS
  // ============================================================
  const irBFS = (grafoCreado, posiciones = null) => {
    // Si vienen posiciones desde PantallaDibujar
    if (posiciones !== null) {
      setGrafo(grafoCreado);
      setNodos(posiciones);
    } 
    else {
      // MODO MANUAL → generar posiciones automáticas
      const keys = Object.keys(grafoCreado);

      const nodosAuto = keys.map((label, i) => ({
        id: i,
        label,
        x: 200 + (i * 120),
        y: 250 + ((i % 2) * 120),
      }));

      setGrafo(grafoCreado);
      setNodos(nodosAuto);
    }

    setModo("bfs");
  };

  // ============================================================
  // CONTROL DE PANTALLAS
  // ============================================================

  if (!modo) {
    return <MenuInicial setModo={setModo} />;
  }

  if (modo === "manual") {
    return <PantallaEditor irBFS={irBFS} />;
  }

  if (modo === "dibujar") {
    return <PantallaDibujar irBFS={irBFS} />;
  }

  if (modo === "bfs") {
    return (
      <PantallaBFS
        grafo={grafo}
        nodos={nodos}
        volver={() => setModo(null)}
      />
    );
  }

  return null;
}

export default App;
