import React from "react";

export default function MenuInicial({ setModo }) {
  return (
    <div style={styles.page}>

      {/* =====================  ENCABEZADO ESPOCH REAL ===================== */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <img
            src="https://herbario.espoch.edu.ec/style/espoch1.jpg"
            style={styles.logo}
            alt="ESPOCH Logo"
          />
        </div>

        <div style={styles.headerCenter}>
          <h1 style={styles.headerTitle}>
            Escuela Superior Politécnica de Chimborazo
          </h1>
        </div>
      </header>

      {/* =====================  CONTENIDO ===================== */}
      <main style={styles.main}>
        <h1 style={styles.titulo}>GRAFOS – MÉTODO POR ANCHURA (BFS)</h1>
        <h2 style={styles.subtitulo}>SELECCIONAR MODO</h2>

        <div style={styles.botones}>
          <button style={styles.boton} onClick={() => setModo("manual")}>
            📝 CREAR GRAFO INGRESANDO DATOS
          </button>

          <button style={styles.boton} onClick={() => setModo("dibujar")}>
            🕸️  DIBUJAR GRAFO
          </button>
        </div>
      </main>

      {/* =====================  FOOTER ===================== */}
      <footer style={styles.footer}>
  <div style={{ fontWeight: "bold", fontSize: "16px" }}>
    Escuela Superior Politécnica de Chimborazo © 2025. Todos los derechos reservados.
  </div>

  <div style={{ fontSize: "12px", opacity: 0.9 }}>
    MATEMATICA DISCRETA II
  </div>

   <div style={{ fontSize: "8px", opacity: 0.9 }}>
    By: JIMMY BEDOYA- DAYANA CHAVEZ- MAITE AUCANSHALA
  </div>


</footer>
   
    </div>
  );
}

const styles = {
  /* Página completa */
  page: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#f6f6f6",
  },

  /* ENCABEZADO */
  header: {
    width: "100%",
    background: "#d41313ff",
    padding: "15px 0",
    display: "flex",
    alignItems: "center",
    position: "relative",
    boxShadow: "0px 5px 15px rgba(0,0,0,0.25)",
    backgroundImage:
      "radial-gradient(circle at center, rgba(255,255,255,0.06), rgba(0,0,0,0.15))",
  },

  headerLeft: {
    width: "180px",
    display: "flex",
    justifyContent: "center",
    marginLeft: "30px",
  },

  logo: {
    width: "115px",
    height: "115px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "4px solid #ffffff",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.3)",
  },

  headerCenter: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    paddingRight: "180px",
  },

  headerTitle: {
    color: "white",
    fontSize: "34px",
    fontWeight: "bold",
    margin: 0,
    textShadow: "0px 2px 4px rgba(0,0,0,0.25)",
  },

  /* CONTENIDO */
  main: {
    flex: 1,
    padding: "60px 30px",
    textAlign: "center",
  },

  titulo: {
    fontSize: "34px",
    fontWeight: "bold",
    color: "#a40000",
    marginBottom: "10px",
  },

  subtitulo: {
    fontSize: "22px",
    marginBottom: "40px",
    color: "#333",
    fontWeight: "500",
  },

  botones: {
    display: "flex",
    justifyContent: "center",
    gap: "50px",
    flexWrap: "wrap",
  },

  boton: {
    padding: "18px 32px",
    background: "#a40000",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    fontSize: "18px",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "0.3s",
    width: "380px",
    boxShadow: "0px 3px 10px rgba(0,0,0,0.2)",
  },

  /* FOOTER */
  footer: {
    background: "#a40000",
    color: "white",
    textAlign: "center",
    padding: "15px 0",
    fontSize: "15px",
    marginTop: "40px",
  },
};
