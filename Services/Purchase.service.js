import ClientDb from "../DB/DbConn.js";
import ConvertBigInts from "../utils/converttoBigInt.js";


export async function GetPurchase(req, res) {
  try {
   var  user= req?.Req_By
   var {save,where}=req?.query || {}
   var save_cond=save=="true" ? true : false
   var Product_data= await ClientDb.purchase.findMany({where:{companyId:String(user?.company),user:String(user?.userid),...(save ? {save:save_cond,...where} : where)}})
    if(Product_data){
       return  res?.status(200)?.json({status:200,data:ConvertBigInts(Product_data)})
    }else{
       return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
console.log(error);

    return res.status(500).json({status:5,message:error})     
}   
}



export async function GetPurchaseP(req, res) {
  try {
   var  user= req?.Req_By
   var {where}=req?.query || {}
   var Product_data= await ClientDb.purchaseP.findMany({where:{companyId:user?.company,...where},include:{purchase:true,party_data:true}})
    if(Product_data){
       return  res?.status(200)?.json({status:200,data:ConvertBigInts(Product_data)})
    }else{
       return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
console.log(error);

    return res.status(500).json({status:5,message:error})     
}   
}


export async function AddPurchase(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body
    var data=await ClientDb.purchase.upsert({...bodydata})
    if(data?.Id){
        return res.status(201).json({status:1,data:{id:data?.Id}})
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



export async function  Update_PurchasePwithPurchase(req, res) {
    try {
    ClientDb.$connect()
    const Purchasep=req?.body
    var data=await ClientDb.purchaseP.update(Purchasep)
    
     if(data?.Id){
        return res.status(201).json({status:1,data:{...data}})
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


export async function SubmitPurchase(req, res) {
     const {ids,type,...bodydata}=req?.body
    var User=req?.Req_By 
//    console.log("12231ntry/",req?.body);
    
    var Ids_con=ids?.map((data)=>Number(data))
    
    try {
    ClientDb.$connect()
     const entryid =req?.entryId ?  req?.entryId : req?.body?.entryId;
  
    const filedata=req?.file
     const entryId_chck= await ClientDb.purchaseP.findFirst({where:{entryId:entryid}})
    
     if(entryId_chck?.Id){
     var currententryId=await ClientDb.entryId?.findFirst({where:{entry:type,companyId:User?.company}})
       if(currententryId?.Id){
       var entry=await ClientDb.entryId?.update({where:{entry:type,Id:currententryId?.Id},data:{seq:String(Number(currententryId?.seq)+1)}})
        const recreateentryId=entry?.pre+"/"+ String(entry?.seq).padStart(entry?.length,"0") 
        req.entryId=recreateentryId
        return SubmitPurchase(req,res)
       }
    }
    var data=await ClientDb.purchaseP.create({data:entryid ? {...bodydata,userId:Number(bodydata?.userId),file:filedata?.filename,ftype:filedata?.mimetype,companyId:Number(bodydata?.companyId),entryId:entryid} :  {...bodydata,userId:Number(bodydata?.userId),file:filedata?.filename,ftype:filedata?.mimetype,companyId:Number(bodydata?.companyId)}})
    if(data?.Id){
       var purchase_sumbit=await ClientDb.purchase?.updateMany({where:{save:false,user:String(User?.userid),Id:{in:Ids_con}},data:{save:true,fk:data?.Id}})
        
        

       if(purchase_sumbit?.count>0){
         var currententryId=await ClientDb.entryId?.findFirst({where:{entry:type,companyId:User?.company}})

        const updatedRecords = await ClientDb.purchase.findMany({
                  where: {
                Id: { in: Ids_con },
                 },
                });


            
               
                
           var UpdateData=updatedRecords?.map((data)=>{
              const {Id,fk,...bal_data}=data
               return  {...bal_data,pfk:Id}  
             })

            if(updatedRecords?.length>0){

                const AddedStock=await ClientDb?.stockzone?.createMany({data:UpdateData})
                if(AddedStock?.count==0){
                     return res.status(201).json({status:0,data:{},error:"Stock Updation Failed"})
                }

            }else{
                return res.status(201).json({status:0,data:{},error:"Stock Updation Failed"})
            }


         if(currententryId?.Id){
        var entry=await ClientDb.entryId?.update({where:{entry:type,Id:currententryId?.Id},data:{seq:String(Number(currententryId?.seq)+1)}})
        const recreateentryId=entry?.pre+"/"+ String(entry?.seq).padStart(entry?.length,"0") 
       return res.status(201).json({status:1,data:{...purchase_sumbit,entryId:recreateentryId}})
       }
       return res.status(201).json({status:0,data:{}})
       
    }
       
    }else{
        return res.status(201).json({status:0,data:{}})
    }
  
} catch (error) {

    
    
    if(error?.code=="P2002"){
       var currententryId=await ClientDb.entryId?.findFirst({where:{entry:type,companyId:User?.company}})
       if(currententryId?.Id){
       var entry=await ClientDb.entryId?.update({where:{entry:type,Id:currententryId?.Id},data:{seq:String(Number(currententryId?.seq)+1)}})
        const recreateentryId=entry?.pre+"/"+ String(entry?.seq).padStart(entry?.length,"0") 
        req.entryId=recreateentryId
        return SubmitPurchase(req,res)
       }
       return  res.status(201).json({status:0,data:{}})
    }


    return res.status(500).json({status:5,message:error})   
    
      
} finally{
    ClientDb.$disconnect()
} 
}

export async function UpdatePurchase(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body?.data
    const id=req?.body?.id
    var data=await ClientDb.purchase.update({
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





