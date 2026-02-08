/**
 * VeriAudit Setup Script
 * Run this once to verify your Backboard API key works
 * Usage: node setup.js
 */

import { BackboardClient } from 'backboard-sdk';
import dotenv from 'dotenv';
import { writeFileSync, readFileSync } from 'fs';

// Load environment variables
dotenv.config();

async function setup() {
    try {
        console.log('🚀 VeriAudit Setup - Verifying Backboard Connection\n');

        // Check for API key
        const apiKey = process.env.BACKBOARD_API_KEY;
        if (!apiKey) {
            console.error('❌ Error: BACKBOARD_API_KEY not found in .env file');
            console.error('Please add your API key to .env first:');
            console.error('BACKBOARD_API_KEY=your_api_key_here\n');
            process.exit(1);
        }

        console.log('✅ API Key found');
        console.log(`   Key: ${apiKey.substring(0, 15)}...${apiKey.substring(apiKey.length - 10)}\n`);

        // Initialize client
        console.log('🔧 Initializing Backboard client...');
        const client = new BackboardClient({ apiKey });

        // Test connection by listing assistants
        console.log('🔍 Testing API connection...');
        const assistants = await client.listAssistants({ skip: 0, limit: 5 });

        console.log('✅ Connection successful!\n');
        console.log('📋 Your Backboard Account:');
        console.log(`   Existing Assistants: ${assistants.assistants?.length || 0}`);

        if (assistants.assistants && assistants.assistants.length > 0) {
            console.log('\n   Recent Assistants:');
            assistants.assistants.slice(0, 3).forEach((asst, idx) => {
                console.log(`   ${idx + 1}. ${asst.name} (ID: ${asst.assistantId})`);
            });
        }

        // Remove BACKBOARD_PROJECT_ID from .env if it exists (not needed)
        console.log('\n🧹 Cleaning up .env file...');
        try {
            let envContent = readFileSync('.env', 'utf8');

            if (envContent.includes('BACKBOARD_PROJECT_ID')) {
                envContent = envContent
                    .split('\n')
                    .filter(line => !line.startsWith('BACKBOARD_PROJECT_ID'))
                    .join('\n');

                writeFileSync('.env', envContent);
                console.log('✅ Removed unnecessary BACKBOARD_PROJECT_ID from .env');
            }
        } catch (error) {
            console.log('⚠️  Could not update .env (this is okay)');
        }

        console.log('\n🎉 Setup Complete!\n');
        console.log('📝 Note: Backboard only needs your API key.');
        console.log('    Assistants are created automatically when you run the main script.\n');
        console.log('Next Steps:');
        console.log('   Test with: node src/index.js <salary.pdf> <bank.pdf>\n');

    } catch (error) {
        console.error('\n❌ Setup Failed:', error.message);

        if (error.message.includes('401') || error.message.includes('authentication')) {
            console.error('\n💡 Your API key appears invalid.');
            console.error('   Get a valid key from: https://app.backboard.io\n');
        }

        process.exit(1);
    }
}

setup();
