const app = require('./app');
const dotenv = require('dotenv'); 
const connectDB = require('./config/db');

dotenv.config();
connectDB(); 

const PORT = process.env.PORT || 3000; 

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);  
}).on('error', (err) => {
  console.error('Failed to start the server:', err.message);
}); 