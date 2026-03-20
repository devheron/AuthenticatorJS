export class User {
    constructor(id, email, passwordHash, createdAt, refreshToken) {
        this.id = id;
        this.email = email;
        this.passwordHash = passwordHash;
        this.createdAt = createdAt;
        this.refreshToken = refreshToken;
    }

    // Method to convert the User instance to a JSON object
    toJson() {
        return {
            id: this.id,
            email: this.email,
            createdAt: this.createdAt
        };
    }
}
