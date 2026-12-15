# Notion Bookshelf Widget

Widget web dinamico progettato per essere incorporato in Notion tramite blocco Embed. Il progetto si collega a un database Notion tramite le API ufficiali e genera una libreria visiva suddivisa per anno, raffigurando le costine dei libri letti.

## Funzionalità principali

- **Sincronizzazione con Notion:** recupera automaticamente dal database tutti i volumi contrassegnati come `Letto`.
- **Suddivisione per anno:** raggruppa e ordina le letture in scaffali annuali con intestazione dedicata e riepilogo sintetico di libri e pagine accanto all'anno.
- **Dimensioni dinamiche:** calcola lo spessore di ogni costina in proporzione al numero di pagine del libro.
- **Gestione avanzata dei colori:** supporta sia una palette di nomi predefiniti (`Rosa`, `Salvia`, `Ottanio`, `Bordeaux`, ...) sia qualsiasi codice esadecimale (`#HEX`), adattando automaticamente il contrasto del testo in base alla luminosità dello sfondo.
- **Anteprima copertina:** mostra una scheda con copertina, autore e numero di pagine al passaggio del cursore su una costina.
- **Ordinamento interattivo:** consente di riordinare i libri per inserimento, ordine alfabetico, numero di pagine o colore.

## Architettura del progetto

Il progetto separa la logica di recupero dati (eseguita su server) dalla visualizzazione grafica (eseguita nel browser) in modo da mantenere al sicuro le chiavi di accesso a Notion:

- **`api/books.js` (Backend):** funzione eseguita sui server di Vercel ogni volta che il widget viene aperto. Legge le credenziali dalle variabili d'ambiente protette, interroga il database Notion e invia al frontend i dati essenziali dei libri in formato JSON.
- **`public/index.html` (Frontend):** pagina web in HTML, CSS e JavaScript che riceve i dati dal backend e genera dinamicamente gli scaffali e le costine sullo schermo.
- **`package.json` (Configurazione):** dichiara le librerie esterne necessarie al progetto (`@notionhq/client` per comunicare con Notion) che Vercel installa automaticamente durante il deploy.

## Configurazione e deploy

### 1. Requisiti su Notion
Il database deve includere le seguenti proprietà:
- `Titolo` (Title)
- `Autore` (Text o Select)
- `Copertina` (Files & media)
- `Stato` (Status, con opzione `Letto`)
- `Pagine totali` (Number)
- `Anno` (Select)
- `Colore costina` (Text o Select)

### 2. Creazione dell'integrazione API
1. Accedere a [notion.so/my-integrations](https://www.notion.so/my-integrations) e creare una nuova integrazione interna.
2. Copiare il **Secret Token** generato.
3. Aprire il database su Notion, cliccare sul menu `...` in alto a destra, selezionare **Connections** e collegare l'integrazione appena creata.
4. Copiare il **Database ID** dall'URL della pagina del database.

### 3. Deploy su Vercel
1. Importare il repository su [Vercel](https://vercel.com).
2. Nella sezione **Environment Variables**, configurare le seguenti chiavi:
  - `NOTION_TOKEN`: il token segreto dell'integrazione Notion.
  - `NOTION_DATABASE_ID`: l'identificativo di 32 caratteri del database.
3. Avviare il deploy e copiare l'URL pubblico generato.

### 4. Integrazione in Notion
Nella pagina Notion desiderata, digitare `/embed`, incollare l'URL del progetto Vercel e ridimensionare il blocco.