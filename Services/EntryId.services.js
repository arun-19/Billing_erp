import ClientDb from "../DB/DbConn.js"

export async function getEntryId(req, res) {
const company=req?.Req_By.company
const entry=req?.query?.entry
try { 
var Entry_data= await ClientDb.entryId[entry ? "findFirst":"findMany"]({where:entry ? {companyId:company,entry:entry} : {companyId:company}})


  
if(!entry){
     return  res?.status(200)?.json({status:200,data:Entry_data})
    }
    console.log(Entry_data);
    
    if(Entry_data){
        const Entry=String(Number(Entry_data?.seq)+1).padStart(Number(Entry_data?.length),'0')
        return  res?.status(200)?.json({status:200,entryId:Entry_data?.pre+"/"+Entry})
    }else{
        return  res?.status(200)?.json({status:200})
    }
} catch (error) {
    return res.status(500).json({status:5,message:error})     
}  
}







export async function AddEntryId(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body
    var data=await ClientDb.entryId.create({
     data:bodydata})

     
     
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