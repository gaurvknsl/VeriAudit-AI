/**
 * VeriAudit Intelligence - Main Entry Point
 * Usage: node src/index.js <path_to_salary_slip> <path_to_bank_statement>
 */

import { BackboardClient } from 'backboard-sdk';
import dotenv from 'dotenv';
import { SYSTEM_PROMPT, CROSS_CHECK_PROMPT } from './prompts.js';

dotenv.config();

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// --- REMOVED TYPES HERE ---
async function waitForDocumentIndexing(client, documentId, maxAttempts = 60) {
  console.error(`⏳ Waiting for document ${documentId} to be indexed...`);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const doc = await client.getDocumentStatus(documentId);
      const status = doc.status || doc.processing_status;
      
      if (status === 'indexed' || status === 'completed') {
        console.error(`✅ Document ${documentId} indexed successfully`);
        return true;
      }

      if (status === 'failed') {
        throw new Error(`Document indexing failed for ${documentId}`);
      }

      await sleep(1000);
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
    const args = process.argv.slice(2);
    if (args.length !== 2) {
      console.error('❌ Usage: node src/index.js <salary_slip.pdf> <bank_statement.pdf>');
      process.exit(1);
    }

    const [salarySlipPath, bankStatementPath] = args;
    const apiKey = process.env.BACKBOARD_API_KEY;

    if (!apiKey) {
      console.error('❌ FATAL: BACKBOARD_API_KEY is missing in .env file');
      process.exit(1);
    }

    console.error(`\n🚀 VeriAudit Intelligence Starting...`);

    // --- REMOVED TYPES HERE ---
    const client = new BackboardClient({ apikey: apiKey });

    console.error('🤖 Initializing VeriAudit Forensic Bot...');
    const assistant = await client.createAssistant({
      name: 'VeriAudit Forensic Analyzer',
      system_prompt: SYSTEM_PROMPT
    });
    console.error(`✅ Assistant Ready: ${assistant.assistantId}`);

    console.error('\n📤 Ingesting Salary Slip...');
    const salaryDoc = await client.uploadDocumentToAssistant(assistant.assistantId, salarySlipPath);
    
    console.error('📤 Ingesting Bank Statement...');
    const bankDoc = await client.uploadDocumentToAssistant(assistant.assistantId, bankStatementPath);

    console.error('\n⏳ Processing unstructured data (OCR & Layout Analysis)...');
    await Promise.all([
      waitForDocumentIndexing(client, salaryDoc.documentId),
      waitForDocumentIndexing(client, bankDoc.documentId)
    ]);

    console.error('\n🔍 Running Cross-Document Validation...');
    const thread = await client.createThread(assistant.assistantId);
    
    const response = await client.addMessage(thread.threadId, {
      content: CROSS_CHECK_PROMPT,
      memory: 'Auto',
      stream: false
    });

    console.error('✅ Analysis Complete. Generating JSON...');

    console.log('---JSON_START---');
    console.log(response.content);
    console.log('---JSON_END---');

    process.exit(0);

  } catch (error) {
    console.error('\n❌ CRITICAL FAILURE:', error.message);
    
    console.log('---JSON_START---');
    console.log(JSON.stringify({
      audit_result: {
        is_match: false,
        risk_level: "HIGH",
        reason: `System Error: ${error.message}`
      }
    }));
    console.log('---JSON_END---');
    process.exit(1);
  }
}

main();