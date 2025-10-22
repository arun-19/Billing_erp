import ClientDb from "../DB/DbConn.js"



export async function AddCompany(req, res) {

    try {
  
    ClientDb.$connect()
    const {branch,...bodydata}=req?.body    
    var data=await ClientDb.company?.[branch ? "upsert": "create"] (branch ? {...bodydata?.data}:{
        data:bodydata?.data
    })

    if(data?.id){
         var id=data?.id
    //        const dateOfYear = new Date();
    // const current = String(dateOfYear.getFullYear()).slice(-2);
    // const next = String(dateOfYear.getFullYear() + 1).slice(-2);

    //     await ClientDb.finyear.create({data:{}})


    //      await ClientDb.finyear.create({data:{
    //           name: `${current}-${next}`,
    //           companyId: data.id,
    //           unique:String(dateOfYear.getFullYear())+"id-"+data?.id,
    //           year: String(dateOfYear.getFullYear()),
    //         }})
        await  ClientDb?.entryId?.createMany({data:[
            {
                entry:"purchase",pre:data?.name?.substring(0,3),seq:0,companyId:id,length:"8",seq:"1"
            },
             {
                entry:"sales",pre:data?.name?.substring(0,3),seq:0,companyId:id,length:"8",seq:"1"
            }
        ]})
        return res.status(201).json({status:1,data})
    }else{
        return res.status(201).json({status:0,data:{}})
    }
  
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
}  
}






export async function UpdateCompany(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body?.data
    const id=req?.body?.id
    
    var data=await ClientDb.company.update({
     data:bodydata,where:{id}})
     
    if(data){
        return res.status(201).json({status:1,data})
    }else{
        return res.status(201).json({status:1,data:{}})
    }
  ClientDb.$disconnect()
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
}  
}




export async function getCompany(req, res) {
      
    try { 
    var Commpany_data= await ClientDb.company.findMany({include:{email_phone:true,address:true}})
    if(Commpany_data){
       
       
        return  res?.status(200)?.json({status:200,data:Commpany_data})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
    return res.status(500).json({status:5,message:error})     
}  
}








