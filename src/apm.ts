// Elastic APM must be started before any other modules are imported
import apm from 'elastic-apm-node';

// Start APM agent
const agent = apm.start({
  // Service name (must match your APM dashboard)
  serviceName: 'nestjs-apm',

  // APM Server URL
  serverUrl: 'http://localhost:8200',

  // Environment
  environment: process.env.NODE_ENV || 'development',

  // Service version
  serviceVersion: '1.0.0',

  // Enable distributed tracing
  captureHeaders: true,
  captureBody: 'all',

  // Transaction settings
  transactionSampleRate: 1.0, // Capture all transactions for development

  // Error settings
  captureExceptions: true,
  captureErrorLogStackTraces: 'always',

  // Logging
  logLevel: 'error', // Suppress info and warn logs

  // Add authentication if your APM server requires it:
  // secretToken: 'your-secret-token',
  // apiKey: 'your-api-key',

  // Optional: Custom metadata
  globalLabels: {
    framework: 'nestjs',
    language: 'typescript',
  },
});

// Export the agent for manual instrumentation
export default agent;

console.log('🔍 Elastic APM agent started successfully');
console.log(`📊 Service: ${agent.getServiceName()}`);
console.log(`🌐 APM Server: http://localhost:8200`);
