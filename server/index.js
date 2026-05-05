const http = require('http');
const { WebSocketServer } = require('ws');
require('dotenv').config()


const url = require('url');
const uuidv4 = require('uuid').v4;

const server = http.createServer();
const wsServer = new WebSocketServer({ server });
const port = Number(process.env.PORT) || 8000;

const connections = {};
const users = {};

const handleMessage = (bytes, uuid) => {
    const message = JSON.parse(bytes.toString());
    const user = users[uuid];
    user.state = message;

    broadcastUsers();
}

const handleClose = (uuid) => {
    delete connections[uuid];
    delete users[uuid];

    broadcastUsers();
}

// broadcast (one to many) the most up to date version of the data
const broadcastUsers = () => {
    Object.keys(connections).forEach(connectionId => {
        const connection = connections[connectionId];
        const message = JSON.stringify({ selfId: connectionId, users });
        connection.send(message);
    });
}

wsServer.on("connection", (connection, request) => {
    // ws://localhost:8000

    const { username } = url.parse(request?.url, true).query;
    const uuid = uuidv4();

    // broadcast // fan out
    connections[uuid] = connection;

    users[uuid] = {
        username,
        state: {}
    };

    connection.on("message", message => handleMessage(message, uuid));
    connection.on("close", () => handleClose(uuid));
});

server.listen(port, () => {
    console.log(`WebSocket server is running on port ${port}` );
});