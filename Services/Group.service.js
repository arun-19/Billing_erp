import ClientDb from "../DB/DbConn.js"

export async function getGroup(req, res) {
const company=req?.Req_By.company
const where=req?.query
try { 
var group_data= await ClientDb.group?.findMany({where:{companyId:company,...where}})


  if(group_data?.length>0){
     return  res?.status(200)?.json({status:200,data:group_data})
    }else{
     
     return  res?.status(201)?.json({status:200,data:[]})
    }

} catch (error) {
    return res.status(500).json({status:5,message:error})     
}  
}







export async function UpdateGroup(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body?.data
    const id=req?.body?.id
    var data=await ClientDb.group.update({
     data:bodydata,where:{id}})
     
    if(data){
        return res.status(201).json({status:1,data})
    }else{
        return res.status(201).json({status:1,data:{}})
    }
  
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
}finally{
    ClientDb.$disconnect()
}  
}




export async function AddGroup(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body
    var data=await ClientDb.group.upsert({...bodydata})
     
    if(data){
        return res.status(201).json({status:1,data})
    }else{
        return res.status(201).json({status:0,data:{}})
    }
  
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
} finally{
    ClientDb.$disconnect()
} 
}