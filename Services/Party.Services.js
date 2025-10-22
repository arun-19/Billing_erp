import ClientDb from "../DB/DbConn.js"



export async function AddParent(req, res) {

    try {
        
  
    ClientDb.$connect()
    const bodydata=req?.body
    var data=await ClientDb.parent.createMany({
     data:bodydata})
     
    if(data){
        return res.status(201).json({status:1,data,insert:true})
    }else{
        return res.status(201).json({status:1,data:{},insert:false})
    }
  ClientDb.$disconnect()
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
}  
}






export async function UpdateParent(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body?.data
    const id=req?.body?.id
    var data=await ClientDb.parent.update({
     data:bodydata,where:{id}})
     
    if(data){
        return res.status(201).json({status:1,data})
    }else{
        return res.status(201).json({status:1,data:{}})
    }
 
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
}
finally{
    ClientDb.$disconnect()
}  
}


export async function getParent(req, res) {
    try {
    var Commpany_data= await ClientDb.parent.findMany({})
    if(Commpany_data){
   return  res?.status(200)?.json({status:200,data:Commpany_data})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
    return res.status(500).json({status:5,message:error})     
}  
}






export async function AddParty(req, res) {

    try {
        
  
    ClientDb.$connect()
    const bodydata=req?.body

    console.log(req?.body);
    
    var data=await ClientDb.party.create({
        data:bodydata
    })

    console.log(data?.id);
    
    if(data?.id){
        return res.status(201).json({status:1,data})
    }else{
        return res.status(201).json({status:0,data:{}})
    }
  
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
}  
}






export async function UpdateParty(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body?.data
    const id=req?.body?.id
    var data=await ClientDb.party.update({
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




export async function getParty(req, res) {
      
    try { 
    var Commpany_data= await ClientDb.party.findMany({include:{email_phone:true,address:true}})
    if(Commpany_data){
   return  res?.status(200)?.json({status:200,data:Commpany_data})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
    return res.status(500).json({status:5,message:error})     
}  
}



