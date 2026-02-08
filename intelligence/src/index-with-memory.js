/**
 * Enhanced VeriAudit with Memory & Learning
 * This version uses Backboard's memory to improve over time
 */

import { BackboardClient } from 'backboard-sdk';
import dotenv from 'dotenv';
import { SYSTEM_PROMPT, CROSS_CHECK_PROMPT } from './prompts.js';

dotenv.config();

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function waitForDocumentIndexing(client, documentId, maxAttempts = 60) {
    console.error(`⏳ Waiting for document ${documentId} to be indexed...`);

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const doc = await client.getDocumentStatus(documentId);
            const status = doc.status || doc.processing_status;
            console.error(`   Attempt ${attempt}: Status = ${status}`);

            if (status === 'indexed' || status === 'completed') {
                console.error(`✅ Document indexed successfully`);
                return true;
            }

            if (status === 'failed') {
                throw new Error(`Document indexing failed`);
            }

            await sleep(2000);
        } catch (error) {
            console.error(`   Error: ${error.message}`);
            if (attempt === maxAttempts) throw error;
            await sleep(2000);
        }
    }

    throw new Error(`Document indexing timeout`);
}

async function main() {
    try {
        const args = process.argv.slice(2);
        if (args.length !== 2) {
            console.error('❌ Usage: node src/index.js <salary_slip.pdf> <bank_statement.pdf>');
            process.exit(1);
        }

        const [salarySlipPath, bankStatementPath] = args;
        console.error(`\n🚀 VeriAudit Intelligence Starting...`);
        console.error(`📄 Salary Slip: ${salarySlipPath}`);
        console.error(`🏦 Bank Statement: ${bankStatementPath}`);

        const apiKey = process.env.BACKBOARD_API_KEY;
        if (!apiKey) {
            console.error('❌ Error: BACKBOARD_API_KEY not found in .env');
            process.exit(1);
        }

        console.error('\n🔧 Initializing Backboard client...');
        const client = new BackboardClient({ apiKey });

        console.error('🤖 Creating AI assistant...');
        const assistant = await client.createAssistant({
            name: 'VeriAudit Financial Forensic Analyzer',
            system_prompt: SYSTEM_PROMPT
        });
        console.error(`✅ Assistant created: ${assistant.assistantId}`);

        console.error('\n📤 Uploading salary slip...');
        const salaryDoc = await client.uploadDocumentToAssistant(
            assistant.assistantId,
            salarySlipPath
        );
        console.error(`✅ Uploaded: ${salaryDoc.documentId}`);

        console.error('📤 Uploading bank statement...');
        const bankDoc = await client.uploadDocumentToAssistant(
            assistant.assistantId,
            bankStatementPath
        );
        console.error(`✅ Uploaded: ${bankDoc.documentId}`);

        console.error('\n⏳ Waiting for document indexing...');
        await Promise.all([
            waitForDocumentIndexing(client, salaryDoc.documentId),
            waitForDocumentIndexing(client, bankDoc.documentId)
        ]);
        console.error('✅ All documents indexed\n');

        console.error('💬 Creating analysis thread...');
        const thread = await client.createThread(assistant.assistantId);
        console.error(`✅ Thread created: ${thread.threadId}`);

        console.error('🔍 Running AI analysis with memory enabled...');
        const response = await client.addMessage(thread.threadId, {
            content: CROSS_CHECK_PROMPT,
            stream: false,
            memory: 'Auto'  // ⭐ Enable memory to learn from past analyses
        });

        console.error('✅ Analysis complete!\n');

        // Parse the response to check if we should save learnings
        try {
            const result = JSON.parse(response.content);

            // Store learnings in memory for future analyses
            if (result.audit_result) {
                console.error('💾 Saving analysis patterns to memory...');

                // Save common patterns found
                await client.addMemory(assistant.assistantId, {
                    content: `Analysis completed: ${result.audit_result.risk_level} risk detected. ` +
                        `Discrepancy: ${result.audit_result.discrepancy_percentage}%. ` +
                        `Pattern: ${result.audit_result.reason}`,
                    metadata: {
                        type: 'audit_result',
                        risk_level: result.audit_result.risk_level,
                        timestamp: new Date().toISOString()
                    }
                });

                console.error('✅ Learnings saved for future analyses\n');
            }
        } catch (e) {
            // If response isn't JSON, just continue
            console.error('⚠️  Could not parse response for learning (this is okay)\n');
        }

        // Output the result with markers for Python to parse
        console.log('---JSON_START---');
        console.log(response.content);
        console.log('---JSON_END---');

        process.exit(0);

    } catch (error) {
        console.error('\n❌ FATAL ERROR:', error.message);
        console.error('Stack:', error.stack);

        console.log('---JSON_START---');
        console.log(JSON.stringify({
            error: true,
            message: error.message,
            stack: error.stack
        }, null, 2));
        console.log('---JSON_END---');

        process.exit(1);
    }
}

main();
