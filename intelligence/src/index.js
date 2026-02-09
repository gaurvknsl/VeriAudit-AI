/**
 * VeriAudit Intelligence Engine
 * usage: node src/index.js <file_path_1> <file_path_2>
 */

import { BackboardClient } from 'backboard-sdk';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Import Prompts
import { SYSTEM_PROMPT, CROSS_CHECK_PROMPT } from './prompts.js';

// 1. Load Environment Variables
dotenv.config();

// Helper: Sleep function for polling
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Waits for a document to be fully processed.
 */
async function waitForDocumentIndexing(client, documentId, maxAttempts = 60) {
  // console.error(`⏳ Waiting for document ${documentId} to be indexed...`);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // CORRECT SDK METHOD: getDocumentStatus
      const doc = await client.getDocumentStatus(documentId); 
      
      // Check status (handle both 'indexed' and 'completed')
      const status = (doc.status || doc.processing_status || '').toLowerCase();
      
      if (status === 'indexed' || status === 'completed' || status === 'ready') {
        return true;
      }

      if (status === 'failed' || status === 'error') {
        throw new Error(`Document processing failed for ${documentId}`);
      }

      await sleep(1000); 
    } catch (error) {
      console.error(`   ⚠️ Polling Error: ${error.message}`);
      if (attempt > 5) throw error; // Stop if it keeps failing
      await sleep(1000);
    }
  }

  throw new Error(`Timeout: Document ${documentId} took too long to index.`);
}

async function main() {
  try {
    // 2. Validate Arguments
    const args = process.argv.slice(2);
    if (args.length < 1) {
      throw new Error("Usage: node src/index.js <path_to_doc1>");
    }

    const apiKey = process.env.BACKBOARD_API_KEY;
    if (!apiKey) {
      throw new Error("BACKBOARD_API_KEY is missing in .env file");
    }

    // 3. Initialize Client
    const client = new BackboardClient({ apiKey: apiKey });

    // 4. Create Assistant
    // console.error('🤖 Initializing VeriAudit Forensic Bot...');
    const assistant = await client.createAssistant({
      name: 'VeriAudit Forensic Analyzer',
      system_prompt: SYSTEM_PROMPT
    });
    
    // 5. Upload Documents
    // console.error(`📤 Uploading ${args.length} document(s)...`);
    
    const docIds = [];
    for (const filePath of args) {
        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }
        
        // CORRECT SDK METHOD: uploadDocumentToAssistant
        // Note: We use assistant.assistantId based on your previous code
        const uploadedDoc = await client.uploadDocumentToAssistant(assistant.assistantId, filePath);
        
        // Your previous code implied this returns an object with documentId
        if (uploadedDoc.documentId) {
            docIds.push(uploadedDoc.documentId);
        } else if (uploadedDoc.id) {
            docIds.push(uploadedDoc.id);
        } else {
             // Fallback if SDK returns just the ID string
            docIds.push(uploadedDoc); 
        }
    }

    // 6. Wait for Indexing
    // console.error('⏳ Processing unstructured data...');
    await Promise.all(docIds.map(id => waitForDocumentIndexing(client, id)));

    // 7. Run Analysis
    // console.error('🔍 Running Semantic Extraction...');
    
    // CORRECT SDK METHOD: createThread (with assistantId)
    const thread = await client.createThread(assistant.assistantId);

    // CORRECT SDK METHOD: addMessage (returns response directly)
    // Note: We use thread.threadId
    const response = await client.addMessage(thread.threadId, {
      content: CROSS_CHECK_PROMPT,
      memory: 'Auto', // Uses the uploaded docs as context
      stream: false
    });

    // 8. Output Result
    // console.error('✅ Analysis Complete.');
    
    const finalOutput = response.content || response;

    // FORCE OUTPUT MARKERS
    if (typeof finalOutput === 'string' && finalOutput.includes("---JSON_START---")) {
        console.log(finalOutput);
    } else {
        console.log('---JSON_START---');
        console.log(typeof finalOutput === 'object' ? JSON.stringify(finalOutput) : finalOutput);
        console.log('---JSON_END---');
    }

    process.exit(0);

  } catch (error) {
    // 9. Error Handling
    console.error('❌ CRITICAL FAILURE:', error.message);
    
    console.log('---JSON_START---');
    console.log(JSON.stringify({
      error: true,
      message: error.message,
      // Fallback empty data structure
      document_type: "UNKNOWN",
      metadata: {},
      financials: { total_amount: 0 },
      line_items: []
    }));
    console.log('---JSON_END---');
    process.exit(1);
  }
}

main();