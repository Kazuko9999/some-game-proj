/*
 * Some Game - Supabase leaderboard bridge
 * Keep this file beside the original script.js and load it AFTER script.js.
 * The Supabase publishable key is intentionally client-side; never add a secret key here.
 */
(() => {
    "use strict";

    const SUPABASE_URL = "https://tyceqavdbajikqvquwsz.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_OmSq1t4Pt4DNCAf7vIyrrA_RDXXxWGr";
    const DIFFICULTIES = ["baby", "tetris", "fine", "prefire", "rainbolt"];

   const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
        auth: {
            persistSession: false,
            autoRefreshToken: false
        }
    }
);
    let selectedDifficulty = "baby";
    let cachedScores = [];
    let adminUser = null;

    const $ = (selector, root = document) => root.querySelector(selector);

    function setStatus(message, isError = false) {
        const status = $("#supabaseStatus");
        if (status) {
            status.textContent = message;
            status.style.color = isError ? "#ff8b8b" : "#b8ffb8";
        }
    }

    function validateNickname(value) {
        const nickname = value.trim();
        if (nickname.length < 3 || nickname.length > 20) {
            return { ok: false, message: "Nickname must be 3–20 characters long." };
        }
        if (!/^[A-Za-z0-9 _-]+$/.test(nickname)) {
            return { ok: false, message: "Use only letters, numbers, spaces, _ and -." };
        }
        if ((nickname.match(/[A-Za-z]/g) || []).length < 3) {
            return { ok: false, message: "Nickname must contain at least 3 letters." };
        }
        return { ok: true, nickname };
    }

    async function fetchScores() {
        const { data, error } = await client
            .from("scores")
            .select("id,nickname,score,difficulty,created_at")
            .order("score", { ascending: false })
            .order("created_at", { ascending: true });
        if (error) throw error;
        cachedScores = data || [];
        return cachedScores;
    }

    function renderLeaderboard(difficulty) {
        selectedDifficulty = difficulty;
        const title = $("#leaderboardTitle");
        const body = $("#tableBody");
        if (!title || !body) return;

        title.textContent = `${difficulty[0].toUpperCase()}${difficulty.slice(1)} Leaderboard`;
        body.replaceChildren();
        const rows = cachedScores.filter(row => row.difficulty === difficulty).slice(0, 3);

        for (let i = 0; i < 3; i++) {
            const row = body.insertRow();
            const rank = row.insertCell();
            const name = row.insertCell();
            const score = row.insertCell();
            rank.textContent = String(i + 1);
            name.textContent = rows[i]?.nickname ?? "---";
            score.textContent = rows[i] ? String(rows[i].score) : "---";
        }
    }

    async function refreshLeaderboard(difficulty = selectedDifficulty) {
        try {
            await fetchScores();
            renderLeaderboard(difficulty);
            setStatus("Leaderboard connected.");
        } catch (error) {
            console.error("Could not load Supabase leaderboard:", error);
            setStatus(`Leaderboard could not load: ${error.message}`, true);
        }
    }

    // Replace the original localStorage submit handler with the validated RPC.
    window.submitTheForm = async function submitTheFormSupabase() {
        const validation = validateNickname(formNameInp.value);
        if (!validation.ok) {
            setStatus(validation.message, true);
            formNameInp.focus();
            return;
        }
        const scoreValue = Number(tempScore);
        if (!Number.isSafeInteger(scoreValue) || scoreValue < 0) {
            setStatus("The score is invalid. Please try another run.", true);
            return;
        }
        if (!DIFFICULTIES.includes(difficulty)) {
            setStatus("Please select a valid difficulty.", true);
            return;
        }

        const submitButton = $("#formSubmit");
        if (submitButton) submitButton.disabled = true;
        setStatus("Submitting score…");
        try {
            const { error } = await client.rpc("submit_score", {
                p_nickname: validation.nickname,
                p_score: scoreValue,
                p_difficulty: difficulty
            });
            if (error) throw error;
            currentUser.name = validation.nickname;
            currentUser.highScore = scoreValue;
            currentUser.diff = difficulty;
            localStorage.setItem("currentUser", JSON.stringify(currentUser));
            saveRunCont.style.display = "none";
            await refreshLeaderboard(difficulty);
            setStatus("Score submitted successfully!");
        } catch (error) {
            console.error("Score submission failed:", error);
            setStatus(`Score was not submitted: ${error.message}`, true);
        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    };

    // Each original difficulty button now fetches the shared online leaderboard.
    for (const diff of DIFFICULTIES) {
        const functionName = `boardSwitch${diff[0].toUpperCase()}${diff.slice(1)}`;
        window[functionName] = () => refreshLeaderboard(diff);
    }

    // Refresh from the server whenever the leaderboard is opened.
    const originalOpenLeaderboard = window.openLeaderboard;
    window.openLeaderboard = function openLeaderboardSupabase() {
        if (typeof originalOpenLeaderboard === "function") originalOpenLeaderboard();
        refreshLeaderboard(selectedDifficulty);
    };

    function addAdminPanel() {
        const panel = document.createElement("section");
        panel.id = "supabaseAdminPanel";
        panel.style.cssText = "max-width:760px;margin:24px auto;padding:18px;background:#202020;color:#fff;border:1px solid #666;border-radius:10px;font:14px system-ui;";
        panel.innerHTML = `
            <h2 style="margin:0 0 12px">Leaderboard administration</h2>
            <p style="margin:0 0 12px">Admin sign-in is only for the leaderboard owner. Players do not need accounts.</p>
            <form id="adminLoginForm" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
                <input id="adminEmail" type="email" autocomplete="username" placeholder="Admin email" required style="padding:8px;flex:1;min-width:170px">
                <input id="adminPassword" type="password" autocomplete="current-password" placeholder="Password" required style="padding:8px;flex:1;min-width:170px">
                <button type="submit" style="padding:8px 14px">Sign in</button>
                <button id="adminSignOut" type="button" style="padding:8px 14px" hidden>Sign out</button>
            </form>
            <p id="adminStatus" aria-live="polite" style="margin:8px 0"></p>
            <div id="adminScoreList"></div>`;
        document.body.appendChild(panel);

        const adminStatus = $("#adminStatus", panel);
        const adminList = $("#adminScoreList", panel);
        const loginForm = $("#adminLoginForm", panel);
        const signOutButton = $("#adminSignOut", panel);

        function adminMessage(message, isError = false) {
            adminStatus.textContent = message;
            adminStatus.style.color = isError ? "#ff8b8b" : "#b8ffb8";
        }

        async function verifyAdmin() {
            const { data: { user }, error: userError } = await client.auth.getUser();
            if (userError) throw userError;
            if (!user) {
                adminUser = null;
                adminList.replaceChildren();
                signOutButton.hidden = true;
                adminMessage("Sign in to manage scores.");
                return;
            }
            const { data, error } = await client
                .from("leaderboard_admins")
                .select("user_id")
                .eq("user_id", user.id)
                .maybeSingle();
            if (error) throw error;
            if (!data) {
                adminUser = null;
                adminList.replaceChildren();
                signOutButton.hidden = false;
                adminMessage("This account is signed in but is not registered as a leaderboard admin.", true);
                return;
            }
            adminUser = user;
            signOutButton.hidden = false;
            adminMessage(`Signed in as ${user.email}.`);
            await renderAdminScores();
        }

        async function renderAdminScores() {
            if (!adminUser) return;
            const { data, error } = await client
                .from("scores")
                .select("id,nickname,score,difficulty,created_at")
                .order("created_at", { ascending: false })
                .limit(100);
            if (error) throw error;
            adminList.replaceChildren();
            const heading = document.createElement("h3");
            heading.textContent = "Recent submissions (latest 100)";
            adminList.appendChild(heading);
            if (!data.length) {
                const empty = document.createElement("p");
                empty.textContent = "No submissions yet.";
                adminList.appendChild(empty);
                return;
            }
            for (const entry of data) {
                const line = document.createElement("div");
                line.style.cssText = "display:flex;gap:10px;align-items:center;justify-content:space-between;border-top:1px solid #555;padding:8px 0;flex-wrap:wrap";
                const description = document.createElement("span");
                description.textContent = `${entry.nickname} — ${entry.score} (${entry.difficulty})`;
                const remove = document.createElement("button");
                remove.type = "button";
                remove.textContent = "Delete";
                remove.style.cssText = "padding:5px 10px";
                remove.addEventListener("click", async () => {
                    if (!window.confirm(`Delete ${entry.nickname}'s score of ${entry.score}?`)) return;
                    remove.disabled = true;
                    const { error: deleteError } = await client.from("scores").delete().eq("id", entry.id);
                    if (deleteError) {
                        adminMessage(`Could not delete score: ${deleteError.message}`, true);
                        remove.disabled = false;
                        return;
                    }
                    adminMessage("Score deleted.");
                    await renderAdminScores();
                    await refreshLeaderboard(selectedDifficulty);
                });
                line.append(description, remove);
                adminList.appendChild(line);
            }
        }

        loginForm.addEventListener("submit", async event => {
            event.preventDefault();
            const email = $("#adminEmail", panel).value.trim();
            const password = $("#adminPassword", panel).value;
            adminMessage("Signing in…");
            const { error } = await client.auth.signInWithPassword({ email, password });
            if (error) {
                adminMessage(`Sign-in failed: ${error.message}`, true);
                return;
            }
            $("#adminPassword", panel).value = "";
            try {
                await verifyAdmin();
            } catch (error) {
                adminMessage(`Could not verify admin access: ${error.message}`, true);
            }
        });

        signOutButton.addEventListener("click", async () => {
            await client.auth.signOut();
            adminUser = null;
            adminList.replaceChildren();
            signOutButton.hidden = true;
            adminMessage("Signed out.");
        });

        client.auth.onAuthStateChange((_event, _session) => {
            // Defer Supabase calls to avoid running them inside the auth callback lock.
            setTimeout(() => verifyAdmin().catch(error => adminMessage(error.message, true)), 0);
        });
        verifyAdmin().catch(error => adminMessage(error.message, true));
    }

    // Add a small status line and enforce the agreed nickname length in the UI.
    document.addEventListener("DOMContentLoaded", () => {
        const nameInput = $("#inputName");
        if (nameInput) {
            nameInput.maxLength = 20;
            nameInput.addEventListener("input", () => {
                const result = validateNickname(nameInput.value);
                if (nameInput.value.trim() && !result.ok) setStatus(result.message, true);
                else setStatus("Nickname: 3–20 characters, at least 3 letters.");
            });
        }
        const status = document.createElement("p");
        status.id = "supabaseStatus";
        status.setAttribute("aria-live", "polite");
        status.style.cssText = "text-align:center;margin:10px auto;max-width:90%;font:14px system-ui;color:#b8ffb8";
        const shooter = $(".main-shooter");
        if (shooter) shooter.prepend(status);
        addAdminPanel();
        refreshLeaderboard("baby");
    });
})();
