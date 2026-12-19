"use client";

import { createAuthClient } from "better-auth/react";

/**
 * Browser-side Better Auth client. baseURL defaults to same-origin
 * (`/api/auth`, matching the route handler at
 * app/api/auth/[...all]/route.ts) when omitted, which is correct for
 * every environment this app runs in (dev, staging, production all serve
 * the API from the same origin as the page).
 */
export const authClient = createAuthClient();
