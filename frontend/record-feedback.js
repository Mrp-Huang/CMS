(function () {
    "use strict";

    const client = window.supabaseClient || null;
    const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    function setStatus(element, message, isError) {
        element.textContent = message;
        element.classList.toggle("record-feedback-error", Boolean(isError));
    }

    function formatTimestamp(value) {
        const date = new Date(value);
        return Number.isNaN(date.getTime())
            ? "Recently"
            : date.toLocaleString("en-GB");
    }

    function createFeedbackItem(feedback) {
        const item = document.createElement("article");
        item.className = "record-feedback-item";

        const meta = document.createElement("div");
        meta.className = "record-feedback-meta";
        meta.textContent = `Coordinator • ${formatTimestamp(feedback.created_at)}`;

        const text = document.createElement("p");
        text.className = "record-feedback-text";
        text.textContent = feedback.comment_text;

        item.append(meta, text);
        return item;
    }

    async function mount(options) {
        const container = options && options.container;
        if (!container) {
            throw new Error("A feedback container is required.");
        }

        container.replaceChildren();
        container.className = "record-feedback";

        const heading = document.createElement("h3");
        heading.textContent = options.title || "Coordinator feedback";
        container.appendChild(heading);

        const status = document.createElement("p");
        status.className = "record-feedback-status";
        status.setAttribute("role", "status");
        container.appendChild(status);

        if (!client) {
            setStatus(status, "Feedback is unavailable because the database connection is not ready.", true);
            return;
        }

        if (!uuidPattern.test(String(options.recordId || ""))) {
            setStatus(status, "Feedback is available for records synchronized with the database.");
            return;
        }

        let access;
        try {
            access = await window.CMSAccess.initialize();
        } catch (error) {
            console.error("CMS record feedback: access initialization failed:", error);
            setStatus(status, "Your account could not be verified. Please refresh and try again.", true);
            return;
        }

        const list = document.createElement("div");
        list.className = "record-feedback-list";
        container.insertBefore(list, status);

        const form = document.createElement("form");
        form.className = "record-feedback-form";

        let textarea = null;
        let submitButton = null;

        if (access.role === "coordinator") {
            textarea = document.createElement("textarea");
            textarea.maxLength = 2000;
            textarea.required = true;
            textarea.placeholder = "Write feedback for the cell leader...";
            textarea.setAttribute("aria-label", "Coordinator feedback");

            submitButton = document.createElement("button");
            submitButton.type = "submit";
            submitButton.className = "primary-button";
            submitButton.textContent = "Add comment";

            form.append(textarea, submitButton);
            container.appendChild(form);
        }

        async function loadFeedback() {
            setStatus(status, "Loading feedback...");
            const { data, error } = await client
                .from("record_feedback")
                .select("id, comment_text, created_at")
                .eq("record_type", options.recordType)
                .eq("record_id", String(options.recordId))
                .order("created_at", { ascending: true });

            if (error) {
                throw error;
            }

            list.replaceChildren();
            (data || []).forEach((feedback) => {
                list.appendChild(createFeedbackItem(feedback));
            });

            if (data && data.length) {
                status.textContent = "";
            } else {
                setStatus(status, "No coordinator comments yet.");
            }
        }

        try {
            await loadFeedback();
        } catch (error) {
            console.error("CMS record feedback: comments could not be loaded:", error);
            setStatus(status, "Comments could not be loaded. Please check your connection and try again.", true);
        }

        if (!form.isConnected) {
            return;
        }

        form.addEventListener("submit", async function (event) {
            event.preventDefault();
            const comment = textarea.value.trim();
            if (!comment) {
                setStatus(status, "Enter a comment before submitting.", true);
                return;
            }

            submitButton.disabled = true;
            setStatus(status, "Saving comment...");

            try {
                const { error } = await client
                    .from("record_feedback")
                    .insert({
                        record_type: options.recordType,
                        record_id: String(options.recordId),
                        cell_id: options.cellId,
                        comment_text: comment,
                        author_id: access.userId
                    });

                if (error) {
                    throw error;
                }

                textarea.value = "";
            } catch (error) {
                console.error("CMS record feedback: comment could not be saved:", error);
                setStatus(status, "Your comment could not be saved. Please check your connection and try again.", true);
                submitButton.disabled = false;
                return;
            }

            try {
                await loadFeedback();
            } catch (error) {
                console.error("CMS record feedback: comment saved but refresh failed:", error);
                setStatus(status, "Comment saved, but the thread could not be refreshed. Reopen this record to see it.", true);
            } finally {
                submitButton.disabled = false;
            }
        });
    }

    window.CMSRecordFeedback = { mount };
})();
