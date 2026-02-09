/**
 * VeriAudit Intelligence Engine
 * usage: node src/index.js <file_path_1> <file_path_2>
 */

import { BackboardClient } from 'backboard-sdk';
import dotenv from 'dotenv';
import { SYSTEM_PROMPT, CROSS_CHECK_PROMPT } from './prompts.js';

// 1. Load Environment Variables
dotenv.config();

// Helper: Sleep function for polling
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Waits for a document to be fully processed by Backboard.
 * This is critical because you cannot ask questions until indexing is complete.
 */
async function waitForDocumentIndexing(client, documentId, maxAttempts = 60) {
  console.error(`⏳ Waiting for document ${documentId} to be indexed...`);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const doc = await client.getDocumentStatus(documentId);
      // specific check for Backboard's status properties
      const status = doc.status || doc.processing_status;
      
      if (status === 'indexed' || status === 'completed') {
        console.error(`✅ Document ${documentId} is ready.`);
        return true;
      }

      if (status === 'failed') {
        throw new Error(`Document indexing failed for ${documentId}`);
      }

      await sleep(1000); // Wait 1 second before checking again
    } catch (error) {
      console.error(`   Attempt ${attempt} Error: ${error.message}`);
      if (attempt === maxAttempts) throw error;
      await sleep(1000);
    }
  }

  throw new Error(`Timeout waiting for document ${documentId}`);
}

async function main() {
  try {
    // 2. Validate Arguments
    const args = process.argv.slice(2);
    if (args.length < 1) {
      console.error('❌ Usage: node src/index.js <path_to_doc1> [path_to_doc2]');
      process.exit(1);
    }

    const apiKey = process.env.BACKBOARD_API_KEY;
    if (!apiKey) {
      throw new Error("BACKBOARD_API_KEY is missing in .env file");
    }

    console.error(`\n🚀 VeriAudit Intelligence Starting...`);

    // 3. Initialize Client
    const client = new BackboardClient({ apikey: apiKey });

    // 4. Create the "Brain" (Assistant)
    // We create a fresh one each time to ensure no context pollution from previous runs
    console.error('🤖 Initializing VeriAudit Forensic Bot...');
    const assistant = await client.createAssistant({
      name: 'VeriAudit Forensic Analyzer',
      system_prompt: SYSTEM_PROMPT
    });
    console.error(`✅ Assistant Ready: ${assistant.assistantId}`);

    // 5. Upload Documents (Parallel Uploads for Speed)
    console.error('\n📤 Uploading documents...');
    const uploadPromises = args.map(filePath => 
      client.uploadDocumentToAssistant(assistant.assistantId, filePath)
    );
    
    const docs = await Promise.all(uploadPromises);
    console.error(`✅ Uploaded ${docs.length} documents.`);

    // 6. Wait for Indexing (Parallel Waiting)
    console.error('\n⏳ Processing unstructured data (OCR & Layout Analysis)...');
    await Promise.all(
      docs.map(doc => waitForDocumentIndexing(client, doc.documentId))
    );

    // 7. Run the Analysis (The "Universal" Cross-Check)
    console.error('\n🔍 Running Semantic Extraction...');
    const thread = await client.createThread(assistant.assistantId);
    
    const response = await client.addMessage(thread.threadId, {
      content: CROSS_CHECK_PROMPT,
      memory: 'Auto', // Uses the uploaded docs as context
      stream: false
    });

    console.error('✅ Analysis Complete. Generating JSON...');

    // 8. Output Result (STDOUT)
    // This is what Python captures. We use markers to make it easy to parse.
    console.log('---JSON_START---');
    console.log(response.content);
    console.log('---JSON_END---');

    process.exit(0);

  } catch (error) {
    // 9. Error Handling (Return JSON Error)
    console.error('\n❌ CRITICAL FAILURE:', error.message);
    
    // We output a valid JSON error so the Python backend doesn't crash
    console.log('---JSON_START---');
    console.log(JSON.stringify({
      error: true,
      message: error.message,
      audit_result: {
        status: "ERROR",
        reason: "AI Engine Failure: " + error.message
      }
    }));
    console.log('---JSON_END---');
    process.exit(1);
  }
}

main();