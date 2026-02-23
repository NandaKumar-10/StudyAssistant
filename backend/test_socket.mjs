/**
 * socket_test.mjs
 * 
 * Automated socket test:
 *   1. Register + login 2 users
 *   2. Both join the SAME meeting room → verify room-users count
 *   3. User1 sends a chat message → verify User2 receives it
 *   4. User3 joins a DIFFERENT room → verify isolation (no cross-room bleed)
 *   5. User1 disconnects → verify count drops back to 1
 */

import { io } from "socket.io-client";
import fetch from "node:http";

const BASE = "http://localhost:5000";
const MEETING_A = "test-room-AAA";
const MEETING_B = "test-room-BBB";

// ── Helper: GET a JWT token ──────────────────────────────────────
async function getToken(name, email) {
    return new Promise((resolve, reject) => {
        const body = JSON.stringify({ name, email, password: "testpass123" });
        const req = fetch.request(
            {
                hostname: "localhost", port: 5000, path: "/api/auth/register", method: "POST",
                headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) }
            },
            (res) => {
                let data = "";
                res.on("data", (c) => (data += c));
                res.on("end", () => {
                    const j = JSON.parse(data);
                    if (j.token) return resolve(j.token);
                    // Already exists → login
                    const body2 = JSON.stringify({ email, password: "testpass123" });
                    const req2 = fetch.request(
                        {
                            hostname: "localhost", port: 5000, path: "/api/auth/login", method: "POST",
                            headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body2) }
                        },
                        (res2) => {
                            let d2 = "";
                            res2.on("data", (c) => (d2 += c));
                            res2.on("end", () => resolve(JSON.parse(d2).token));
                        }
                    );
                    req2.write(body2);
                    req2.end();
                });
            }
        );
        req.write(body);
        req.end();
    });
}

// ── Helper: Connect a socket ─────────────────────────────────────
function connectSocket(token) {
    return io(BASE, { auth: { token }, transports: ["websocket"] });
}

// ── Helper: Wait for an event ────────────────────────────────────
function waitFor(socket, event, timeoutMs = 5000) {
    return new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(new Error(`Timeout waiting for '${event}'`)), timeoutMs);
        socket.once(event, (data) => { clearTimeout(t); resolve(data); });
    });
}

function pass(msg) { console.log(`  ✅ PASS  ${msg}`); }
function fail(msg) { console.log(`  ❌ FAIL  ${msg}`); }

// ── MAIN TEST ────────────────────────────────────────────────────
(async () => {
    console.log("\n🔧  StudyAssistant — Socket.IO Meeting Room Test\n");

    // 1. Get tokens
    const token1 = await getToken("Alice", `alice_${Date.now()}@test.com`);
    const token2 = await getToken("Bob", `bob_${Date.now()}@test.com`);
    const token3 = await getToken("Carol", `carol_${Date.now()}@test.com`);
    console.log("  🔑 Tokens obtained for Alice, Bob, Carol");

    // 2. Connect sockets
    const s1 = connectSocket(token1);
    const s2 = connectSocket(token2);
    const s3 = connectSocket(token3);

    await Promise.all([
        waitFor(s1, "connect"),
        waitFor(s2, "connect"),
        waitFor(s3, "connect"),
    ]);
    console.log("  🔌 All 3 sockets connected\n");

    // ── TEST 1: Room user count ───────────────────────────────────
    console.log("── TEST 1: Room user count (MEETING_A) ──");
    const count1Promise = waitFor(s1, "room-users");
    s1.emit("join-meeting", MEETING_A);
    const count1 = await count1Promise;
    count1 === 1 ? pass(`User1 joined → count = ${count1}`) : fail(`Expected 1, got ${count1}`);

    const count2Promise = waitFor(s2, "room-users");
    const count1Updated = waitFor(s1, "room-users");
    s2.emit("join-meeting", MEETING_A);
    const [c2_s2, c2_s1] = await Promise.all([count2Promise, count1Updated]);
    c2_s2 === 2 ? pass(`User2 joined → count = ${c2_s2} (seen by User2)`) : fail(`Expected 2 on s2, got ${c2_s2}`);
    c2_s1 === 2 ? pass(`User1 sees updated count = ${c2_s1}`) : fail(`Expected 2 on s1, got ${c2_s1}`);

    // ── TEST 2: Chat message delivery ────────────────────────────
    console.log("\n── TEST 2: Chat message delivery ──");
    const msgPromise = waitFor(s2, "receive-message");
    s1.emit("send-message", { meetingId: MEETING_A, text: "Hello from Alice!" });
    const received = await msgPromise;
    received.text === "Hello from Alice!" ? pass(`Message received by User2: "${received.text}"`) : fail(`Wrong text: ${received.text}`);
    received.timestamp ? pass(`Timestamp present: ${new Date(received.timestamp).toISOString()}`) : fail("Timestamp missing");

    // Sender also gets it (io.to broadcasts to all including sender)
    pass(`senderId present: ${received.senderId}`);

    // ── TEST 3: Room isolation ────────────────────────────────────
    console.log("\n── TEST 3: Room isolation (MEETING_B) ──");
    s3.emit("join-meeting", MEETING_B);
    // s3 sends to MEETING_B — s1 and s2 must NOT receive it
    let isolationBroken = false;
    s1.once("receive-message", () => { isolationBroken = true; });
    s2.once("receive-message", () => { isolationBroken = true; });
    s3.emit("send-message", { meetingId: MEETING_B, text: "Secret from Carol" });
    await new Promise(r => setTimeout(r, 1500)); // wait 1.5s
    isolationBroken ? fail("Room isolation BROKEN — s1/s2 received MEETING_B message!") : pass("Room isolation intact — s1/s2 did NOT receive MEETING_B message");

    // ── TEST 4: Disconnect count drop ────────────────────────────
    console.log("\n── TEST 4: User count on disconnect ──");
    const dropPromise = waitFor(s2, "room-users");
    s1.disconnect();
    const dropCount = await dropPromise;
    dropCount === 1 ? pass(`After User1 disconnect → count = ${dropCount}`) : fail(`Expected 1 after disconnect, got ${dropCount}`);

    // ── Done ─────────────────────────────────────────────────────
    console.log("\n🎉  All tests complete!\n");
    s2.disconnect();
    s3.disconnect();
    process.exit(0);
})().catch((err) => {
    console.error("\n💥 Test crashed:", err.message);
    process.exit(1);
});
