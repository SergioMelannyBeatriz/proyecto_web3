import React from "react";
import "../styles/Video.css";
import videocafe from "../assets/videocafe.mp4"; // ✅ Asegúrate de que esté en /src/assets

function Video() {
  return (
    <section className="video-section">
      <h2 className="video-title">Cafeteria "DULCE BOLIVIA"</h2>
      <div className="video-container">
        <video controls width="100%" className="video-player">
          <source src={videocafe} type="video/mp4" />
          Tu navegador no soporta el video HTML5.
        </video>
      </div>
    </section>
  );
}

export default Video;
