const { io } = require('socket.io-client');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'studyassistant_jnkk'; // From .env
const USER_ID_1 = '65d1a5e1e1a1a1a1a1a1a1a1'; // Mock ID
const USER_ID_2 = '65d2b6b2b2b2b2b2b2b2b2b2'; // Mock ID

const token1 = jwt.sign({ id: USER_ID_1, name: 'Student' }, JWT_SECRET);
const token2 = jwt.sign({ id: USER_ID_2, name: 'Mentor' }, JWT_SECRET);

const socket1 = io('http://localhost:5000/personal', { auth: { token: token1 } });
const socket2 = io('http://localhost:5000/personal', { auth: { token: token2 } });

socket1.on('connect', () => {
    console.log('Socket 1 connected');
    socket1.emit('join-chat', { senderId: USER_ID_1, receiverId: USER_ID_2 });

    setTimeout(() => {
        console.log('Socket 1 sending message');
        socket1.emit('send-private-message', {
            senderId: USER_ID_1,
            receiverId: USER_ID_2,
            text: 'Hello from Socket 1!'
        });
    }, 1000);
});

socket2.on('connect', () => {
    console.log('Socket 2 connected');
    socket2.emit('join-chat', { senderId: USER_ID_2, receiverId: USER_ID_1 });
});

socket2.on('receive-private-message', (data) => {
    console.log('Socket 2 received message:', data.text);
    if (data.text === 'Hello from Socket 1!') {
        console.log('SUCCESS: Message received correctly');
        process.exit(0);
    }
});

socket1.on('connect_error', (err) => console.error('Socket 1 error:', err.message));
socket2.on('connect_error', (err) => console.error('Socket 2 error:', err.message));

setTimeout(() => {
    console.error('Test timed out');
    process.exit(1);
}, 10000);
