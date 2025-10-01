import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import axios from "axios"

dotenv.config()

const app=express()
app.use(cors())
app.use(express.json())

const API_KEY=process.env.GEMINI_API_KEY 
const URL= "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

app.post("/chat",async(req,res)=>{
    const userInput=req.body.msg

    // Add coding-specific context to the prompt
    const codingPrompt = `You are an expert coding assistant. Please provide helpful, accurate, and well-explained answers to programming questions. 

When responding to coding questions:
- Provide clear, working code examples
- Explain your code with comments
- Suggest best practices
- If relevant, mention potential edge cases or improvements
- Use proper code formatting with syntax highlighting in mind

User question: ${userInput}

Please provide a detailed, coding-focused response:`

    try{
        const response= await axios.post(
            URL,
            {
                contents:[{parts:[{text:codingPrompt}]}],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 2048,
                }
            },
            {
                headers:{
                    "Content-Type":"application/json",
                    "X-goog-api-key":API_KEY
                }
            }
        )

        const candidates = response.data.candidates || [];
        let reply="nothing"

        if(candidates.length>0){
            const parts=candidates[0].content.parts || []
            reply = parts.map(p=>p.text).join("");
        }
        res.json({reply})
    }
        catch(error){
            console.error(error.response?.data||error.message)
            res.status(500).json({reply:"error"})

        }
})

const PORT=process.env.PORT || 5000
app.listen(PORT,()=>console.log(`server running on localhost:${PORT}`))
