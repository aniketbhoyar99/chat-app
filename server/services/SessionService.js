// In-memory session service
// Tracks user sessions using a Map structure

class SessionService {
  constructor() {
    // Map<userId, Set<socketId>>
    this.userSessions = new Map();
  }

  async initialize() {
    // No initialization needed for in-memory service
    console.log("SessionService initialized (in-memory)");
  }

  async disconnect() {
    // Clear all sessions
    this.userSessions.clear();
    console.log("SessionService disconnected");
  }

  async addUserSession(userId, socketId) {
    if (!this.userSessions.has(userId)) {
      this.userSessions.set(userId, new Set());
    }
    this.userSessions.get(userId).add(socketId);
  }

  async getUserSessionsCount(userId) {
    const sessions = this.userSessions.get(userId);
    return sessions ? sessions.size : 0;
  }

  async removeUserSession(userId, socketId) {
    const sessions = this.userSessions.get(userId);
    if (sessions) {
      sessions.delete(socketId);
      if (sessions.size === 0) {
        this.userSessions.delete(userId);
      }
    }
  }

  async removeAllUserSessions(userId) {
    this.userSessions.delete(userId);
  }

  async isUserOnline(userId) {
    const count = await this.getUserSessionsCount(userId);
    return count > 0;
  }
}

export default new SessionService();
