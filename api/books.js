// Importazione del client ufficiale di Notion per interrogare il database
const { Client } = require('@notionhq/client');

// Inizializzazione di Notion leggendo il token dalle variabili d'ambiente di Vercel
const notion = new Client({ auth: process.env.NOTION_TOKEN });

// Mappa dei colori predefiniti: traduce il nome scritto su Notion in un codice esadecimale (HEX)
const COLOR_MAP = {
  Rosa: '#F4C2C2',
  Corallo: '#F28482',
  Bordeaux: '#722F37',
  Rosso: '#D62828',
  Arancio: '#F4A261',
  Senape: '#E9C46A',
  Giallo: '#FAF0CA',
  Salvia: '#A8D5BA',
  Verde: '#52B788',
  Bosco: '#2D6A4F',
  Azzurro: '#A7C7E7',
  Ottanio: '#2A9D8F',
  Blu: '#264653',
  Lilla: '#C3B1E1',
  Viola: '#7B2CBF',
  Panna: '#FAF3DD',
  Beige: '#EAE0D5',
  Marrone: '#7F5539',
  Grigio: '#CED4DA',
  Nero: '#212529',
  default: '#EAE0D5'
};

// Calcola la luminosità di un colore HEX per capire se il testo sopra deve essere bianco o nero
function isColorDark(hex) {
  const cleanHex = hex.replace('#', '');
  if (cleanHex.length !== 6) return false;
  
  // Converte le coppie esadecimali in valori RGB (Rosso, Verde, Blu)
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  
  // Formula standard per la luminosità percepita dall'occhio umano
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 128; // Se è minore di 128 il colore è scuro -> testo bianco
}

// Funzione principale eseguita ogni volta che il widget chiede i libri a /api/books
module.exports = async (req, res) => {
  // Permette al browser di leggere i dati senza blocchi CORS (Cross-Origin Resource Sharing)
  res.setHeader('Access-Control-Allow-Origin', '*');

  try {
    // Interrogazione del database Notion filtrando solo i libri con Stato = "Letto"
    const response = await notion.databases.query({
      database_id: process.env.NOTION_DATABASE_ID,
      filter: {
        property: 'Stato',
        status: { equals: 'Letto' }
      }
    });

    // Trasformazione dei dati complessi di Notion in un array JSON pulito e leggero per il frontend
    const books = response.results.map((page) => {
      const p = page.properties;

      // Estrazione di ogni campo controllando che esista (usando ?. per evitare errori se una cella è vuota)
      const title = p.Titolo?.title?.[0]?.plain_text || 'Senza titolo';
      const author = p.Autore?.rich_text?.[0]?.plain_text || p.Autore?.select?.name || '';
      const pages = p['Pagine totali']?.number || 250;
      const year = p.Anno?.select?.name || '2026';

      // Lettura del colore (funziona sia se la colonna su Notion è di tipo Text, sia se è Select)
      const rawColor = p['Colore costina']?.rich_text?.[0]?.plain_text?.trim()
                    || p['Colore costina']?.select?.name
                    || 'default';

      // Se l'utente ha scritto un codice HEX lo usa diretto altrimenti cerca il nome nella mappa
      const finalColor = rawColor.startsWith('#')
        ? rawColor
        : (COLOR_MAP[rawColor] || COLOR_MAP.default);

      // Estrazione dell'URL della copertina (sia caricata come file su Notion, sia come link esterno)
      const fileObj = p.Copertina?.files?.[0];
      const cover = fileObj?.file?.url || fileObj?.external?.url || '';

      return {
        id: page.id,
        title,
        author,
        pages,
        year,
        color: finalColor,
        isDark: isColorDark(finalColor),
        cover
      };
    });

    // Restituzione della lista dei libri al frontend con stato 200 (OK)
    res.status(200).json(books);
  } catch (error) {
    // In caso di errore
    res.status(500).json({ error: error.message });
  }
};