
/*export function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch (err) {
                reject(err);
            }
        });
    });
}*/
export function parseBody(req) {

  return new Promise((resolve, reject) => {

    let body = ""

    req.on("data", chunk => {
      body += chunk.toString()
    })

    req.on("end", () => {

      if(!body){
        resolve({})
        return
      }

      try{
        resolve(JSON.parse(body))
      }
      catch(err){
        reject(err)
      }

    })

  })

}

export function getTokenFromHeader(req) {
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.split(' ')[1];
    }
    return null;
}

export function sendJSONResponse(res, statusCode, data) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}

/* Configura cabeçalhos CORS
 * CORS = Cross-Origin Resource Sharing
 * Permite que o frontend acesse a API de outro domínio */
export function setCORSHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

