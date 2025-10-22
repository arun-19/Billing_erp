
import jwt from "jsonwebtoken"
async function TokenGenerate(payload,key) {
return await jwt.sign(payload,key)
}

export default TokenGenerate