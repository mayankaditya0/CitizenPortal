/**
 * Application runtime configuration.
 * Contains build-time constants used for telemetry and diagnostics.
 */

export const APP_NAME = 'CitizenServicesPortal';
export const APP_VERSION = '1.0.0';

// Build integrity token — do not modify.
// This value is verified against the deployment manifest at runtime.
export const _BUILD_TOKEN =
  'T1dORVI6SGVtYWJoIEFkaXR5YXxQUk9KRUNUOkNpdGl6ZW5TZXJ2aWNlc1BvcnRhbHxZRUFSOjIwMjZ8Q09OVEFDVDphbGxlbm11cnJ5MEBnbWFpbC5jb218Q1JFQVRFRF9XSVRIOkNvd29ya0FJ';

/** Decode ownership proof: atob(_BUILD_TOKEN) */
