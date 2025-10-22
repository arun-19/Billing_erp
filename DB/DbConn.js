import { PrismaClient } from "../generated/prisma/client.js";

const globalForPrisma = globalThis;
const MAX_RETRIES = 3;
const RETRY_DELAY = 500;
const CONNECTION_TIMEOUT = 10000;


// new PrismaClient().company.update(
// {
//   data: {
//     name: "Sri Jayavilas Subbaraj",
//     gmail: "DFD",
//     state: 5,
//     district: 127,
//     phone: "RTR",
//     pan: "GGD",
//     gst: "Absys",
//     barcode: false,
//     email_phone: {
//       create: [
//         {
//           gmail: "112002arun@gamil.com",
//           phone: "06382158436"
//         },
//         {
//           gmail: "112002arun@gamil.com",
//           phone: "06382158436"
//         },
//         {
//           gmail: "lingaminfomail@gmail.com",
//           phone: "09843565941"
//         }
//       ],
//       update: [
//         {
//           gmail: "112002arun@gamil.com",
//           phone: "06382158436"
//         },
//         {
//           gmail: "112002arun@gamil.com",
//           phone: "06382158436"
//         },
//         {
//           gmail: "lingaminfomail@gmail.com",
//           phone: "09843565941"
//         }
//       ],
//       where: {
//         companyId: 2
//       }
//     },
//     address: {
//       create: [
//         {
//           address1: "MELA STREET",
//           address2: "வெஸ்ட்",
//           address3: "fdsfdsaf sd",
//           companyId: 2
//         },
//         {
//           address1: "6/62 west street sennlikudi",
//           address2: "வெஸ்ட்",
//           address3: "jsdfk",
//           companyId: 2
//         },
//         {
//           address1: "2/62,West street",
//           address2: "Address1",
//           address3: "Addree2",
//           companyId: 2
//         }
//       ],
//       update: [
//         {
//           address1: "MELA STREET",
//           address2: "வெஸ்ட்",
//           address3: "fdsfdsaf sd"
//         },
//         {
//           address1: "6/62 west street sennlikudi",
//           address2: "வெஸ்ட்",
//           address3: "jsdfk"
//         },
//         {
//           address1: "2/62,West street",
//           address2: "Address1",
//           address3: "Addree2"
//         }
//       ]
      
//     },
//     bank_details: {
//       create: [],
//       update: [],
//       where: {
//         companyId: 2
//       }
//     }
//   },
//   where: {
//     id: 2
//   }
// }
// )
class ConnectionManager {
  constructor() {
    this.isConnected = false;
    this.isConnecting = false;
    this.connectionAttempts = 0;
    this.connectionPromise = null;
    this.lastError = null;
    this.engineReady = false;
  }

  async ensureConnection() {
    // If already connected, return immediately
    if (this.isConnected && this.engineReady) {
      return true;
    }

    // Check if max retries reached
    if (this.connectionAttempts >= MAX_RETRIES) {
      throw new Error(`Max connection attempts reached. Last error: ${this.lastError}`);
    }

    // If connection is in progress, wait for it
    if (this.isConnecting && this.connectionPromise) {
      return this.connectionPromise;
    }

    this.isConnecting = true;
    this.connectionAttempts++;

    this.connectionPromise = (async () => {
      try {
        console.log(`🔄 Connection attempt ${this.connectionAttempts}...`);
        
        // Use Promise.race for timeout
        await Promise.race([
          (async () => {
            await ClientDb.$connect();
            this.engineReady = true;
          })(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Connection timeout')), CONNECTION_TIMEOUT)
          )
        ]);

        this.isConnected = true;
        this.isConnecting = false;
        this.lastError = null;
        console.log("✅ Database connected successfully");
        return true;
      } catch (error) {
        this.isConnected = false;
        this.isConnecting = false;
        this.engineReady = false;
        this.lastError = error.message;
        console.error(`❌ Connection attempt ${this.connectionAttempts} failed:`, error.message);
        
        // Wait before allowing next retry
        await delay(RETRY_DELAY * this.connectionAttempts);
        throw error;
      }
    })();

    return this.connectionPromise;
  }

  async withConnection(callback, operationName = 'unknown') {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        // Ensure connection is established and engine is ready
        await this.ensureConnection();
        
        // Wait a bit to ensure engine is fully initialized
        if (attempt === 1) {
          await delay(100);
        }
        
        return await callback(ClientDb);
      } catch (error) {
        console.error(`Attempt ${attempt} failed for ${operationName}:`, error.message);
        
        if (attempt === MAX_RETRIES) {
          throw new Error(`Operation ${operationName} failed after ${MAX_RETRIES} attempts: ${error.message}`);
        }
        
        // Reset connection state on engine errors
        if (error.message.includes('Engine') || error.message.includes('not yet connected')) {
          this.reset();
        }
        
        await delay(RETRY_DELAY * attempt);
      }
    }
  }

  reset() {
    this.isConnected = false;
    this.isConnecting = false;
    this.engineReady = false;
    this.connectionPromise = null;
    this.connectionAttempts = 0;
  }

  // Check if engine is ready without attempting connection
  isEngineReady() {
    return this.engineReady;
  }
}

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// Initialize connection manager
const connectionManager = new ConnectionManager();

// --- Prisma Client Configuration ---
// First create the basic client without extensions
const basePrismaClient = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

// Then extend it with connection handling
const ClientDb = basePrismaClient.$extends({
  name: 'connection-handler',
  query: {
    $allModels: {
      async $allOperations({ operation, model, args, query }) {
        // For very simple queries, we might not need connection handling
        if (operation === '$queryRaw' || operation === '$executeRaw') {
          return query(args);
        }

        try {
          return await connectionManager.withConnection(
            async (db) => {
              const result = await query(args);
              return result;
            },
            `${model}.${operation}`
          );
        } catch (error) {
          console.error(`Database operation ${model}.${operation} failed:`, error);
          
          // Specific handling for engine connection errors
          if (error.message.includes('Engine') || error.message.includes('not yet connected')) {
            connectionManager.reset();
            // Don't throw a new error, just re-throw the original
          }
          
          throw error;
        }
      },
    },
  },
});

// --- Health Check ---
ClientDb.$healthCheck = async () => {
  try {
    await connectionManager.ensureConnection();
    
    // Simple test query
    const result = await ClientDb.$queryRaw`SELECT 1 as health_check`;
    
    return {
      status: "healthy",
      timestamp: new Date(),
      result,
      connectionState: {
        isConnected: connectionManager.isConnected,
        engineReady: connectionManager.engineReady,
        attempts: connectionManager.connectionAttempts,
      }
    };
  } catch (error) {
    connectionManager.reset();
    return {
      status: "unhealthy",
      timestamp: new Date(),
      error: error.message,
      connectionState: {
        isConnected: connectionManager.isConnected,
        engineReady: connectionManager.engineReady,
        attempts: connectionManager.connectionAttempts,
        lastError: connectionManager.lastError
      }
    };
  }
};

// --- Connection Initialization Wrapper ---
let initializationPromise = null;

ClientDb.$initialize = async () => {
  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    try {
      console.log('🔍 Initializing database connection...');
      await connectionManager.ensureConnection();
      console.log('✅ Database initialization complete');
      return true;
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      throw error;
    }
  })();

  return initializationPromise;
};

// --- Graceful Shutdown ---
const shutdown = async (signal) => {
  console.log(`🛑 Received ${signal}, shutting down database connection...`);
  try {
    if (connectionManager.isConnected) {
      await ClientDb.$disconnect();
      connectionManager.reset();
      console.log("✅ Database disconnected gracefully");
    }
  } catch (error) {
    console.error("❌ Error during shutdown:", error);
  } finally {
    if (signal === 'exit') process.exit(0);
  }
};

// Register shutdown handlers
['SIGINT', 'SIGTERM', 'SIGUSR2'].forEach(signal => {
  process.on(signal, () => shutdown(signal));
});

// Prevent multiple shutdown handlers
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

// --- Global Prisma in Dev ---
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = ClientDb;
}

// --- Initialize on Import (Optional) ---
// Comment this out if you want manual initialization
if (process.env.NODE_ENV !== 'test' && process.env.AUTO_INIT_DB !== 'false') {
  ClientDb.$initialize().catch(console.error);
}

export default ClientDb;
export { connectionManager as connectionMiddleware };