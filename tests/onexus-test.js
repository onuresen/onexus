/*
 * Shared Playwright setup: import { test, expect } from here, not from Playwright.
 *
 * The MCP bridge plugin connects to ws://localhost:8765 on every page load. With a
 * real server running, a test page would join the live session. With none, the
 * browser logs an error and the zero-console-errors checks fail. So every test gets
 * a silent stand-in: it accepts the connection and never answers.
 * Set on the context, so popups and linked windows are covered too.
 */
const { test: base, expect } = require("playwright/test");

const test = base.extend({
    context: async ({ context }, use) => {
        await context.routeWebSocket(/^ws:\/\/localhost:8765\/?$/, () => { });
        await use(context);
    },
});

module.exports = { test, expect };
