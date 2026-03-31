const restify = require('restify');

const { getCall } = require('./getCalls');
const { getPSTN } = require('./getPSTN');

setInterval(()=>func(),3600000);
function func(){
  const now = new Date();
  const hour = now.getHours();
  if (hour === 8) { getPSTN() }
  getCall();
}

const server = restify.createServer();

server.use(restify.plugins.bodyParser({ maxBodySize: 0, mapParams: true }));

server.listen(process.env.PORT, () => {
  console.log(`\nBot is listening on port ${process.env.PORT}`);
});

server.get('/api/messages', async (req, res) => {
  console.log('Dont try to SNEEK IN!!!');
  res.send(200, { message: 'No sneaking allowed!' });
});
