
const API_KEY = "be768527edc043d7af9ca5adcc2d32c9";

async function buscarJogo() {
    const nome = document.getElementById("gameInput").value.trim();
    const resultado = document.getElementById("resultado");

    if (!nome) {
        resultado.innerHTML = "<p>Digite o nome de um jogo.</p>";
        return;
    }

    resultado.innerHTML = "<p>Carregando...</p>";

    try {
        const resposta = await fetch(
            `https://api.rawg.io/api/games?key=${API_KEY}&search=${encodeURIComponent(nome)}&page_size=5`
        );

        const dados = await resposta.json();

        if (!dados.results || dados.results.length === 0) {
            resultado.innerHTML = "<p>Nenhum jogo encontrado.</p>";
            return;
        }

        resultado.innerHTML = "";

        for (const jogo of dados.results) {
            // Busca detalhes do jogo
            const detalhesResp = await fetch(
                `https://api.rawg.io/api/games/${jogo.id}?key=${API_KEY}`
            );
            const detalhes = await detalhesResp.json();

            // Busca trailers
            const trailerResp = await fetch(
                `https://api.rawg.io/api/games/${jogo.id}/movies?key=${API_KEY}`
            );
            const trailerData = await trailerResp.json();

            const trailer =
                trailerData.results &&
                trailerData.results.length > 0
                    ? trailerData.results[0].data.max
                    : null;

            const generos = detalhes.genres
                ? detalhes.genres.map(g => g.name).join(", ")
                : "Não informado";

            resultado.innerHTML += `
                <div class="game-card">
                    <img src="${jogo.background_image || ""}" alt="${jogo.name}">

                    <h2>${jogo.name}</h2>

                    <p><strong>Nota:</strong> ${jogo.rating}/5</p>

                    <p><strong>Lançamento:</strong>
                        ${jogo.released || "Não informado"}
                    </p>

                    <p><strong>Gêneros:</strong> ${generos}</p>

                    ${
                        trailer
                            ? `
                            <h3>Trailer</h3>
                            <video controls width="100%">
                                <source src="${trailer}" type="video/mp4">
                                Seu navegador não suporta vídeo.
                            </video>
                            `
                            : "<p>Trailer não disponível.</p>"
                    }
                </div>
            `;
        }
    } catch (erro) {
        console.error(erro);
        resultado.innerHTML =
            "<p>Erro ao carregar informações do jogo.</p>";
    }
}