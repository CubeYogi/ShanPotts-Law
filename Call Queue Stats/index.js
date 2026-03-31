const restify = require('restify');
const { retrieveData } = require('./retrieve_data');
const { retrieveDrop } = require('./retrieve_drop');
const { config } = require('./config');

const server = restify.createServer();
server.use(restify.plugins.bodyParser({ maxBodySize: 0, mapParams: true }));


server.listen(process.env.PORT, () => {
    console.log(`\nBot is listening on port ${process.env.PORT}`);
    //retrieveData(config.Call_Track);
    //retrieveDrop(config.Call_Drop);
});


server.get('/api/messages', async (req, res) => {
    console.log('Dont try to SNEEK IN!!!');
    res.send(200, { message: 'No sneaking allowed!' });
});

server.post('/api/get_ph',
    async (req, res) => {
        console.log("Got Request");
        await retrieveData(config.Call_Track);
        res.send(200)
    }
);

server.post('/api/get_drop',
    async (req, res) => {
        console.log("Got Drop Request");
        await retrieveDrop(config.Call_Drop);
        res.send(200)
    }
);
