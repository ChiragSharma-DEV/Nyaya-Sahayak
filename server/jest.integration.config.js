/**
 * jest.integration.config.js
 *
 * Separate Jest configuration for integration tests.
 * These tests require Docker (LocalStack + OpenSearch) to be running.
 * Run with: npm run test:integration
 */

/** @type {import('jest').Config} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    rootDir: './packages/tests',

    // Only pick up integration tests
    testMatch: ['**/integration/**/*.test.ts'],

    // Load .env.test before tests run
    setupFiles: ['dotenv/config'],
    setupFilesAfterFramework: [],

    // Give integration tests longer to complete
    testTimeout: 60_000,

    transform: {
        '^.+\\.tsx?$': [
            'ts-jest',
            {
                tsconfig: '<rootDir>/tsconfig.json',
            },
        ],
    },

    moduleNameMapper: {
        '^@nyaya/shared/(.*)$': '<rootDir>/../shared/src/$1',
        '^@nyaya/shared$': '<rootDir>/../shared/src/index',
    },

    // Run serially — integration tests share Docker services
    maxWorkers: 1,
    runInBand: true,

    globals: {
        'ts-jest': {
            tsconfig: '<rootDir>/tsconfig.json',
        },
    },

    // Show verbose output for easier debugging
    verbose: true,
};
