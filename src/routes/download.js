import axios from "axios";

export default async function downloadRoutes(fastify, options) {
    const downloadSchema = {
        body: {
            type: "object",
            required: ["url"],
            properties: {
                url: { type: "string", format: "uri" }
            }
        },
        response: {
            400: {
                type: "object",
                properties: {
                    error: { type: "string" }
                }
            }
        } 
    }; 

    fastify.post("/", { schema: downloadSchema }, async (request, reply) => {
        try {
            const { url } = request.body;
            
            const { data } = await axios.get("https://fastsaverapi.com/get-info", {
                params: {
                    url,
                    token: process.env.FAST_SAVER_API_KEY,
                },
                timeout: 10000
            });

            if (!data?.download_url) {
                return reply.status(400).send({
                    error: "FastSaverAPI não retornou o link de download.",
                });
            }

            console.log("Link DOWNLOAD",data.download_url);
            console.log("---------------------------------");
            

            // Baixar o vídeo como stream
            const videoResponse = await axios.get(data.download_url, {
                responseType: "stream",
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                    "Referer": "https://www.instagram.com/",
                },
            });

            // Configurar Headers de Download
            reply.header("Content-Type", "video/mp4");
            reply.header("Content-Disposition", 'attachment; filename="reels.mp4"');

            // No Fastify, retornar o stream diretamente é a melhor prática
            return reply.send(videoResponse.data);
            
        } catch (error) { 
            fastify.log.error(`Erro: ${error.message}`);
            console.log("Erro ao baixar o vídeo:", error.message);
            
            return reply.status(500).send({
                error: "Falha ao processar o vídeo. Verifique a URL ou tente novamente.",
            });
        }
    });
} 