import ClientDb from "../../DB/DbConn.js"
import ConvertBigInts from "../../utils/converttoBigInt.js"

async function StockCheckup(params) {

  var Product_Stock= await ClientDb[params?.table]?.aggregate({_sum:{qty:true},where:{item:params?.item,companyId:String(params?.companyId)}})
    if(Product_Stock){
   return  {stock:Product_Stock?._sum?.qty}
    }else{

        return  {stock:null}
    }
    
}

export default StockCheckup