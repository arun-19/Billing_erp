import ClientDb from "../DB/DbConn.js";
import ConvertBigInts from "../utils/converttoBigInt.js";


export async function GetProduct(req, res) {
  try {
    const company=req?.Req_By.company
    const product=req?.query?.product
       
    var Product_data= await ClientDb.product.findMany(company ? {where:{companyId:company},include: product ? {barcode:true} : {barcode:{orderBy:{effect_from:"desc"}}}} : {include:{barcode:true}})
    const filterProduct= product ? Product_data : Product_data?.map((data)=>{
        const {barcode,...reset}=data 
        var [barcode_data]=barcode || [{}]

        return {...reset,barcode:barcode_data}
    })

    
    
    if(filterProduct?.length>0){
   return  res?.status(200)?.json({status:200,data:filterProduct})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
    return res.status(500).json({status:5,message:error})     
}   
}




export async function GetBarcode(req, res) {
  try {
    const company=req?.Req_By.company   
    var Product_data= await ClientDb.barcode.findMany(company ? {where:{companyId:company},include:{Product_data:true}} : {include:{Product_data:true}})
   
    if(Product_data){
   return  res?.status(200)?.json({status:200,data:Product_data})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
    return res.status(500).json({status:5,message:error})     
}   
}



export async function GetProductStockById(req, res) {

    //console.log(req);
    
  try {
    const company=req?.Req_By.company   
    const Id=req?.query?.Id
    var Product_Stock= await ClientDb?.stockzone?.aggregate({_sum:{qty:true},where:{item:Id,companyId:String(company)}})
    console.log(Id,Product_Stock);
    
    if(Product_Stock){
   return  res?.status(200)?.json({status:200,data:ConvertBigInts(Product_Stock)})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
    console.log(error);
    
    return res.status(500).json({status:5,message:error})     
}   
}

export async function GetProductById(req, res) {
    const company=req?.Req_By?.company
    
    const where=req?.query
  try {
    var Product_data= await ClientDb.product.findUnique({where:{companyId:company,...where}})

    const salesSum = await ClientDb.stockzone.aggregate({
      _sum: {
        qty: true,
      },
      where:{item:Product_data?.id},
    });
    
    if(Product_data){
   return  res?.status(200)?.json({status:200,data:{...Product_data,stockqty:salesSum}})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
    return res.status(500).json({status:5,message:error})     
}   
}


export async function AddProduct(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body
    var data=await ClientDb.product.create({
     data:bodydata})

     
     
    if(data){
    //   await ClientDb?.stockzone?.create({data:bodydata})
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


export async function Updateproduct(req, res) {
    try {
    ClientDb.$connect()
    const bodydata=req?.body?.data
    const id=req?.body?.id
    var data=await ClientDb.product.update({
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





