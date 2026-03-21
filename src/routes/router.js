import url from 'url';
import * as AuthController from '../controller/AuthController.js';
import { dbConfig } from '../db/database.js';
import { parseBody, getTokenFromHeader, sendJSONResponse } from "../utils/http.js";
import { sessionStore } from '../db/session.js';

export async function handleRequest(req, res) {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    try {
        if (path === '/api/register' && method === 'POST') {
               console.log("REGISTER ROUTE HIT")
         const body = await parseBody(req);
         //const body = req.body;
         const result = await AuthController.registerUser(body);
         return sendJSONResponse(res, 201, result);
        } 
        if(path === '/api/logout' && method === 'POST') {
            //const result = await AuthController.logoutUser(body);
            const token = getTokenFromHeader(req);

            if (!token){
                return sendJSONResponse(res, 401, { error: "No token provided" });
            }
            sessionStore.destroySession(token);
            return sendJSONResponse(res, 200, {message: "Logout sucessful"});
        }
        
        if(path === '/api/login' && method === 'POST') {
            console.log("LOGIN ROUTE HIT")
            // nao vamos usar o parsebody do http, vamos usar do server.js
            //const body = await parseBody(req); 
            const body = req.body;
            console.log("BODY:", body);
            const result = await AuthController.loginUser(body);
            console.log("RESULT:", result);
            return sendJSONResponse(res, 200, result);
        }
        /*if(path === '/api/refreshtoken' && method === 'POST') {
            const body = await parseBody(req);
            const result = await AuthController.refreshToken(body);
            return sendJSONResponse(res, 200, result);
        }*/
        if(path === '/api/me' && method === 'GET') {
            const token = getTokenFromHeader(req);
            if (!token) {
                return sendJSONResponse(res, 401, { error: 'No token provided' });
            }

            const session = sessionStore.getSession(token);
            if(!session){
                return sendJSONResponse(res, 401, {error: "No token provided"});
            }
            const userId = session.userId;

            const query = 'SELECT id, email, createdAt FROM users WHERE id = ?';
            dbConfig.query(query,[userId],(err,results)=>{
                if(err){
                    return sendJSONResponse(res,500,{error:"Database error"});
                }
                if(results.length === 0){
                    return sendJSONResponse(res, 404, {error: "User not found"});
                }
                return sendJSONResponse(res, 200, results[0]);
            });
            return;
        }
        if(path === '/api/users' && method === 'GET') {
            const token = getTokenFromHeader(req);
            if (!token) {
                return sendJSONResponse(res, 401, { error: 'No token provided' });
            }

            const session = sessionStore.getSession(token);
            if(!session){
                return sendJSONResponse(res, 401, {error: "Invalid session"});
            }
            const query = "SELECT id,email,createdAt FROM users";
            dbConfig.query(query,(err,results)=>{
                if(err){
                    return sendJSONResponse(res,500,{error:"database error"});
                }
                return sendJSONResponse(res,200,results);
            });
            return;
        }
        sendJSONResponse(res, 404, { error: 'Route not found' });
    } catch (error){
          console.error('Route error:', error);
          sendJSONResponse(res, 500, { error: 'Internal server error' });
    }
}
