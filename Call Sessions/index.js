const express = require('express');

const { getCall } = require('./getCalls');

setInterval(getCall, 3600000);
getCall();

const app = express();
app.use(express.json());

app.get('/api/messages', (req, res) => {
  console.log('Dont try to SNEEK IN!!!');
  res.status(200).json({ message: 'No sneaking allowed!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\nBot is listening on port ${PORT}`);
});
