import React, { useState, useEffect, useCallback } from 'react';
import { Mail, Bell, Clock, Info, CheckCircle } from 'lucide-react';

const StudentPortal = () => {
  
    const [messages, setMessages] = useState([]);
    const [status, setStatus] = useState('Connecting...');

    
    const formatTimestamp = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleString();
    };

   
    const connectWebSocket = useCallback(() => {
        const ws = new WebSocket('ws://localhost:3000');

        ws.onopen = () => {
            console.log('WebSocket connection established');
            setStatus('Connected');
        };

        ws.onmessage = (event) => {
            console.log('Message received:', event.data);
            try {
                const newMessage = JSON.parse(event.data);
                setMessages(prevMessages => [newMessage, ...prevMessages]); 
            } catch (e) {
                console.error('Failed to parse message:', e);
            }
        };

        ws.onclose = () => {
            console.log('WebSocket connection closed');
            setStatus('Disconnected');
            // Attempt to reconnect after a delay
            setTimeout(connectWebSocket, 5000);
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            setStatus('Connection Error');
        };

        // Cleanup function for useEffect
        return () => {
            ws.close();
        };
    }, []);

    useEffect(() => {
        const cleanup = connectWebSocket();
        return () => cleanup();
    }, [connectWebSocket]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex flex-col items-center p-8 font-sans">
            {/* Animated Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
                <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-2000"></div>
            </div>

            {/* Main Card Container */}
            <div className="relative w-full max-w-4xl bg-white/70 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-4">
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 rounded-2xl shadow-lg">
                            <Mail className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-900 bg-clip-text text-transparent">
                                Student Portal
                            </h1>
                            <p className="text-gray-600 mt-2 text-lg">Your real-time notifications</p>
                        </div>
                    </div>
                    {/* Connection Status */}
                    <div className={`flex items-center space-x-2 px-4 py-2 rounded-full border shadow-sm ${status === 'Connected' ? 'bg-emerald-100 border-emerald-200' : 'bg-red-100 border-red-200'}`}>
                        <div className={`w-3 h-3 rounded-full ${status === 'Connected' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                        <span className={`font-semibold text-sm ${status === 'Connected' ? 'text-emerald-700' : 'text-red-700'}`}>
                            {status}
                        </span>
                    </div>
                </div>

                <div className="bg-white/80 rounded-2xl shadow-inner border border-gray-100 p-6 max-h-96 overflow-y-auto custom-scrollbar">
                    {/* Message List Header */}
                    <div className="flex items-center space-x-2 pb-4 border-b border-gray-200 mb-4 sticky top-0 bg-white/80 backdrop-blur-sm z-10">
                        <Bell className="w-6 h-6 text-indigo-600" />
                        <h2 className="text-2xl font-semibold text-gray-800">Notifications</h2>
                    </div>

                    {messages.length === 0 ? (
                        <div className="text-center text-gray-500 py-8">
                            <p>No new notifications. You're all caught up! 🎉</p>
                        </div>
                    ) : (
                        messages.map((msg, index) => (
                            <div key={index} className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                        <Info className="w-5 h-5 text-blue-500" />
                                        <p className="font-semibold text-gray-900 text-lg">{msg.subject}</p>
                                    </div>
                                    <div className="flex items-center space-x-1 text-gray-500 text-xs">
                                        <Clock className="w-3 h-3" />
                                        <span>{formatTimestamp(msg.timestamp)}</span>
                                    </div>
                                </div>
                                <p className="text-gray-700 pl-7">{msg.message}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>
            {/* Custom Scrollbar CSS */}
            <style jsx="true">{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #d1d5db;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #9ca3af;
                }
            `}</style>
        </div>
    );
};

export default StudentPortal;

