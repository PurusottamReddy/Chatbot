import {useState} from "react"

function Chat(){
    const [msg,setMsg]=useState([])
    const [input,setInput]=useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    const sendMsg = async()=>{
        if(!input.trim()) return;
        if(isLoading) return; // Prevent multiple requests

        const userMessage={sender:"You",text:input}
        setMsg(prev => [...prev, userMessage])
        setIsLoading(true)
        setError("")
        setInput("")

        try{
            const response = await fetch("http://localhost:5000/chat",{
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify({msg:input})
            })

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`)
            }

            const data = await response.json();
            
            if (data.reply === "error") {
                throw new Error("API request failed - please check your API key configuration")
            }

            setMsg(prev => [...prev, {sender:"CodeBot", text:data.reply}]);
        }
        catch(error){
            console.error("Chat error:", error)
            setError(error.message || "Failed to get response. Please try again.")
            setMsg(prev => [...prev, {sender:"Bot", text:"Sorry, I encountered an error. Please try again."}])
        }
        finally{
            setIsLoading(false)
        }
    }

    // Function to format code blocks
    const formatMessage = (text) => {
        // Replace code blocks with styled divs
        return text.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
            return `<div class="code-block" style="background: #f4f4f4; padding: 10px; margin: 10px 0; border-radius: 4px; font-family: 'Courier New', monospace; white-space: pre-wrap;">
                <div class="code-header" style="background: #ddd; padding: 5px; font-size: 12px; color: #666; margin-bottom: 5px;">
                    ${lang || 'code'}
                </div>
                ${code}
            </div>`
        })
    }

    return(
        <div style={{maxWidth: '800px', margin: '0 auto', padding: '20px'}}>
            <h1 style={{color: '#2c3e50', textAlign: 'center', marginBottom: '30px'}}>
                🤖 CodeBot - Your AI Coding Assistant
            </h1>
            
            {error && (
                <div style={{color: 'red', margin: '10px 0', padding: '10px', backgroundColor: '#ffe6e6', borderRadius: '4px', borderLeft: '4px solid #ff4444'}}>
                    Error: {error}
                </div>
            )}
            
            <div className="message" style={{border: '1px solid #ddd', borderRadius: '8px', padding: '20px', height: '400px', overflowY: 'auto', backgroundColor: '#fafafa'}}>
                {msg.map((m,i)=>(
                    <div key={i} style={{marginBottom: '15px', padding: '10px', borderRadius: '8px', backgroundColor: m.sender === 'You' ? '#007bff' : '#e9ecef', color: m.sender === 'You' ? 'white' : 'black'}}>
                        <p style={{margin: '0 0 5px 0', fontWeight: 'bold'}}>{m.sender}:</p>
                        <div dangerouslySetInnerHTML={{__html: formatMessage(m.text)}} />
                    </div>
                ))}
                {isLoading && (
                    <div style={{padding: '10px', borderRadius: '8px', backgroundColor: '#e9ecef', color: 'black'}}>
                        <p style={{margin: '0 0 5px 0', fontWeight: 'bold'}}>CodeBot:</p>
                        <p>🤔 Analyzing your code question...</p>
                    </div>
                )}
            </div>

            <div style={{marginTop: '20px', display: 'flex', gap: '10px'}}>
                <input
                    value={input}
                    onChange={e=>setInput(e.target.value)}
                    onKeyDown={e=>e.key==="Enter" && !isLoading && sendMsg()}
                    placeholder="Ask me anything about programming, debugging, best practices..."
                    disabled={isLoading}
                    style={{
                        flex: 1, 
                        padding: '12px', 
                        border: '2px solid #ddd', 
                        borderRadius: '4px',
                        fontSize: '16px'
                    }}
                />
                <button 
                    onClick={sendMsg} 
                    disabled={isLoading || !input.trim()}
                    style={{
                        padding: '12px 24px',
                        backgroundColor: isLoading || !input.trim() ? '#ccc' : '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer',
                        fontSize: '16px'
                    }}
                >
                    {isLoading ? '🤔 Thinking...' : '💬 Ask CodeBot'}
                </button>
            </div>
            
            <div style={{marginTop: '15px', textAlign: 'center', color: '#666', fontSize: '14px'}}>
                💡 Try asking: "How do I create a React component?" or "Debug this JavaScript error" or "Best practices for Python functions"
            </div>
        </div>
    )
}

export default Chat
