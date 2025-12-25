'use client';
import { Firestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { User } from "firebase/auth";

interface LogData {
    action: string;
    details: string;
}

export const logActivity = async (firestore: Firestore, user: User, data: LogData) => {
    if (!firestore || !user) {
        console.error("Firestore or user not available for logging activity");
        return;
    }

    try {
        const activityLogsCollection = collection(firestore, 'users', user.uid, 'activity-logs');
        await addDoc(activityLogsCollection, {
            timestamp: serverTimestamp(),
            userEmail: user.email,
            action: data.action,
            details: data.details,
        });
    } catch (error) {
        console.error("Error logging activity: ", error);
    }
};
