import app from "./app.js";
import { appPort } from "./config/environmentVariablesProvider.js";
import { connectDB } from "./config/database.js";

async function startServer() {
    try {
        await connectDB();
        app.listen(appPort, () => {
            console.log(`🚀 Server running on port ${appPort}`);
        });
    } catch (error) {
        console.error("❌ Falha crítica: Não foi possível iniciar o servidor devido ao banco de dados.", error);
        process.exit(1);
    }
}

startServer();