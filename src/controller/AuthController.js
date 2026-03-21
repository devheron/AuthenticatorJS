import bcrypt from 'bcrypt';
import { dbConfig } from '../db/database.js';
import { sessionStore } from '../db/session.js';

// Function to create a new user
/*export const createUser = (req, res) => {
    const { email, password } = req.body;
    // Implementation for creating a new user
    const saltRounds = 10;
    bcrypt.hash(password, saltRounds, (err, hash) => {
        if (err) {
            return res.status(500).json({ error: 'Error hashing password' });
        }
        const newUser = new User(null, email, hash, new Date(), null);
        const query = 'INSERT INTO users (email, passwordHash, createdAt) VALUES (?, ?, ?)';
        dbConfig.query(query, [newUser.email, newUser.passwordHash, newUser.createdAt], (err, result) => {
            if (err) {
                return res.status(500).json({ error: 'Error creating user' });
            }
            newUser.id = result.insertId;
            res.status(201).json(newUser.toJson());
        }
    });
};*/

//Function to register a new user
export async function registerUser(body){

  const { email, password } = body;

  if(!email || !password){
    return { error: "Email and password required" };
  }

  if(password.length < 8){
    return { error: "Password must be at least 8 characters" };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if(!emailRegex.test(email)){
    return { error: "Invalid email format" };
  }

  try {

    // verifica se email já existe
    const [existing] = await dbConfig.promise().query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if(existing.length > 0){
      return { error: "User already exists" };
    }

    // hash da senha
    const hash = await bcrypt.hash(password,10);

    const [result] = await dbConfig.promise().query(
      "INSERT INTO users (email,passwordHash) VALUES (?,?)",
      [email,hash]
    );

    return {
      message: "User registered successfully",
      user:{
        id: result.insertId,
        email: email
      }
    };

  } catch(err){

    console.error(err);

    return { error: "Database error" };

  }

}

//logout user
export const logoutUser = (req,res)=>{
    const authHeader = req.headers["authorization"];
    if(!authHeader){
        return res.status(401).json({error:"no token"});
    }
    const token = authHeader.split(" ")[1];
    sessionStore.destroySession(token);

    res.json({message:"logout success"});
};

/*
// Function to refresh a user's token
export const refreshToken = (req, res) => {
    const { refreshToken } = req.body;
    // Implementation for refreshing a user's token
    const query = 'SELECT * FROM users WHERE refreshToken = ?';
    dbConfig.query(query, [refreshToken], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Error fetching user' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        const user = results[0];
        // Implementation for refreshing the user's token
        const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' });
        res.json({ token });
    });
};*/

// Function to get the current user's information
export const getCurrentUser = (req,res)=>{
    const userId = req.userId;
    const query = "SELECT id,email,createdAt FROM users WHERE id = ?";

    dbConfig.query(query,[userId],(err,results)=>{
        if(err){
            return res.status(500).json({error:"db error"});
        }
        res.json(results[0]);
    });

};

// Function to log in a user
export async function loginUser(body){
const { email, password } = body

console.log("LOGIN STEP 1")
if(!email || !password){
   return { error:"Email and password required" }
}

try{
const [rows] = await dbConfig.promise().query(
   "SELECT * FROM users WHERE email = ?",
   [email]
)

console.log("LOGIN STEP 2")
if(rows.length === 0){
   return { error:"User not found" }
}
const user = rows[0]
console.log("LOGIN STEP 3")
const match = await bcrypt.compare(password,user.passwordHash)

console.log("LOGIN STEP 4")
if(!match){
   return { error:"Invalid credentials" }
}

const token = sessionStore.createSession(user);

console.log("LOGIN STEP 5")
return {
   token,
   user:{
     id:user.id,
     email:user.email
   }
   
}
console.log("LOGIN STEP 6")
 }catch (error){
 console.error('Route error:', error);
 sendJSONResponse(res, 500, { error: 'Internal server error' });
}

}

// function to hash a password
export const hashPassword = (password) => {
    const saltRounds = 10;
    return new Promise((resolve, reject) => {
        bcrypt.hash(password, saltRounds, (err, hash) => {
            if (err) {
                reject(err);
            } else {
                resolve(hash);
            }
        });
    }
);};    

// function to compare a password with a hash
export const comparePassword = (password, hash) => {
    return new Promise((resolve, reject) => {
        bcrypt.compare(password, hash, (err, isMatch) => {
            if (err) {
                reject(err);
            } else {
                resolve(isMatch);
            }
        });
    });
};

/*
// function to generate a JWT token
export const generateToken = (user) => {
    return jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' });
};

// function to verify a JWT token
export const verifyToken = (token) => {
    return new Promise((resolve, reject) => {
        jwt.verify(token, SECRET_KEY, (err, decoded) => {
            if (err) {
                reject(err);
            } else {
                resolve(decoded);
            }
        });
    });
};

// function to generate a JWT token
export const generateToken = (user) => {
    return jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' });
};

// function to verify a JWT token
export const verifyToken = (token) => {
    return new Promise((resolve, reject) => {
        jwt.verify(token, SECRET_KEY, (err, decoded) => {
            if (err) {
                reject(err);
            } else {
                resolve(decoded);
            }
        });
    });
};

// function to generate a refresh token
export const generateRefreshToken = (user) => {
    const refreshToken = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '7d' });
    const query = 'UPDATE users SET refreshToken = ? WHERE id = ?';
    dbConfig.query(query, [refreshToken, user.id], (err, result) => {
        if (err) {
            console.error('Error updating refresh token:', err);
        }
    });
};

*/