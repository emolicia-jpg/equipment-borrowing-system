require('dotenv').config();

const app = require('./app');

console.log('Imported app type:', typeof app);
console.log('Has listen method:', typeof app.listen);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});