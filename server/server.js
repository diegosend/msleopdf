require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const pdfParse = require('pdf-parse'); // Librería nueva (Pure JS)
const { guardarFactura } = require('./db'); // Asegúrate de tener tu archivo db.js
const OpenAI = require('openai');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(cors());
app.use(express.json());

app.post('/api/analyze-invoice', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se subió ningún archivo' });
    }

    console.log("Procesando archivo...");

    // 1. Extraemos el TEXTO del PDF (Mucho más rápido y sin errores de instalación)
    const data = await pdfParse(req.file.buffer);
    const textContent = data.text;

    // 2. Enviamos el texto a GPT-4o
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Eres un experto contable. Analiza el siguiente texto extraído de una factura.
                    Extrae los datos en JSON estricto:
                    {
                      "proveedor": "string",
                      "cuit": "XX-XXXXXXXX-X", 
                      "fecha": "YYYY-MM-DD",
                      "tipo_factura": "A, B o C",
                      "total": number
                    }
                    Si el texto está desordenado, usa tu lógica para encontrar el TOTAL final y el CUIT del emisor. Si no encuentras un dato, usa null.`
        },
        {
          role: "user",
          content: `Texto de la factura:\n\n${textContent}`
        }
      ],
      response_format: { type: "json_object" }
    });

    const extractedData = JSON.parse(completion.choices[0].message.content);
    console.log("Datos encontrados:", extractedData);
    
    res.json(extractedData);

  } catch (error) {
    console.error("Error procesando:", error);
    res.status(500).json({ error: 'Error al analizar la factura' });
  }
});

// Endpoint para guardar en SQL (Opcional, si ya creaste db.js)
app.post('/api/save-invoice', async (req, res) => {
    try {
        const result = await guardarFactura(req.body);
        res.json({ success: true, id: result.ID });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));