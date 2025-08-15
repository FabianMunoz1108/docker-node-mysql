const express = require("express");
const mysql = require("mysql2");

const app = express();
const port = 3000;

function connectWithRetry() {
  const connection = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "test"
  });

  connection.connect(err => {
    if (err) {
      console.error("⏳ MySQL no está listo, reintentando en 5 segundos...", err.message);
      setTimeout(connectWithRetry, 5000); // Espera 5s y vuelve a intentar
    } else {
      console.log("✅ Conectado a MySQL");

      app.get("/", (req, res) => {
        connection.query("SELECT * FROM users", (err, results) => {
          if (err) {
            res.status(500).send("Error en la consulta");
          } else {
            res.json(results);
          }
        });
      });

      app.listen(port, () => {
        console.log(`🚀 Servidor escuchando en http://localhost:${port}`);
      });
    }
  });
}

connectWithRetry();