// setup.js
const { BackboardClient } = require('backboard-sdk'); // [cite: 107]

// REPLACE 'YOUR_API_KEY' WITH THE KEY YOU GOT FROM THE DASHBOARD
const API_KEY = 'YOUR_API_KEY'; 

async function createBrain() {
    const client = new BackboardClient({ apikey: API_KEY }); // [cite: 109]

    console.log("Creating VeriAudit Assistant...");

    // This creates the "Brain" and configures it for your Hackathon problem
    const assistant = await client.createAssistant({
        name: 'VeriAudit Forensic Bot', // [cite: 113]
        // The system prompt defines the AI's persona [cite: 114]
        system_prompt: "You are a strict financial auditor. Your goal is to extract factual data from financial documents (PDFs, Images) and detect fraud. You must ignore formatting errors and focus on the numbers." 
    });

    console.log("------------------------------------------------");
    console.log("SUCCESS! HERE IS YOUR ASSISTANT ID:");
    console.log(assistant.assistantId); // [cite: 101]
    console.log("------------------------------------------------");
    console.log("Save this ID in your .env file as BACKBOARD_ASSISTANT_ID");
}

createBrain().catch(console.error);