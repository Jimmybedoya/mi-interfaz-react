import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import GraphView from "./GraphView";

export default function PantallaGrafo({ grafo, setBfsArbol }) {
  const nav = useNavigate();
  const [orden, setOrden] = useState("");

  const esConexo = () => {
    const nodos = Object.keys(grafo);
    if (nodos.length === 0) return false;

    const visit = new Set();
    const q = [nodos[0]];
    visit.add(nodos[0]);

    while (q.length > 0) {
      const u = q.shift();
      for (let v of grafo[u]) {
        if (!visit.has(v)) {
          visit.add(v);
          q.push(v);
        }
      }
    }
    return visit.size === nodos.length;
  };

  const calcularBFS = () => {
    const nodos = Object.keys(grafo);
    const root = nodos[0];
    const padre = {};
    const visit = new Set([root]);
    const q = [root];
    padre[root] = null;

    while (q.length) {
      const u = q.shift();
      for (let v of grafo[u]) {
        if (!visit.has(v)) {
          visit.add(v);
          padre[v] = u;
          q.push(v);
        }
      }
    }

    setBfsArbol(padre);
    nav("/bfs");
  };

  return (
    <div className="app">
      <h1 className="titulo">2️⃣ Visualización del Grafo</h1>

      <h2 style={{ color: esConexo() ? "lightgreen" : "red" }}>
        {esConexo() ? "🔥 El grafo es Conexo" : "❌ El grafo NO es conexo"}
      </h2>

      <div className="card">
        <GraphView grafo={grafo} />
      </div>

      <div className="card">
        <h2>BFS</h2>
        <input
          value={orden}
          onChange={e => setOrden(e.target.value)}
          placeholder="Orden manual ej: a,b,c"
        />

        <button className="auto" onClick={calcularBFS}>
          Calcular BFS automático
        </button>
      </div>
    </div>
  );
}
