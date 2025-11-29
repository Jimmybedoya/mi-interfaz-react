import React, { useEffect, useRef } from "react";
import { Network } from "vis-network";

const GraphViewAnim = ({ grafo, arbol }) => {
  const contenedor = useRef(null);

  useEffect(() => {
    if (!grafo || !arbol) return;

    // ================================
    // 1. Construir nodos completos
    // ================================
    const nodos = Object.keys(grafo).map((n) => ({
      id: n,
      label: n,
      color: {
        background: "#00eaff",
        border: "#00bbcc"
      },
      font: {
        color: "black",
        size: 20,
        bold: true
      }
    }));

    // ================================
    // 2. Construir TODAS las aristas originales del grafo
    // ================================
    const aristasOriginales = [];
    const yaAgregadas = new Set();

    Object.keys(grafo).forEach((origen) => {
      grafo[origen].forEach((dest) => {
        const clave = [origen, dest].sort().join("-");
        if (!yaAgregadas.has(clave)) {
          yaAgregadas.add(clave);
          aristasOriginales.push({
            from: origen,
            to: dest,
            color: { color: "#666", width: 2 }
          });
        }
      });
    });

    // ================================
    // 3. Construir ARISTAS BFS iluminadas
    // ================================
    const aristasBFS = [];

    Object.keys(arbol).forEach((hijo) => {
      const padre = arbol[hijo];
      if (padre !== null && padre !== undefined) {
        aristasBFS.push({
          from: padre,
          to: hijo,
          color: {
            color: "#00ff88",
            width: 5
          }
        });
      }
    });

    // Mezclar: grafo completo + BFS resaltado
    const todasAristas = [...aristasOriginales, ...aristasBFS];

    // ================================
    // 4. Opciones visuales cheveres
    // ================================
    const options = {
      edges: {
        smooth: false
      },
      physics: {
        enabled: true,
        stabilization: { iterations: 300 }
      },
      interaction: {
        dragNodes: true,
        zoomView: true
      },
      layout: {
        improvedLayout: true
      }
    };

    new Network(contenedor.current, { nodes: nodos, edges: todasAristas }, options);
  }, [grafo, arbol]);

  return (
    <div
      ref={contenedor}
      style={{
        height: "500px",
        background: "#111",
        borderRadius: "10px",
        marginTop: "15px",
        border: "1px solid #333"
      }}
    ></div>
  );
};

export default GraphViewAnim;
