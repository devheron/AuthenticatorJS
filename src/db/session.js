//import { generateToken } from '../utils/http.js';
import crypto from "crypto";
class SessionStore {
    constructor() {
        this.sessions = new Map();
        this.startCleanupInterval();
    }

    createSession(user) {
        const token = crypto.randomBytes(32).toString("hex");
        const expiresAt = Date.now() + (15 * 60 * 1000); // 15 minutes
        
        this.sessions.set(token,
             { userId: user.id, expiresAt, createdAt: Date.now() });
             // removi o createdAt: Date.now()
        return token;
    }

    getSession(token) {
        const session = this.sessions.get(token);
        
        if(!session) return null;

        if (session.expiresAt < Date.now()) {
            this.sessions.delete(token);
            return null;
        }
        return session;
    }

    destroySession(token) {
        this.sessions.delete(token);
    }

    cleanExpiredSessions() {
        const now = Date.now();
//        let cleanedCount = 0;

        for (const [token, session] of this.sessions.entries()) {
            if (session.expiresAt < now) {
                this.sessions.delete(token);
               // cleanedCount++;
            }
        }

       // if(cleanedCount > 0) {
       //     console.log(`Cleaned up ${cleanedCount} expired sessions`);
       // }
    }

    startCleanupInterval() {
        setInterval(() => this.cleanExpiredSessions(), 5 * 60 * 1000); // Clean every 5 minutes
    }
    
    getActiveSessionsCount() {
        return this.sessions.size;
    }

}

export const sessionStore = new SessionStore();