import React, { useState } from "react";

export default function PantallaEditor({ irBFS }) {
  const [textoNodos, setTextoNodos] = useState("");
  const [textoAristas, setTextoAristas] = useState("");
  const [error, setError] = useState("");

  // ====================================================
  //          GENERADOR DE POSICIONES AUTOMÁTICO
  // ====================================================
  const generarPosiciones = (nodos) => {
    const columnas = 5; // cantidad de columnas en la rejilla
    const espacioX = 180;
    const espacioY = 140;

    return nodos.map((label, index) => {
      const fila = Math.floor(index / columnas);
      const col = index % columnas;
      return {
        label,
        x: 120 + col * espacioX,
        y: 120 + fila * espacioY,
      };
    });
  };

  const generarGrafo = () => {
    setError("");

    const nodos = textoNodos
      .split(",")
      .map((n) => n.trim().toUpperCase())
      .filter((n) => n !== "");

    if (nodos.length === 0) {
      setError("Debes ingresar al menos un nodo.");
      return;
    }

    // Validación para nodos
    if (nodos.some((n) => !/^[A-Za-z0-9]+$/.test(n))) {
      setError("Los nodos solo pueden contener letras o números (sin espacios).");
      return;
    }

    const aristasTexto = textoAristas
      .split(",")
      .map((a) => a.trim().toUpperCase())
      .filter((a) => a !== "");

    const aristas = [];

    for (let a of aristasTexto) {
      const partes = a.split("-");
      if (partes.length !== 2) {
        setError(`Formato inválido en la arista: ${a}`);
        return;
      }

      const [u, v] = partes;

      if (!nodos.includes(u) || !nodos.includes(v)) {
        setError(`La arista ${a} contiene nodos no definidos.`);
        return;
      }

      if (u === v) {
        setError(`No se permiten lazos como ${a}.`);
        return;
      }

      aristas.push([u, v]);
    }

    // Construcción del grafo
    const grafo = {};
    nodos.forEach((n) => (grafo[n] = []));

    aristas.forEach(([u, v]) => {
      grafo[u].push(v);
      grafo[v].push(u);
    });

    // ==============================
    // GENERAR POSICIONES AUTOMÁTICAS
    // ==============================
    const posiciones = generarPosiciones(nodos);

    // Enviamos grafo + posiciones a BFS
    irBFS(grafo, posiciones);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.titulo}>
        <span style={styles.icon}>📘</span> Crear Grafo Manualmente
      </h1>

      <div style={styles.card}>
        <label style={styles.label}>Nodos:</label>
        <input
          style={styles.input}
          placeholder="Ej: A,B,C,D"
          value={textoNodos}
          onChange={(e) => setTextoNodos(e.target.value)}
        />

        <label style={styles.label}>Aristas:</label>
        <input
          style={styles.input}
          placeholder="Ej: A-B, A-D, B-C"
          value={textoAristas}
          onChange={(e) => setTextoAristas(e.target.value)}
        />

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.btn} onClick={generarGrafo}>
          Ejecutar BFS →
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    textAlign: "center",
    paddingTop: "50px",
    paddingBottom: "80px",
    minHeight: "100vh",
    background: "#f5f5f5",
  },

  titulo: {
    fontSize: "34px",
    color: "#a80000",
    fontWeight: "bold",
    marginBottom: "35px",
  },

  icon: { marginRight: "10px" },

  card: {
    width: "55%",
    margin: "0 auto",
    background: "white",
    padding: "35px",
    borderRadius: "12px",
    border: "3px solid #a80000",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

  label: {
    textAlign: "left",
    fontWeight: "600",
    color: "#222",
    marginBottom: "-10px",
  },

  input: {
    padding: "12px",
    borderRadius: "6px",
    border: "1px solid #8b0000",
    fontSize: "16px",
    background: "#ffffff",
    color: "#111",
    outline: "none",
  },

  btn: {
    marginTop: "10px",
    background: "#a80000",
    color: "white",
    padding: "14px",
    border: "none",
    borderRadius: "8px",
    fontSize: "18px",
    cursor: "pointer",
    transition: "0.3s",
    fontWeight: "bold",
  },

  error: {
    color: "red",
    marginTop: "-5px",
    fontWeight: "bold",
  },
};
