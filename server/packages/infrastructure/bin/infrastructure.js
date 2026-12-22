#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("source-map-support/register");
const cdk = __importStar(require("aws-cdk-lib"));
const storage_stack_1 = require("../lib/storage-stack");
const compute_stack_1 = require("../lib/compute-stack");
const api_stack_1 = require("../lib/api-stack");
const ai_stack_1 = require("../lib/ai-stack");
const security_stack_1 = require("../lib/security-stack");
const app = new cdk.App();
const env = {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'ap-south-1',
};
// Deploy stacks in order
const securityStack = new security_stack_1.SecurityStack(app, 'NyayaSecurityStack', { env });
const storageStack = new storage_stack_1.StorageStack(app, 'NyayaStorageStack', { env });
const aiStack = new ai_stack_1.AiStack(app, 'NyayaAIStack', { env });
const computeStack = new compute_stack_1.ComputeStack(app, 'NyayaComputeStack', {
    env,
    documentBucket: storageStack.documentBucket,
    documentsTable: storageStack.documentsTable,
    usersTable: storageStack.usersTable,
    draftsTable: storageStack.draftsTable,
    templatesTable: storageStack.templatesTable,
    glossaryTable: storageStack.glossaryTable,
    analysesTable: storageStack.analysesTable,
});
const apiStack = new api_stack_1.ApiStack(app, 'NyayaAPIStack', {
    env,
    lambdaFunctions: computeStack.lambdaFunctions,
    existingUserPoolId: 'us-east-1_qYugAPduv',
    existingUserPoolArn: 'arn:aws:cognito-idp:us-east-1:185472107623:userpool/us-east-1_qYugAPduv',
});
app.synth();
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5mcmFzdHJ1Y3R1cmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJpbmZyYXN0cnVjdHVyZS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFDQSx1Q0FBcUM7QUFDckMsaURBQW1DO0FBQ25DLHdEQUFvRDtBQUNwRCx3REFBb0Q7QUFDcEQsZ0RBQTRDO0FBQzVDLDhDQUEwQztBQUMxQywwREFBc0Q7QUFFdEQsTUFBTSxHQUFHLEdBQUcsSUFBSSxHQUFHLENBQUMsR0FBRyxFQUFFLENBQUM7QUFFMUIsTUFBTSxHQUFHLEdBQUc7SUFDVixPQUFPLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxtQkFBbUI7SUFDeEMsTUFBTSxFQUFFLE9BQU8sQ0FBQyxHQUFHLENBQUMsa0JBQWtCLElBQUksWUFBWTtDQUN2RCxDQUFDO0FBRUYseUJBQXlCO0FBQ3pCLE1BQU0sYUFBYSxHQUFHLElBQUksOEJBQWEsQ0FBQyxHQUFHLEVBQUUsb0JBQW9CLEVBQUUsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDO0FBQzVFLE1BQU0sWUFBWSxHQUFHLElBQUksNEJBQVksQ0FBQyxHQUFHLEVBQUUsbUJBQW1CLEVBQUUsRUFBRSxHQUFHLEVBQUUsQ0FBQyxDQUFDO0FBQ3pFLE1BQU0sT0FBTyxHQUFHLElBQUksa0JBQU8sQ0FBQyxHQUFHLEVBQUUsY0FBYyxFQUFFLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQztBQUMxRCxNQUFNLFlBQVksR0FBRyxJQUFJLDRCQUFZLENBQUMsR0FBRyxFQUFFLG1CQUFtQixFQUFFO0lBQzlELEdBQUc7SUFDSCxjQUFjLEVBQUUsWUFBWSxDQUFDLGNBQWM7SUFDM0MsY0FBYyxFQUFFLFlBQVksQ0FBQyxjQUFjO0lBQzNDLFVBQVUsRUFBRSxZQUFZLENBQUMsVUFBVTtJQUNuQyxXQUFXLEVBQUUsWUFBWSxDQUFDLFdBQVc7SUFDckMsY0FBYyxFQUFFLFlBQVksQ0FBQyxjQUFjO0lBQzNDLGFBQWEsRUFBRSxZQUFZLENBQUMsYUFBYTtJQUN6QyxhQUFhLEVBQUUsWUFBWSxDQUFDLGFBQWE7Q0FDMUMsQ0FBQyxDQUFDO0FBRUgsTUFBTSxRQUFRLEdBQUcsSUFBSSxvQkFBUSxDQUFDLEdBQUcsRUFBRSxlQUFlLEVBQUU7SUFDbEQsR0FBRztJQUNILGVBQWUsRUFBRSxZQUFZLENBQUMsZUFBZTtJQUM3QyxrQkFBa0IsRUFBRSxxQkFBcUI7SUFDekMsbUJBQW1CLEVBQUUseUVBQXlFO0NBQy9GLENBQUMsQ0FBQztBQUVILEdBQUcsQ0FBQyxLQUFLLEVBQUUsQ0FBQyIsInNvdXJjZXNDb250ZW50IjpbIiMhL3Vzci9iaW4vZW52IG5vZGVcclxuaW1wb3J0ICdzb3VyY2UtbWFwLXN1cHBvcnQvcmVnaXN0ZXInO1xyXG5pbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xyXG5pbXBvcnQgeyBTdG9yYWdlU3RhY2sgfSBmcm9tICcuLi9saWIvc3RvcmFnZS1zdGFjayc7XHJcbmltcG9ydCB7IENvbXB1dGVTdGFjayB9IGZyb20gJy4uL2xpYi9jb21wdXRlLXN0YWNrJztcclxuaW1wb3J0IHsgQXBpU3RhY2sgfSBmcm9tICcuLi9saWIvYXBpLXN0YWNrJztcclxuaW1wb3J0IHsgQWlTdGFjayB9IGZyb20gJy4uL2xpYi9haS1zdGFjayc7XHJcbmltcG9ydCB7IFNlY3VyaXR5U3RhY2sgfSBmcm9tICcuLi9saWIvc2VjdXJpdHktc3RhY2snO1xyXG5cclxuY29uc3QgYXBwID0gbmV3IGNkay5BcHAoKTtcclxuXHJcbmNvbnN0IGVudiA9IHtcclxuICBhY2NvdW50OiBwcm9jZXNzLmVudi5DREtfREVGQVVMVF9BQ0NPVU5ULFxyXG4gIHJlZ2lvbjogcHJvY2Vzcy5lbnYuQ0RLX0RFRkFVTFRfUkVHSU9OIHx8ICdhcC1zb3V0aC0xJyxcclxufTtcclxuXHJcbi8vIERlcGxveSBzdGFja3MgaW4gb3JkZXJcclxuY29uc3Qgc2VjdXJpdHlTdGFjayA9IG5ldyBTZWN1cml0eVN0YWNrKGFwcCwgJ055YXlhU2VjdXJpdHlTdGFjaycsIHsgZW52IH0pO1xyXG5jb25zdCBzdG9yYWdlU3RhY2sgPSBuZXcgU3RvcmFnZVN0YWNrKGFwcCwgJ055YXlhU3RvcmFnZVN0YWNrJywgeyBlbnYgfSk7XHJcbmNvbnN0IGFpU3RhY2sgPSBuZXcgQWlTdGFjayhhcHAsICdOeWF5YUFJU3RhY2snLCB7IGVudiB9KTtcclxuY29uc3QgY29tcHV0ZVN0YWNrID0gbmV3IENvbXB1dGVTdGFjayhhcHAsICdOeWF5YUNvbXB1dGVTdGFjaycsIHtcclxuICBlbnYsXHJcbiAgZG9jdW1lbnRCdWNrZXQ6IHN0b3JhZ2VTdGFjay5kb2N1bWVudEJ1Y2tldCxcclxuICBkb2N1bWVudHNUYWJsZTogc3RvcmFnZVN0YWNrLmRvY3VtZW50c1RhYmxlLFxyXG4gIHVzZXJzVGFibGU6IHN0b3JhZ2VTdGFjay51c2Vyc1RhYmxlLFxyXG4gIGRyYWZ0c1RhYmxlOiBzdG9yYWdlU3RhY2suZHJhZnRzVGFibGUsXHJcbiAgdGVtcGxhdGVzVGFibGU6IHN0b3JhZ2VTdGFjay50ZW1wbGF0ZXNUYWJsZSxcclxuICBnbG9zc2FyeVRhYmxlOiBzdG9yYWdlU3RhY2suZ2xvc3NhcnlUYWJsZSxcclxuICBhbmFseXNlc1RhYmxlOiBzdG9yYWdlU3RhY2suYW5hbHlzZXNUYWJsZSxcclxufSk7XHJcblxyXG5jb25zdCBhcGlTdGFjayA9IG5ldyBBcGlTdGFjayhhcHAsICdOeWF5YUFQSVN0YWNrJywge1xyXG4gIGVudixcclxuICBsYW1iZGFGdW5jdGlvbnM6IGNvbXB1dGVTdGFjay5sYW1iZGFGdW5jdGlvbnMsXHJcbiAgZXhpc3RpbmdVc2VyUG9vbElkOiAndXMtZWFzdC0xX3FZdWdBUGR1dicsXHJcbiAgZXhpc3RpbmdVc2VyUG9vbEFybjogJ2Fybjphd3M6Y29nbml0by1pZHA6dXMtZWFzdC0xOjE4NTQ3MjEwNzYyMzp1c2VycG9vbC91cy1lYXN0LTFfcVl1Z0FQZHV2JyxcclxufSk7XHJcblxyXG5hcHAuc3ludGgoKTtcclxuIl19