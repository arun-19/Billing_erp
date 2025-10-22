import express from "express"
import ClientDb from "./DB/DbConn.js"
import cors from "cors"
import bodyParser from "body-parser"
import bcrit from "bcrypt"
import http from "http"
import {Server}  from "socket.io"
import TokenGenerate from "./JWT/TokenGenerate.js"
import {Comapany, Common, EntryId, Group, Party, Product, purchase, Role, Sales, unit} from "./Routes/index.js"
import { configDotenv } from "dotenv"
import cookieParser from "cookie-parser"
import { Token_verify } from "./JWT/TokenVerify.js"
import { upload } from "./Multer/Multer.js"
import nodeCron from "node-cron"
import ConvertBigInts from "./utils/converttoBigInt.js"




configDotenv()

const app=express()
app.use(cors({ credentials: true, origin: 'http://localhost:8990'}))
app.use(bodyParser?.urlencoded({extended:false}))
app.use(cookieParser());
app.use(bodyParser?.json())

async function startServer() {
  try {
    // Wait for database to initialize
    await ClientDb.$initialize();
    
    // Now start your server
    console.log('🚀 Starting server...');
    // Your server startup code here
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}




startServer();


// app.post("/file",upload?.single("file"),(req,res)=>{
//     console.log(req);
    
//     res?.json({sucess:true})
// })


// app.get("/getfile",(req,res)=>{
//     console.log(req);
    
//     res?.json({sucess:true})
// })


app.post("/addUser",Token_verify,async (req,res)=>{
    
    ClientDb.$connect()
    const bodydata=req?.body
  
    const hashedPassword = await bcrit.hash(bodydata?.Password,10)
    bodydata.Password=hashedPassword
    var data=await ClientDb.user.create({
     data:bodydata})
     
    if(data){
        return res.status(201).json(data)
    }
  ClientDb.$disconnect()
//var Usrdata=ClientDb.Commnts.findMany()
//console.log(Usrdata);

})






app.get("/getComment",async (req,res)=>{
   var Comment_data= await ClientDb.commnts.findMany({
        include:{
            UserIdref:true
        }
    })

    res?.status(300).json(Comment_data)
})


app.post("/verifyUser",async (req,res)=>{
    ClientDb.$connect()
    const bodydata=req?.body?.data
    var data=await ClientDb.user.findUnique({
        where:{user:bodydata?.user,company:bodydata?.company},
        include:{companyIdref:true}
     })
     const hashedPassword = await bcrit?.compare(bodydata?.Password,data?.Password) 
    if(hashedPassword){
        var token=await TokenGenerate({user:data?.user,userid:data?.Id,isAdmin:data?.isAdmin,superAdmin:data?.superAdmin,company:data?.company},process?.env?.JWT_KEY)
        return res.cookie("token",token || "",{
            secure:true,
            maxAge:24 * 60 * 60 * 1000,
        }).json({status:1,data:{message:"verification successed"}})
    }else{
        return res.status(201).json({status:0,data:{}})
    }

})

app.get("/company/getCompany",async (req, res)=> {
    try {
     var query_param=req?.query
     const isNotEmpty = Object.keys(query_param).length > 0;
     const parsed =query_param && Object.fromEntries(
         Object.entries(query_param).map(([key, value]) => [key, Boolean(value === 'true')])
    );
    

    var Commpany_data= await ClientDb?.company?.findMany(isNotEmpty ? {select:parsed}:{include:{email_phone:true,address:true, bank_details:true}})
    

    
    if(Commpany_data){
       
        
   return  res?.status(200)?.json({status:200,data:Commpany_data})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {

console.log(error);

    return res.status(500).json({status:5,message:error})     
}  
})







app.get("/company/getFinyear",async (req, res)=> {
   try { 
    var Commpany_data= await ClientDb.finyear.findMany({})
  
    
    if(Commpany_data){
       
        return  res?.status(200)?.json({status:200,data:ConvertBigInts( Commpany_data)})
    }else{

        return  res?.status(200)?.json({status:200,data:{}})
    }
} catch (error) {
    return res.status(500).json({status:5,message:error})     
} 
})



nodeCron.schedule('0 0 * * *', async () => {
  try {
    const dateOfYear = new Date();
    const current = String(dateOfYear.getFullYear()).slice(-2);
    const next = String(dateOfYear.getFullYear() + 1).slice(-2);

    const allCompanyData = await ClientDb.company.findMany();

    if (!allCompanyData?.length) {
      console.log("No companies found");
      return;
    }

    // Use Promise.all to properly await inserts
   
      
        
          await ClientDb.finyear.upsert({
            create: {
              name: `${current}-${next}`,
              unique:String(dateOfYear.getFullYear()),
              year: String(dateOfYear.getFullYear()),
            },update: {
              name: `${current}-${next}`,
              unique:String(dateOfYear.getFullYear()),
              year: String(dateOfYear.getFullYear()),
            },where:{
              unique:String(dateOfYear.getFullYear()),
              year: String(dateOfYear.getFullYear())
            }
          })
      
   
  } catch (error) {
    console.error("Cron job error:", error);
  }
});




app.use("/company",Token_verify, Comapany)
app.use("/common",Token_verify,Common)
app.use("/party",Token_verify,Party)
app.use("/unit",Token_verify,unit)
app.use("/product",Token_verify,Product)
app.use("/entry",Token_verify,EntryId)
app.use("/role",Role)
app.use("/purchase",Token_verify,purchase)
app.use("/group",Token_verify,Group)

app.use("/sales",Token_verify,Sales)


const server=http.createServer(app)
const io=new Server(server,{ 
    cors:"*",
    methods:["GET","POST"]
})

io.on("connection",(Socket)=>{
    Socket.on("message",(data)=>{
        console.log(Socket.id);
        
        Socket.broadcast.emit("recive",data)
    })
})



server.listen(3000,()=>{
console.log("Running...");

})
