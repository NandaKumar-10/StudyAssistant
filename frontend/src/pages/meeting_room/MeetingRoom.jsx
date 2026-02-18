import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Meeting.css';
import { JitsiMeeting } from '@jitsi/react-sdk';

const MeetingRoom = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([
        { id: 1, text: "Hey, are you ready for the meeting?", sender: "me", time: "10:00 AM" },
        { id: 2, text: "Yes, I am setting up my environment now.", sender: "other", time: "10:01 AM" },
        { id: 3, text: "Great! Let's discuss the project roadmap.", sender: "me", time: "10:02 AM" },
        { id: 4, text: "Sure, let me share my screen in a bit.", sender: "other", time: "10:03 AM" },
        { id: 5, text: "Okay, waiting.", sender: "me", time: "10:04 AM" },
        { id: 6, text: "Can you hear me clearly?", sender: "other", time: "10:05 AM" },
        { id: 7, text: "Yes, clear as day!", sender: "me", time: "10:05 AM" },
        { id: 8, text: "Perfect. Let's start with the frontend tasks.", sender: "other", time: "10:06 AM" },
        { id: 9, text: "I'll take the chat component.", sender: "me", time: "10:07 AM" },
        { id: 10, text: "Cool, I'll handle the backend API.", sender: "other", time: "10:08 AM" },
    ]);

    return (
        <div className="meeting-room-container">
            <button className="back-button" onClick={() => navigate(-1)}>
                &larr; Back
            </button>
            <div className='left-video'>
                <JitsiMeeting
                    domain="meet.jit.si"
                    roomName="DSARoom1_UniqueRoomId"
                    configOverwrite={{
                        startWithAudioMuted: true,
                        disableModeration: true,
                    }}
                    interfaceConfigOverwrite={{
                        DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
                    }}
                    userInfo={{
                        displayName: "Your Name",
                    }}
                    getIFrameRef={(iframeRef) => {
                        iframeRef.style.height = '100%';
                        iframeRef.style.width = '100%';
                    }}
                />
            </div>
            <div className='right-chat'>
                <h2>Chat</h2>
                <div className='top-chat'>
                    {messages.map((msg) => (
                        <div className={`message-row ${msg.sender === "me" ? "left" : "right"}`} key={msg.id}>
                            <p className='text'>{msg.text}</p>
                            <span className='time'>{msg.time}</span>
                        </div>
                    ))}
                </div>
                <div className='input-area'>
                    <input type="text" placeholder='Type a message...' />
                    <button>Send</button>
                </div>
                <div className='bottom-summary'>
                    <h2>Summary</h2>
                    <p>The meeting was about the project roadmap and the frontend and backend tasks.</p>
                </div>
            </div>
        </div>
    );
};

export default MeetingRoom;
