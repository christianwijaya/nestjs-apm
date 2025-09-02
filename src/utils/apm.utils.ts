import apm from 'elastic-apm-node';
import { SetMetadata } from '@nestjs/common';

export const APM_METADATA = 'apm_metadata';

export interface APMMetadata {
  spanName?: string;
  labels?: Record<string, string | number | boolean>;
  context?: Record<string, any>;
}

/**
 * Decorator to add custom APM tracking to methods
 */
export const TraceAPM = (metadata: APMMetadata = {}) =>
  SetMetadata(APM_METADATA, metadata);

/**
 * Utility functions for manual APM instrumentation
 */
export class APMUtils {
  /**
   * Start a custom span
   */
  static startSpan(name: string, type?: string): apm.Span | null {
    const span = apm.startSpan(name, type || null);
    return span;
  }

  /**
   * Execute function within a custom span
   */
  static async withSpan<T>(
    name: string,
    fn: () => Promise<T> | T,
    type?: string,
    labels?: Record<string, string | number | boolean>,
    context?: Record<string, any>,
  ): Promise<T> {
    const span = this.startSpan(name, type);

    try {
      // Add labels and context if provided
      if (span) {
        if (labels) {
          span.addLabels(labels);
        }
        if (context) {
          apm.setCustomContext(context);
        }
      }

      // Execute the function
      const result = await fn();

      // Mark span as successful
      if (span) {
        span.setOutcome('success');
      }

      return result;
    } catch (error) {
      // Capture error in span
      if (span) {
        span.setOutcome('failure');
        apm.captureError(error as Error);
      }
      throw error;
    } finally {
      // End the span
      if (span) {
        span.end();
      }
    }
  }

  /**
   * Add labels to current transaction
   */
  static addLabels(labels: Record<string, string | number | boolean>): void {
    apm.addLabels(labels);
  }

  /**
   * Add custom context to current transaction
   */
  static setCustomContext(context: Record<string, any>): void {
    apm.setCustomContext(context);
  }

  /**
   * Set user context
   */
  static setUserContext(user: {
    id?: string;
    username?: string;
    email?: string;
  }): void {
    apm.setUserContext(user);
  }

  /**
   * Capture an error
   */
  static captureError(
    error: Error,
    labels?: Record<string, string | number | boolean>,
  ): void {
    if (labels) {
      apm.addLabels(labels);
    }
    apm.captureError(error);
  }

  /**
   * Get current transaction
   */
  static getCurrentTransaction(): apm.Transaction | null {
    return apm.currentTransaction;
  }

  /**
   * Get current span
   */
  static getCurrentSpan(): apm.Span | null {
    return apm.currentSpan;
  }
}
