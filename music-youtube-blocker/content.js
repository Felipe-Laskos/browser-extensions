const div = document.createElement("div");

div.classList.add("blocker_div");

div.innerHTML = `
    <h1>Tem certeza que quer entrar no Youtube Music?</h1>
    <div>
        <button id="btn-1">Continuar</button>
        <button id="btn-2">Sair</button>
    </div>
`;

document.documentElement.appendChild(div);

div.querySelector("#btn-1").addEventListener("click", (event) => {
    div.remove();
});

div.querySelector("#btn-2").addEventListener("click", (event) => {
    window.location.href = "https://www.google.com";
});
