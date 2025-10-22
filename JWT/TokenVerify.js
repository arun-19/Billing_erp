import jwt from "jsonwebtoken"
import ClientDb from "../DB/DbConn.js"
export async function Token_verify(req,res,next){            
const token=req?.cookies?.token
try {
if(token){
var data=jwt?.verify(token,process?.env?.JWT_KEY) 
if(!data) return  res.status(401).json({status:600,message:"Not Valid Token!"})
var UserRole=await ClientDb?.user?.findMany({where:{Id:data?.userid},select:{RoleOnpage:{include:{RoleOnPage:true}}}})
req.Req_By={...data,Pages:UserRole[0]}
next()
}else{
    res.status(401).json({status:600,message:"Not Valid Token!"})
}
} catch (error) {
      res.status(401).json({status:600,message:"Not Valid Token!"})
}


}