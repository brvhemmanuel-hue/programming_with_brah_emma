// Local development only. In production Vercel uses api/index.js (no app.listen).
import app from './app.js';
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API on http://localhost:${port}`));
