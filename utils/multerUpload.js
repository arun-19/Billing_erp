import multer from 'multer';
import path from 'path';
import fs from "fs"

// Ensure upload directory exists
const uploadDir = 'uploads/customer-bills';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "./uploads/customer-bills")
    },

    filename: (req, file, cb) => {
    // Create unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'bill-' + uniqueSuffix + path.extname(file.originalname));
  }
})
const multerUpload_customer_bills = multer({ storage })

export const filepathOfPurchase_file=path.join(process?.cwd(),".","/"+uploadDir) 

export const receiveOnlyMulter = multer()

export default multerUpload_customer_bills