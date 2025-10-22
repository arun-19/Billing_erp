import ClientDb from "../DB/DbConn.js"



export async function AddUnit(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body

    var data=await ClientDb.unit.upsert({...bodydata})
     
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




export async function Updateunit(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body?.data
    const id=req?.body?.id
    var data=await ClientDb.unit.update({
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


export async function getunit(req, res) {
    try {
    var unit_data= await ClientDb.unit.findMany({})
    if(unit_data){
   return  res?.status(200)?.json({status:200,data:unit_data})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
    return res.status(500).json({status:5,message:error})     
}  
}





