import ClientDb from "../DB/DbConn.js"



export async function AddRole(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body
    const {props,...reset}=bodydata
  
    
    var data=await ClientDb.role.create({
     data:reset?.data})
     
    if(data){
        return res.status(201).json({status:1,data,insert:true,...props})
    }else{
        return res.status(201).json({status:1,data:{},insert:false,...props})
    }
  
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
} finally{
    ClientDb.$disconnect()
} 
}




export async function GetRole(req, res) {
    try {
    ClientDb.$connect()
    var req_data=req.Req_By 
    var data=await ClientDb.role.findMany({
    where:{companyId:req_data?.company},include:{RoleOnPage:true,User:true,company:true}})
     
    if(data){
        return res.status(200).json({status:1,data})
    }else{
        return res.status(204).json({status:1,data:{}})
    }
 
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
}finally{
     ClientDb.$disconnect()
}  
}




export async function DeleteRole(req, res) {
    try {
    ClientDb.$connect()
    var data=req?.body
    var data=await ClientDb.role.delete({where:{name:data?.name,id:data?.id,companyId:data?.compid}})
    if(data){
        return res.status(200).json({status:1,data})
    }else{
        return res.status(204).json({status:1,data:{}})
    }
 
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
}finally{
     ClientDb.$disconnect()
}  
}





