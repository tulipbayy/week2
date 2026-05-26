const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const postsRouter = require('./posts.js');
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/posts', postsRouter);

app.get('/', (req, res) => {
  res.send({ status: 'ok', message: 'Message board API is running.' });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

