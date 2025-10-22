import ClientDb from "../DB/DbConn.js"
import ConvertBigInts from "../utils/converttoBigInt.js";





export async function getAuthuntication(req,res){
    try {
        
    var data=req.Req_By
    var Commpany_data=data?.company ?  await ClientDb.company.findUnique({ where:{id:data?.company}}) : {}
    res.json({status:200,data:{...data,company_data:{...Commpany_data}}})
    } catch (error) {
     console.log(error);
        
    }
}




export async function get_User_Maped_OR_Company(req,res){
    try {  
    var params=req?.query
    var filter_feild=params?.feilds?.split(",")?.map((val)=>[val,true])
    var data=req.Req_By 


    var select_feilds=Object.fromEntries(filter_feild)
    var user_data=await ClientDb?.user?.findMany({select: select_feilds,where:{company:Number(params?.company) || null}}) 
     res.json({status:200,data:user_data})
    } catch (error) {
        console.log(error);
        
    }
}

export async function getState(req, res) {
    try {
         
    ClientDb.$connect()
    
    var data=await ClientDb.state.findMany({})
     
    if(data){

        const state_data=data?.map((data)=>{return {name:data.state,id:data.id}})
        return res.status(200).json({status:1,data:state_data})
    }else{
        return res.status(200).json({status:1,data:{}})
    }

} catch (error) {
    return res.status(500).json({status:5,message:error})     
}
}





export async function getDistrict(req, res) {
    try {
         
    ClientDb.$connect()
    
    var data=await ClientDb.district.findMany({})
     
    if(data){
        const dis_data=data?.map((data)=>{return {name:data.district,id:data.id,...data}})
        return res.status(200).json({status:1,data:dis_data})
    }else{
        return res.status(200).json({status:1,data:{}})
    }

} catch (error) {
    return res.status(500).json({status:5,message:error})     
}
}






export async function CommonCreate(req, res) {
    try {
    
    const {table,data,multiple,props}=req?.body
    
    
    ClientDb.$connect() 
    var created_data=await ClientDb?.[table]?.[multiple ? 'create' : 'createMany']({data:data})
    if(created_data){
        return res.status(200).json({status:1,data:created_data,insert:true,...props})
    }else{
        return res.status(204).json({status:0,data:{},insert:true})
    }
 
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:500,message:error})     
}finally{
     ClientDb.$disconnect()
}  
}





export async function CommonUpdate(req, res) {
    try {
        const {table,where,data,props}=req?.body
    ClientDb.$connect() 
    var update_data=await ClientDb?.[table]?.update({where:where,data:data})
    if(update_data){
        return res.status(200).json({status:1,data:update_data,update:true,...props})
    }else{
        return res.status(204).json({status:0,data:{},update:false,...props})
    }
 
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:500,message:error})     
}finally{
     ClientDb.$disconnect()
}  
}


export async function CommonDelete(req, res) {
    try {
        const {table,where,data,props}=req?.body
    ClientDb.$connect() 
    var update_data=await ClientDb?.[table]?.delete({where:where})
   
    
    if(update_data){
        return res.status(200).json({status:1,data:ConvertBigInts(update_data),delete:true,...props})
    }else{
        return res.status(204).json({status:0,data:{},delete:false,...props})
    }
 
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:500,message:error})     
}finally{
     ClientDb.$disconnect()
}  
}
