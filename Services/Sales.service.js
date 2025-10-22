import ClientDb from "../DB/DbConn.js";
import ConvertBigInts from "../utils/converttoBigInt.js";
import StockCheckup from "./Stock/stocheck.js";

export async function GetSales(req, res) {
  try {
    const user = req?.Req_By;
    const { save, where } = req?.query || {};
    const save_cond = save == "true" ? true : false;
    
    const salesData = await ClientDb.sales?.findMany({
      where: {
        companyId: String(user?.company),
        user: String(user?.userid),
        ...(save ? { save: save_cond, ...where } : where)
      },
    include:{item_data:{select:{Product_data:{select:{description:true}}}}}
    });

  
    

    if (salesData) {
      return res?.status(200)?.json({ status: 200, data: ConvertBigInts(salesData) });
    } else {
      return res?.status(200)?.json({ status: 200, data: {} });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: 5, message: error });
  }
}




export async function GetGstTemplate(req, res) {
  try {
    const user = req?.Req_By;
    const { fk } = req?.query || {};
    
    console.log("fk", req?.query);
    
    // Use $queryRaw instead of $executeRaw for SELECT queries
    const salesData = await ClientDb.$queryRaw`
      SELECT ord, gst_desc, gst_amt FROM (
        SELECT 1 ord, 'Gross Amount' gst_desc, 0 gst_per, round( SUM(ngamount),2) gst_amt   
        FROM sales WHERE fk = ${fk}
        UNION ALL
        SELECT 2 ord, 'Discount Amount', 0, round( SUM(disc_amt),2)   
        FROM sales WHERE fk = ${fk}
        UNION ALL
        SELECT 3 ord, CONCAT('CGST@', cgst_per, '%') gst_desc, 
               MAX(cgst_per) gstper, FORMAT(SUM(cgst_amt), 2) gstamt   
        FROM sales WHERE fk = ${fk} AND cgst_amt > 0
        GROUP BY CONCAT('CGST@', cgst_per, '%')
        UNION ALL
        SELECT 4 ord, CONCAT('SGST@', sgst_per, '%') gst_desc, 
               MAX(sgst_per) gstper, FORMAT(SUM(sgst_amt), 2) gstamt   
        FROM sales WHERE fk = ${fk} AND sgst_amt > 0
        GROUP BY CONCAT('SGST@', sgst_per, '%')
        UNION ALL
        SELECT 5 ord, CONCAT('IGST@', igst_per, '%') gst_desc, 
               MAX(igst_per) gstper, SUM(igst_amt) gstamt   
        FROM sales WHERE fk = ${fk} AND igst_amt > 0
        GROUP BY CONCAT('IGST@', igst_per, '%')
        UNION ALL
      SELECT 6 ord, case  when  sum(amount) - floor(sum(amount)) >=0.5 then 'Round off Add(+)' else 'Round off Less(-)' end , 98, case  when  sum(amount) - floor(sum(amount)) >=0.5 then round(  (100 - ( ( round(sum(amount) - floor(sum(amount)),2)) * 100))/100,2)
      else round(  sum(amount) - floor(sum(amount)),2) end amt
      FROM erp.sales where fk=${fk}
        UNION ALL
        SELECT 7 ord, 'Net Amount', 99, 
               FORMAT(ROUND(SUM(amount), 0), 2)    
        FROM sales WHERE fk=${fk}
      ) a
      WHERE gst_amt <> 0 
      ORDER BY gst_per, ord
    `;

    if (salesData && salesData.length > 0) {
      return res.status(200).json({ status: 200, data: ConvertBigInts(salesData) });
    } else {
      return res.status(200).json({ status: 200, data: [] });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: 500, message: error.message });
  }
}

export async function GetSalesP(req, res) {
  try {
   var  user= req?.Req_By
   var {where}=req?.query || {}
   var Product_data= await ClientDb.salesP.findMany({where:{companyId:user?.company,...where},include:{sales:{include:{item_data:{include:{Product_data:true}}}},company_data:{include:{address:true,bank_details:true}},party_data:{include:{address:true,email_phone:true,district_data:true}}}})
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

export async function AddSale(req, res) {
  try {
   var  User= req?.Req_By
    await ClientDb.$connect();
    const bodydata = req?.body;
    const bal_data=bodydata?.create
    const stockData = await StockCheckup({ 
        item: bal_data?.item, 
        companyId: User.company, 
        table: 'stockzone' 
      });

      if (!stockData || stockData?.stock === null || stockData?.stock <= 0 || stockData?.stock < bal_data?.qty) {
         return res.status(200).json({
        status: 0,
        error: "Insufficient stock",
        insufficientItems:ConvertBigInts( {
          item: bal_data?.item ,
          available: stockData?.stock || 0,
          required: bal_data?.qty
        })
      });
        
      }

    

   
    
    const data = await ClientDb.sales.upsert({ ...bodydata });
    
    if (data) {
      return res.status(201).json({ status: 1, data: { id: data?.Id } });
    } else {
      return res.status(201).json({ status: 0, data: {} });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: 5, message: error });
  } finally {
    await ClientDb.$disconnect();
  }
}

export async function SubmitSales(req, res) {
  const { ids, type, data: bodydata } = req?.body || {};
  const User = req?.Req_By;
  var insertIds=ids
  try {
    await ClientDb.$connect();
    
    const entryid =req?.entryId ?  req?.entryId : req?.body?.entryId;
    
    // Validate required fields
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ status: 0, error: "Invalid or missing IDs" });
    }
    
    if (!User?.userid || !User?.company) {
      return res.status(401).json({ status: 0, error: "Unauthorized: User information missing" });
    }



     const updatedRecords = await ClientDb.sales?.findMany({
      where: {
        Id: { in:insertIds},
      },
    });

    // Process stock updates
    const stockUpdates = [];
    const insufficientStockItems = [];

    for (const record of updatedRecords) {
      const { Id, fk, qty, discount, ...bal_data } = record;
      
      // Check stock availability
      const stockData = await StockCheckup({ 
        item: bal_data?.item, 
        companyId: User.company, 
        table: 'stockzone' 
      });

    //  const itemdata=  await ClientDb?.product?.findUnique({where:{id:bal_data?.item},select:{name:true}})

    //  console.log("g",itemdata);
     

      if (!stockData || stockData?.stock === null || stockData?.stock <= 0 || stockData?.stock < qty) {
        insufficientStockItems.push(ConvertBigInts({
          item: bal_data?.item ,
          available: stockData?.stock || 0,
          required: qty
        }));
        continue;
      }

      stockUpdates.push(ConvertBigInts({
        ...bal_data,
        qty: -qty,
        sfk: Id
      }));
    }

    // Handle insufficient stock
    if (insufficientStockItems.length > 0) {
      return res.status(200).json({
        status: 0,
        error: "Insufficient stock",
        insufficientItems: insufficientStockItems
      });
    }


    // Create salesP record
    const data = await ClientDb.salesP.create({
      data: entryid ? { ...bodydata, entryId: entryid } : bodydata
    });

    if (!data?.Id) {
      return res.status(500).json({ status: 0, error: "Failed to create sales record" });
    }

    // Update sales records
    const sales_submit = await ClientDb.sales.updateMany({
      where: {
        save: false,
        user: String(User.userid),
        Id: { in: ids }
      },
      data: { save: true, fk: data.Id }
    });

    if (sales_submit.count === 0) {
      return res.status(404).json({ status: 0, error: "No records found to update" });
    }

    // Get updated records for stock processing
   
    // Update stock
    if (stockUpdates.length > 0) {

     
      
      const AddedStock = await ClientDb.stockzone.createMany({
        data: stockUpdates
      });

      if (AddedStock.count === 0) {
        return res.status(500).json({ 
          status: 0, 
          error: "Stock update failed" 
        });
      }
    }

    // Update entry sequence
    const currententryId = await ClientDb.entryId.findFirst({
      where: { 
        entry: type, 
        companyId: User.company 
      }
    });

    if (currententryId?.Id) {
      const entry = await ClientDb.entryId.update({
        where: { 
          Id: currententryId.Id 
        },
        data: { 
          seq: String(Number(currententryId.seq) + 1) 
        }
      });

      const recreateentryId = `${entry.pre}/${String(entry.seq).padStart(entry.length, "0")}`;
      
      return res.status(201).json({
        status: 1,
        data: {
          salesUpdate: sales_submit,
          stockUpdate: stockUpdates.length,
          entryId: recreateentryId
        }
      });
    }

    return res.status(201).json({
      status: 1,
      data: {
        salesUpdate: sales_submit,
        stockUpdate: stockUpdates.length
      }
    });

  } catch (error) {
    console.error("SubmitSales Error:", error);
    
    // Handle duplicate entry error
    if (error?.code === "P2002") {
      try {
        const currententryId = await ClientDb.entryId.findFirst({
          where: { 
            entry: type,
            companyId: User?.company 
          }
        });
        
        if (currententryId?.Id) {
          const entry = await ClientDb.entryId.update({
            where: { 
              Id: currententryId.Id 
            },
            data: { 
              seq: String(Number(currententryId.seq) + 1) 
            }
          });
          
          const recreateentryId = `${entry.pre}/${String(entry.seq).padStart(entry.length, "0")}`;
          req.entryId = recreateentryId;
          
          // Retry with new entryId
          return SubmitSales(req, res);
        }
      } catch (retryError) {
        console.error("Retry Error:", retryError);
      }
      
      return res.status(409).json({ 
        status: 0, 
        error: "Duplicate entry detected and retry failed" 
      });
    }
    
    return res.status(500).json({ 
      status: 5, 
      error: "Internal server error",
      message: error.message 
    });
  } finally {
    try {
      await ClientDb.$disconnect();
    } catch (disconnectError) {
      console.error("Database disconnect error:", disconnectError);
    }
  }
}

export async function UpdateSales(req, res) {
  try {
    await ClientDb.$connect();
    const bodydata = req?.body?.data;
    const where = req?.body?.where;
    
    const data = await ClientDb.sales.update({
      data: bodydata,
      where: where
    });

    if (data) {
      return res.status(201).json({ status: 1,data: ConvertBigInts(data) });
    } else {
      return res.status(201).json({ status: 1, data: {} });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: 5, message: error });
  } finally {
    await ClientDb.$disconnect();
  }
}



export async function  Update_SalesPwithSales(req, res) {
    try {
    ClientDb.$connect()
    const Purchasep=req?.body
    var data=await ClientDb.salesP.update(Purchasep)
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

export async function DeleteSale(req, res) {
  try {
    await ClientDb.$connect();
    const id = req?.params?.id;
    
    const data = await ClientDb.sales.delete({
      where: { id }
    });

    if (data) {
      return res.status(200).json({ status: 1, message: "Sale deleted successfully" });
    } else {
      return res.status(404).json({ status: 0, message: "Sale not found" });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: 5, message: error });
  } finally {
    await ClientDb.$disconnect();
  }
}