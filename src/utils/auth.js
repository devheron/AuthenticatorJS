// crypto and hash password
import crypto from 'crypto';
import { crc32 } from 'zlib';   

// function to hash a password
export const hashPassword = (password) => {
    const salt = crypto.randomBytes(16).toString('hex');

    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');

    return { salt, hash };
}

export const comparePassword = (password, salt, hash) => {
    const hashToCompare = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');

    return hash === hashToCompare;
}

export const generateToken = () => {
    return crypto.randomBytes(64).toString('hex');
}

export const verifyToken = (token) => {
return token && token.length > 0;
}

// Quando o usuário se registra:
// const { hash, salt } = hashPassword("senha123");
// Guardamos: salt e hash no banco

// Quando o usuário faz login:
// const senhaCorreta = verifyPassword("senha123", salt, hash);
// Retorna: true ou false
