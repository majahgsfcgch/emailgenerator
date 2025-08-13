// routes/student.js

let broadcastFunction = null;

/**
 * Sets the broadcast function so other modules can trigger notifications.
 */
export const setBroadcaster = (fn) => {
    broadcastFunction = fn;
};

/**
 * Sends a real-time notification to all connected clients.
 */
export const notifyStudents = (subject, message) => {
    if (broadcastFunction) {
        broadcastFunction({
            subject,
            message,
            timestamp: new Date().toISOString(),
        });
    } else {
        console.warn('Broadcast function not set');
    }
};
