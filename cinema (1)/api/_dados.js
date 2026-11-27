// Lê o mesmo catálogo que o site usa: edite só assets/filmes.json
const d = require("../assets/filmes.json");
module.exports = { CINEMA: d.cinema, PRECO: d.preco, FILMES: d.filmes };
