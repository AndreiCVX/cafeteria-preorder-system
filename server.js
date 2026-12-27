// Starts the web server. app.js only builds and exports the app, so tests can import it without opening a port.
const app = require('./app');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Cafeteria Pre-order System running at http://localhost:${PORT}`));
