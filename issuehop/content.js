// IssueHop: duas flechinhas no canto da tela do Linear para ir à issue anterior/próxima

// /<workspace>/issue/<TIME>-<número>[/<slug>]
const ISSUE_PATH = /^\/([^/]+)\/issue\/([A-Za-z0-9]+)-(\d+)(?:\/|$)/;

const host = document.createElement("div");
host.id = "issuehop";

const root = host.attachShadow({ mode: "open" });

root.innerHTML = `
    <style>
        :host { all: initial; }

        .bar {
            position: fixed;
            top: 13px;
            right: 200px;
            z-index: 2147483647;
            display: flex;
            align-items: center;
            gap: 2px;
            padding: 2px;
            border-radius: 7px;
            background: rgba(28, 29, 34, 0.92);
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
            color: #e6e6e9;
            font: 500 12px/1 -apple-system, "Segoe UI", sans-serif;
            user-select: none;
        }

        .bar[hidden] { display: none; }

        a {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            border-radius: 5px;
            color: inherit;
            text-decoration: none;
            font-size: 16px;
        }

        a:hover { background: rgba(255, 255, 255, 0.1); }

        a[aria-disabled="true"] {
            opacity: 0.3;
            pointer-events: none;
        }

        .id {
            min-width: 56px;
            padding: 0 6px;
            text-align: center;
            font-variant-numeric: tabular-nums;
            cursor: grab;
            touch-action: none;
        }

        .id:active { cursor: grabbing; }
    </style>

    <div class="bar" hidden>
        <a class="prev">‹</a>
        <span class="id" title="Arraste para mover · duplo clique volta ao lugar padrão"></span>
        <a class="next">›</a>
    </div>
`;

const bar = root.querySelector(".bar");
const prev = root.querySelector(".prev");
const next = root.querySelector(".next");
const label = root.querySelector(".id");

document.documentElement.appendChild(host);

function setLink(link, workspace, team, number) {
    if (number < 1) {
        link.removeAttribute("href");
        link.removeAttribute("title");
        link.setAttribute("aria-disabled", "true");
        return;
    }

    link.href = `${location.origin}/${workspace}/issue/${team}-${number}`;
    link.title = `${team}-${number}`;
    link.removeAttribute("aria-disabled");
}

let lastHref = "";

function update() {
    if (location.href === lastHref) return;
    lastHref = location.href;

    const match = location.pathname.match(ISSUE_PATH);

    if (!match) {
        bar.hidden = true;
        return;
    }

    const [, workspace, team, digits] = match;
    const number = Number(digits);

    label.textContent = `${team}-${number}`;
    setLink(prev, workspace, team, number - 1);
    setLink(next, workspace, team, number + 1);
    bar.hidden = false;
}

function setPosition({ top, right }) {
    bar.style.top = `${top}px`;
    bar.style.right = `${right}px`;
}

chrome.storage.local.get("position", ({ position }) => {
    if (position) setPosition(position);
});

label.addEventListener("pointerdown", (event) => {
    const rect = bar.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;
    let position = null;

    const move = (e) => {
        const left = Math.min(Math.max(e.clientX - offsetX, 0), window.innerWidth - rect.width);
        const top = Math.min(Math.max(e.clientY - offsetY, 0), window.innerHeight - rect.height);
        position = { top, right: window.innerWidth - rect.width - left };
        setPosition(position);
    };

    const stop = () => {
        label.removeEventListener("pointermove", move);
        label.removeEventListener("pointerup", stop);
        label.removeEventListener("pointercancel", stop);
        if (position) chrome.storage.local.set({ position });
    };

    label.setPointerCapture(event.pointerId);
    label.addEventListener("pointermove", move);
    label.addEventListener("pointerup", stop);
    label.addEventListener("pointercancel", stop);
});

label.addEventListener("dblclick", () => {
    bar.style.top = "";
    bar.style.right = "";
    chrome.storage.local.remove("position");
});

update();
setInterval(update, 300);
